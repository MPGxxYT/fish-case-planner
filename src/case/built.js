// Build progress: which Pans of a Layout have been placed in the physical case.
// It is kept beside the Layout, never in it, and only counts for the exact
// Layout it was recorded on. Undoing back to that Layout brings it back.

export const NO_PROGRESS = { layout: "", panIds: [] };

const layoutKey = ({ pans, caseWidth, dividers }) => JSON.stringify([pans, caseWidth, dividers]);

// Ids of the Pans marked built, or none when the Layout has changed since.
export const builtPans = (progress, layout) =>
  new Set(progress?.layout === layoutKey(layout) ? progress.panIds : []);

export function toggleBuilt(progress, layout, panId) {
  const built = builtPans(progress, layout);
  if (!built.delete(panId)) built.add(panId);
  return { layout: layoutKey(layout), panIds: [...built] };
}

// The leftmost Pan still to build, or null when they are all built.
export const nextPan = (pans, built) => pans.find((p) => !built.has(p.id)) ?? null;
