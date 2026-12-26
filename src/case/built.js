// Build progress: which Pans have been placed in the physical case, as a map of
// Pan id to the Pan as it was when marked. It is kept beside the Layout, never
// in it. A mark only counts while its Pan is unchanged, so swapping a Product
// unmarks that Pan alone, and undoing the swap brings the mark back.

export const PROGRESS_KEY = "fcp3_built"; // localStorage

// Ids of the Pans marked built.
export const builtPans = (progress, pans) =>
  new Set(pans.filter((p) => progress[p.id] === JSON.stringify(p)).map((p) => p.id));

// Marks for Pans no longer in the case are dropped along the way.
export function toggleBuilt(progress, pans, panId) {
  const marks = Object.fromEntries(pans.filter((p) => p.id in progress).map((p) => [p.id, progress[p.id]]));
  if (builtPans(progress, pans).has(panId)) delete marks[panId];
  else marks[panId] = JSON.stringify(pans.find((p) => p.id === panId));
  return marks;
}

// The leftmost Pan still to build, or null when they are all built.
export const nextPan = (pans, built) => pans.find((p) => !built.has(p.id)) ?? null;
