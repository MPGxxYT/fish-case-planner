import { describe, it, expect } from "vitest";
import { NO_PROGRESS, builtPans, toggleBuilt, nextPan } from "./built.js";
import { applyEdit } from "./layout.js";

const pan = (id) => ({ id, width: 6, depth: "full", panType: "shallow", slots: { 0: null } });
const layout = { pans: [pan("a"), pan("b"), pan("c")], caseWidth: 81, dividers: [] };

describe("build progress", () => {
  it("starts with nothing built", () => {
    expect(builtPans(NO_PROGRESS, layout).size).toBe(0);
    expect(builtPans(undefined, layout).size).toBe(0);
  });

  it("marks and unmarks a pan", () => {
    const marked = toggleBuilt(NO_PROGRESS, layout, "a");
    expect([...builtPans(marked, layout)]).toEqual(["a"]);
    expect(builtPans(toggleBuilt(marked, layout, "a"), layout).size).toBe(0);
  });

  it("resets when the layout changes and returns when the change is undone", () => {
    const marked = toggleBuilt(NO_PROGRESS, layout, "a");
    const edited = applyEdit(layout, { type: "assignProduct", panId: "b", slot: 0, productId: "cod" });
    expect(builtPans(marked, edited).size).toBe(0);
    expect(builtPans(marked, layout).size).toBe(1);
  });

  it("drops old marks when marking on a changed layout", () => {
    const marked = toggleBuilt(NO_PROGRESS, layout, "a");
    const edited = applyEdit(layout, { type: "removePan", panId: "c" });
    expect([...builtPans(toggleBuilt(marked, edited, "b"), edited)]).toEqual(["b"]);
  });
});

describe("nextPan", () => {
  it("is the leftmost pan not built, even when later ones are", () => {
    expect(nextPan(layout.pans, new Set()).id).toBe("a");
    expect(nextPan(layout.pans, new Set(["a", "c"])).id).toBe("b");
  });

  it("is null when every pan is built or there are none", () => {
    expect(nextPan(layout.pans, new Set(["a", "b", "c"]))).toBe(null);
    expect(nextPan([], new Set())).toBe(null);
  });
});
