import { describe, expect, it } from "vitest";

import { toSteps } from "../src/instructions";

describe("toSteps", () => {
  it("makes a step of every line that is not empty", () => {
    expect(toSteps("לחתוך ירקות\n\n  לטגן בצל  \r\n   \nלהוסיף ביצים")).toEqual([
      "לחתוך ירקות",
      "לטגן בצל",
      "להוסיף ביצים",
    ]);
    expect(toSteps("")).toEqual([]);
    expect(toSteps(" \n ")).toEqual([]);
  });

  it("leaves out numbers that were typed before the steps", () => {
    expect(toSteps("1. לחמם תנור\n2) לערבב\n3.לאפות\n10. להגיש\n11.")).toEqual([
      "לחמם תנור",
      "לערבב",
      "לאפות",
      "להגיש",
    ]);
    expect(toSteps("1. 2 ביצים להקציף")).toEqual(["2 ביצים להקציף"]);
  });

  it("keeps amounts at the start of a step", () => {
    const steps = ["2 ביצים להקציף", "1.5 כוסות מים להרתיח", "180 מעלות, 20 דקות"];
    expect(toSteps(steps.join("\n"))).toEqual(steps);
  });
});
