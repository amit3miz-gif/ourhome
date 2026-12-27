import mongoose from "mongoose";

import { createApp } from "./app.js";
import { createMongoScheduleStore } from "./mongoScheduleStore.js";
import { createMongoShoppingStore } from "./mongoShoppingStore.js";
import { createMongoRecipeStore } from "./mongoStore.js";

const port = Number(process.env.PORT ?? 3001);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI is missing. Copy server/.env.example to server/.env and set it there.");
  process.exit(1);
}

try {
  await mongoose.connect(mongoUri);
} catch (error) {
  console.error("Could not connect to MongoDB:", error instanceof Error ? error.message : error);
  process.exit(1);
}

const app = createApp({
  recipes: createMongoRecipeStore(),
  schedule: createMongoScheduleStore(),
  shopping: createMongoShoppingStore(),
});

// Express calls this both when the server is up and when it could not start.
app.listen(port, (error?: NodeJS.ErrnoException) => {
  if (error) {
    console.error(
      error.code === "EADDRINUSE"
        ? `Port ${port} is already in use. Stop the other server, or set a different PORT.`
        : `Could not start the server: ${error.message}`,
    );
    process.exit(1);
  }

  console.log(`Server is running on http://localhost:${port}`);
});
