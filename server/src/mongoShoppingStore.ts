import mongoose from "mongoose";

import type { RecipeMultiplier, ShoppingItem, ShoppingList, ShoppingStore } from "./shopping.js";

type ItemDoc = Omit<ShoppingItem, "id"> & { _id: mongoose.Types.ObjectId };
type ListDoc = { _id: string; recipeIds: string[]; multipliers: RecipeMultiplier[]; items: ItemDoc[] };

const itemSchema = new mongoose.Schema<ItemDoc>({
  text: { type: String, required: true },
  bought: { type: Boolean, required: true },
  recipeId: String,
  edited: Boolean,
});

const multiplierSchema = new mongoose.Schema<RecipeMultiplier>(
  {
    recipeId: { type: String, required: true },
    multiplier: { type: Number, required: true },
  },
  { _id: false },
);

const listSchema = new mongoose.Schema<ListDoc>(
  {
    _id: { type: String, required: true },
    recipeIds: [String],
    multipliers: [multiplierSchema],
    items: [itemSchema],
  },
  { versionKey: false },
);

const ListModel = mongoose.model("ShoppingList", listSchema);

// The home has one list, so it is one document with a fixed id. Every change below is a
// single atomic update of it, so two phones do not overwrite each other.
const CURRENT = { _id: "current" };

// The rest of the app knows only "id", so MongoDB's _id stays inside this file.
function toItem(doc: ItemDoc): ShoppingItem {
  const { _id, text, bought, recipeId, edited } = doc;
  return { id: _id.toString(), text, bought, recipeId, edited };
}

function newItem(text: string, recipeId?: string): ItemDoc {
  return { _id: new mongoose.Types.ObjectId(), text, bought: false, recipeId };
}

// Ids that MongoDB cannot convert belong to no item, so they are skipped.
function toObjectIds(ids: string[]) {
  return ids.filter((id) => mongoose.isObjectIdOrHexString(id)).map((id) => new mongoose.Types.ObjectId(id));
}

async function getList(): Promise<ShoppingList> {
  const doc = await ListModel.findOne(CURRENT).lean();
  return {
    recipeIds: [...(doc?.recipeIds ?? [])],
    // A list saved before there were multipliers does not have the field.
    multipliers: (doc?.multipliers ?? []).map(({ recipeId, multiplier }) => ({ recipeId, multiplier })),
    items: (doc?.items ?? []).map(toItem),
  };
}

// Creates the document the first time something is added.
async function ensureList() {
  await ListModel.updateOne(CURRENT, { $setOnInsert: { recipeIds: [], multipliers: [], items: [] } }, { upsert: true });
}

// Uses the default Mongoose connection, so call mongoose.connect() first.
export function createMongoShoppingStore(): ShoppingStore {
  return {
    get: getList,
    async addRecipe(recipeId, ingredients) {
      await ensureList();
      // Matches only while the recipe is unchecked, so its items are never added twice.
      await ListModel.updateOne(
        { ...CURRENT, recipeIds: { $ne: recipeId } },
        {
          $push: {
            recipeIds: recipeId,
            items: { $each: ingredients.map((text) => newItem(text, recipeId)) },
          },
        },
      );
      return getList();
    },
    async setMultiplier(recipeId, multiplier) {
      const result = await ListModel.updateOne(
        { ...CURRENT, "multipliers.recipeId": recipeId },
        { $set: { "multipliers.$.multiplier": multiplier } },
      );
      if (result.matchedCount === 0) {
        await ListModel.updateOne(
          { ...CURRENT, recipeIds: recipeId, "multipliers.recipeId": { $ne: recipeId } },
          { $push: { multipliers: { recipeId, multiplier } } },
        );
      }
      return getList();
    },
    async removeRecipe(recipeId) {
      await ListModel.updateOne(CURRENT, { $pull: { recipeIds: recipeId, multipliers: { recipeId }, items: { recipeId } } });
      return getList();
    },
    async addItem(text) {
      await ensureList();
      const item = newItem(text);
      await ListModel.updateOne(CURRENT, { $push: { items: item } });
      return toItem(item);
    },
    async updateItem(id, { text, bought }) {
      // Mongoose throws on an id it cannot convert; for us it is just a missing item.
      if (!mongoose.isValidObjectId(id)) return null;
      // Only the fields that were sent; "$" is the matching item.
      const fields = {
        ...(text !== undefined && { "items.$.text": text, "items.$.edited": true }),
        ...(bought !== undefined && { "items.$.bought": bought }),
      };
      const doc = await ListModel.findOneAndUpdate(
        { ...CURRENT, "items._id": id },
        { $set: fields },
        { returnDocument: "after" },
      ).lean();
      const item = doc?.items.find((other) => other._id.toString() === id);
      return item ? toItem(item) : null;
    },
    async setBought(ids, bought) {
      const matching = { $in: toObjectIds(ids) };
      const result = await ListModel.updateOne(
        { ...CURRENT, "items._id": matching },
        { $set: { "items.$[item].bought": bought } },
        { arrayFilters: [{ "item._id": matching }] },
      );
      return result.matchedCount === 1;
    },
    async removeItems(ids) {
      const matching = { $in: toObjectIds(ids) };
      const result = await ListModel.updateOne(
        { ...CURRENT, "items._id": matching },
        { $pull: { items: { _id: matching } } },
      );
      return result.matchedCount === 1;
    },
    async removeBought() {
      await ListModel.updateOne(CURRENT, { $pull: { items: { bought: true } } });
      return getList();
    },
    async clear() {
      await ListModel.updateOne(CURRENT, { $set: { recipeIds: [], multipliers: [], items: [] } });
      return getList();
    },
  };
}
