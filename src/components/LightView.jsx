import { useEffect, useRef } from "react";
import { DFONT } from "../utils/constants.js";
import { getDepthSlots, getSlotLabel } from "../utils/helpers.js";
import { usedWidth as sumWidth } from "../case/layout.js";
import { indexProducts } from "../case/queries.js";
import { PROGRESS_KEY, builtPans, toggleBuilt, nextPan } from "../case/built.js";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useWakeLock } from "../hooks/useWakeLock.js";

// Bright colors of its own: this view is read at the case, under store lights.
const L = {
  bg: "#ffffff",
  text: "#111827",
  textMuted: "#4b5563",
  line: "#9ca3af",
  next: "#075985",
  built: "#f3f4f6",
  danger: "#991b1b",
  dangerBg: "#fee2e2",
};
const TINTS = { warm: "#fed7aa", cool: "#e5e7eb", red: "#fecaca" };
const RAIL = 62;

const typeName = (t) => (t === "deep" ? "Deep" : "Shallow");

// The Layout as a build list: Pans top to bottom from the left end of the case,
// each one's Slots across the row from the customer side to the employee side.
// Tapping a Pan marks it built, which never changes the Layout.
export default function LightView({ layout, products, onClose }) {
  const { pans, caseWidth } = layout;
  const [progress, setProgress] = useLocalStorage(PROGRESS_KEY, {});
  const built = builtPans(progress, pans);
  const next = nextPan(pans, built);
  const dividers = new Set(layout.dividers);
  const productById = indexProducts(products);
  const usedWidth = sumWidth(pans);
  const nextRef = useRef(null);
  useWakeLock();

  // The page behind shows when a phone scrolls past the end
  useEffect(() => {
    const { background } = document.body.style;
    document.body.style.background = L.bg;
    return () => { document.body.style.background = background; };
  }, []);

  // Open where the build left off
  useEffect(() => {
    window.scrollTo(0, 0);
    if (built.size > 0) nextRef.current?.scrollIntoView({ block: "center" });
  }, []);

  const divider = <div role="separator" style={{ height: 8, background: L.text }} />;
  const caseEnd = { padding: "8px 12px", fontSize: 14, color: L.textMuted };

  return (
    <div className="light-view" style={{ minHeight: "100dvh", background: L.bg, color: L.text, fontFamily: DFONT }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <header style={{ position: "sticky", top: 0, zIndex: 1, background: L.bg, borderBottom: `2px solid ${L.text}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "8px 12px" }}>
            <h1 role="status" style={{ fontSize: 22, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
              {pans.length === 0 ? "Case" : next ? `${built.size} of ${pans.length} built` : `All ${pans.length} built`}
            </h1>
            <button
              type="button" onClick={onClose}
              style={{ minHeight: 48, minWidth: 88, padding: "0 20px", borderRadius: 8, border: "none", background: L.text, color: L.bg, fontSize: 17, fontWeight: 700, fontFamily: DFONT, cursor: "pointer" }}
            >Edit</button>
          </div>
          {pans.length > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", padding: `0 12px 6px ${RAIL + 10}px`, fontSize: 14, fontWeight: 600, color: L.textMuted }}>
              <span>Customer side</span>
              <span>Your side</span>
            </div>
          )}
        </header>

        {usedWidth > caseWidth && (
          <p style={{ padding: "10px 12px", background: L.dangerBg, color: L.danger, fontSize: 16, fontWeight: 600 }}>
            The pans are {usedWidth - caseWidth} units wider than the case ({usedWidth} of {caseWidth}).
          </p>
        )}

        {pans.length === 0 ? (
          <p style={{ padding: "32px 12px", fontSize: 18 }}>There's nothing to build yet. Tap Edit to add pans.</p>
        ) : (
          <main>
            <div style={caseEnd}>Left end of the case</div>
            {dividers.has("start") && divider}
            <ol style={{ listStyle: "none", borderTop: `1px solid ${L.line}` }}>
              {pans.map((pan, i) => {
                const isBuilt = built.has(pan.id);
                const isNext = pan === next;
                const isSplit = pan.depth !== "full";
                const ink = isBuilt ? L.textMuted : L.text;
                const slots = getDepthSlots(pan.depth).map((slot) => ({
                  slot, product: productById.get(pan.slots[slot]), type: pan.slotTypes?.[slot] ?? pan.panType,
                }));
                const contents = slots.map(({ slot, product, type }) =>
                  `${getSlotLabel(pan.depth, slot)} ${product ? `${product.name} ${product.plu}`.trim() : "empty"}${isSplit ? ` ${type}` : ""}`.trim()).join(", ");
                return (
                  <li key={pan.id} ref={isNext ? nextRef : null}>
                    <button
                      type="button" aria-pressed={isBuilt}
                      aria-label={`${isNext ? "Next to build: pan" : "Pan"} ${i + 1}, ${pan.width} wide${isSplit ? "" : `, ${pan.panType}`}: ${contents}`}
                      onClick={() => setProgress((p) => toggleBuilt(p, pans, pan.id))}
                      style={{
                        display: "flex", width: "100%", minHeight: 40 + pan.width * 6, padding: 0, textAlign: "left",
                        border: "none", borderBottom: `1px solid ${L.line}`, background: L.bg, color: ink, fontFamily: DFONT, cursor: "pointer",
                        ...(isNext && { outline: `4px solid ${L.next}`, outlineOffset: -4 }),
                      }}
                    >
                      <span style={{
                        width: RAIL, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                        ...(isNext && { background: L.next, color: L.bg }),
                      }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 26, lineHeight: 1.1, fontWeight: 800 }}>
                          {isBuilt && (
                            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10.5l4 4 8-9" /></svg>
                          )}
                          {pan.width}
                        </span>
                        {!isSplit && <span style={{ fontSize: 14, fontWeight: 600 }}>{typeName(pan.panType)}</span>}
                      </span>
                      {slots.map(({ slot, product, type }) => (
                        <span key={`${slot}${product ? "" : "-empty"}`} style={{
                          flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", padding: "6px 6px 6px 8px",
                          background: !product ? L.bg : isBuilt ? L.built : TINTS[product.color] ?? TINTS.cool,
                          ...(product ? { borderLeft: `1px solid ${L.line}` } : { margin: 6, border: `2px dashed ${L.line}`, borderRadius: 4 }),
                        }}>
                          {/* Thirds are a little smaller so one long word fits the narrow Slot */}
                          <span style={{ fontSize: slots.length === 3 ? "clamp(14px, 4.4vw, 20px)" : "clamp(16px, 5vw, 20px)", lineHeight: 1.15, fontWeight: product ? 700 : 500, color: product ? ink : L.textMuted }}>
                            {product?.name ?? "Empty"}
                          </span>
                          {/* The PLU tells apart variants with near-identical names */}
                          {product?.plu && <span style={{ marginTop: 2, fontSize: 16, lineHeight: 1.2, fontWeight: 500, fontVariantNumeric: "tabular-nums", color: ink }}>{product.plu}</span>}
                          {isSplit && <span style={{ marginTop: 2, fontSize: 14, fontWeight: 600, color: L.textMuted }}>{typeName(type)}</span>}
                        </span>
                      ))}
                    </button>
                    {dividers.has(pan.id) && divider}
                  </li>
                );
              })}
            </ol>
            <div style={caseEnd}>Right end of the case</div>
            {built.size > 0 && (
              <div style={{ padding: "16px 12px 32px" }}>
                <button
                  type="button"
                  onClick={() => { setProgress({}); window.scrollTo(0, 0); }}
                  style={{ minHeight: 48, padding: "0 20px", borderRadius: 8, border: `2px solid ${L.line}`, background: L.bg, color: L.text, fontSize: 16, fontWeight: 600, fontFamily: DFONT, cursor: "pointer" }}
                >Unmark all pans</button>
              </div>
            )}
          </main>
        )}
      </div>
    </div>
  );
}
