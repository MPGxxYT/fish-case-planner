import { describe, it, expect } from "vitest";
import { builtPans, toggleBuilt, nextPan } from "./built.js";
import { applyEdit } from "./layout.js";

const pan = (id) => ({ id, width: 6, depth: "full", panType: "shallow", slots: { 0: null } });
const layout = { pans: [pan("a"), pan("b"), pan("c")], caseWidth: 81, dividers: [] };
const mark = (...ids) => ids.reduce((progress, id) => toggleBuilt(progress, layout.pans, id), {});
const builtAfter = (progress, edit) => [...builtPans(progress, applyEdit(layout, edit).pans)];

describe("build progress", () => {
  it("starts with nothing built", () => {
    expect(builtPans({}, layout.pans).size).toBe(0);
  });

  it("marks and unmarks a pan", () => {
    expect([...builtPans(mark("a"), layout.pans)]).toEqual(["a"]);
    expect(builtPans(mark("a", "a"), layout.pans).size).toBe(0);
  });

  it("unmarks only the pan that changed, until the change is undone", () => {
    const progress = mark("a", "b");
    expect(builtAfter(progress, { type: "assignProduct", panId: "b", slot: 0, productId: "cod" })).toEqual(["a"]);
    expect([...builtPans(progress, layout.pans)]).toEqual(["a", "b"]);
  });

  it("keeps marks when pans are added, removed or moved around them", () => {
    const progress = mark("a", "b");
    expect(builtAfter(progress, { type: "addPan", width: 3, depth: "full", panType: "deep" })).toEqual(["a", "b"]);
    expect(builtAfter(progress, { type: "removePan", panId: "a" })).toEqual(["b"]);
    expect(builtAfter(progress, { type: "reorderPan", panId: "c", targetPanId: "a", side: "left" })).toEqual(["a", "b"]);
  });

  it("can mark a changed pan again", () => {
    const { pans } = applyEdit(layout, { type: "setPanType", panId: "a", panType: "deep" });
    expect([...builtPans(toggleBuilt(mark("a"), pans, "a"), pans)]).toEqual(["a"]);
  });

  it("forgets pans that have left the case", () => {
    expect(Object.keys(toggleBuilt(mark("a"), layout.pans.slice(1), "b"))).toEqual(["b"]);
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
