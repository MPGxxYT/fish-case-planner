import { useState, useRef } from "react";
import { T, FONT, DFONT, PRODUCT_COLORS, DEPTH_UNITS, CASE_DEPTH } from "../utils/constants.js";
import { getSlotLabel } from "../utils/helpers.js";
import { setDragSource, getDragSource, dragKind, mouseDrag } from "../utils/dragData.js";
import { canDrop } from "../case/drop.js";

export default function PanSlot({ pan, slotIdx, products, onDrop, totalDepthSlots, startTouchDrag, selectedProductId, onPickProduct }) {
  const [dOver, setDOver] = useState(false);
  const slotRef = useRef();
  const product = pan.slots[slotIdx] ? products.find((p) => p.id === pan.slots[slotIdx]) : null;
  const color = product ? (PRODUCT_COLORS[product.color] || PRODUCT_COLORS.cool) : null;
  const depthLabel = getSlotLabel(pan.depth, slotIdx);
  const slotH = (DEPTH_UNITS[pan.depth] / CASE_DEPTH) * 100;
  const isSplit = pan.depth !== "full";
  const isNarrow = pan.width <= 3;
  const slotType = pan.slotTypes?.[slotIdx] ?? pan.panType;
  const isPlaceMode = !!selectedProductId;
  const target = { kind: "slot", panId: pan.id, slot: slotIdx };
  const source = product ? { kind: "slot", panId: pan.id, slot: slotIdx, productId: product.id } : null;

  const handleSlotClick = () => {
    if (isPlaceMode) {
      onDrop({ kind: "pool", productId: selectedProductId }, target);
      return;
    }
    onPickProduct?.(pan.id, slotIdx);
  };

  return (
    <div
      ref={slotRef}
      data-drop-type="slot"
      data-pan-id={pan.id}
      data-slot-idx={slotIdx}
      draggable={mouseDrag && !!product}
      onClick={handleSlotClick}
      onDragStart={source ? (e) => { e.stopPropagation(); setDragSource(e, source); } : undefined}
      onTouchStart={source ? (e) => startTouchDrag(e, source, slotRef) : undefined}
      onDragOver={(e) => {
        if (!canDrop(dragKind(e), target)) return;
        e.preventDefault(); e.stopPropagation(); setDOver(true);
      }}
      onDragLeave={() => setDOver(false)}
      onDrop={(e) => {
        setDOver(false);
        const src = getDragSource(e);
        if (!src || !canDrop(src.kind, target)) return;
        e.preventDefault(); e.stopPropagation();
        onDrop(src, target);
      }}
      style={{
        width: "100%", height: `${slotH}%`,
        background: dOver ? T.accentDim + "66" : color ? color.bg + "18" : isPlaceMode ? T.accentDim + "15" : T.surfaceAlt,
        borderBottom: slotIdx < totalDepthSlots - 1 ? `1px dashed ${T.borderLight}` : "none",
        outline: isPlaceMode ? `1px dashed ${T.accent}55` : "none",
        outlineOffset: -1,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden", transition: "background 0.12s",
        cursor: isPlaceMode ? "copy" : product ? "grab" : "pointer", userSelect: "none",
      }}
      title={isPlaceMode ? "Tap to place here" : product ? `${product.name}${product.plu ? ` (${product.plu})` : ""}\nTap to replace · Hold and drag to swap` : undefined}
    >
      {color && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 3, background: color.bg }} />}
      {depthLabel && (
        <span style={{ position: "absolute", top: 1, right: isNarrow ? 1 : 4, fontSize: 10, color: T.textMuted, fontFamily: FONT, textTransform: "uppercase" }}>{depthLabel}</span>
      )}
      {product ? (
        // The PLU tells apart variants with near-identical names (frozen, MSC).
        // 3-wide Pans run the text sideways; split ones have room for the name only.
        <div style={{
          textAlign: "center", padding: `${isSplit ? 14 : 0}px 1px ${isSplit ? 14 : 0}px 4px`, maxHeight: "100%", overflow: "hidden",
          ...(isNarrow && { writingMode: "vertical-lr", padding: isSplit ? "14px 0 14px 3px" : "6px 0 6px 3px" }),
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: color.text, fontFamily: DFONT, lineHeight: 1.15, overflowWrap: "break-word" }}>{product.name}</div>
          {product.plu && !(isNarrow && isSplit) && <div style={{ fontSize: 11, color: T.textMuted, fontFamily: FONT, lineHeight: 1.2 }}>{product.plu}</div>}
        </div>
      ) : (
        <span style={{ fontSize: 20, color: isPlaceMode ? T.accent : T.textMuted, fontWeight: 400, pointerEvents: "none" }}>+</span>
      )}
      {/* Per-slot deep/shallow badge for split pans */}
      {isSplit && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute", bottom: 2, right: 3,
            fontSize: 11, lineHeight: 1.2, padding: "0 3px", borderRadius: 2, fontFamily: FONT, textTransform: "uppercase",
            background: slotType === "deep" ? "#3b82f622" : "#f59e0b22",
            color: slotType === "deep" ? "#60a5fa" : "#fbbf24",
          }}
        >
          {slotType === "deep" ? "D" : "S"}
        </span>
      )}
    </div>
  );
}
