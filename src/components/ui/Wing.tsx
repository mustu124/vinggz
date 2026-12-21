"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { useId } from "react";

/**
 * The Vinggz wing: layered feathers fanned around one root point (the pivot).
 * Geometry is pure data so the hero (scroll-linked), the loader and the footer
 * (static) all draw the same wing.
 */

export const WING_VIEWBOX = { w: 900, h: 700 };
export const PIVOT = { x: 110, y: 600 };

type FeatherSpec = {
  length: number;
  width: number;
  /** Angle in degrees when the wing is fully open (negative = upward). */
  open: number;
  /** Angle when folded. */
  closed: number;
  opacity: number;
  /** 0 = primaries (back layer), 2 = coverts (front layer). */
  row: number;
};

function buildFeathers(): FeatherSpec[] {
  const rows = [
    { count: 9, lenFrom: 680, lenTo: 420, width: 74, openFrom: -3, openTo: -84, opacity: 0.95 },
    { count: 7, lenFrom: 420, lenTo: 270, width: 62, openFrom: -9, openTo: -76, opacity: 0.75 },
    { count: 6, lenFrom: 230, lenTo: 150, width: 48, openFrom: -16, openTo: -70, opacity: 0.6 },
  ];
  const out: FeatherSpec[] = [];
  rows.forEach((r, row) => {
    for (let i = 0; i < r.count; i++) {
      const t = r.count === 1 ? 0 : i / (r.count - 1);
      out.push({
        length: r.lenFrom + (r.lenTo - r.lenFrom) * t,
        width: r.width,
        open: r.openFrom + (r.openTo - r.openFrom) * t,
        closed: -6 - i * 1.4 - row * 2,
        opacity: r.opacity,
        row,
      });
    }
  });
  return out;
}

export const FEATHERS = buildFeathers();

/** One feather pointing along +x from the pivot. Slightly asymmetric vane. */
function featherPath(L: number, W: number) {
  const { x, y } = PIVOT;
  const s = x + L * 0.06; // the bare quill before the vane starts
  return [
    `M ${x} ${y}`,
    `L ${s} ${y}`,
    `C ${x + L * 0.3} ${y - W * 1.05}, ${x + L * 0.78} ${y - W * 0.9}, ${x + L} ${y - W * 0.08}`,
    `C ${x + L * 0.8} ${y + W * 0.55}, ${x + L * 0.32} ${y + W * 0.7}, ${s} ${y}`,
    "Z",
  ].join(" ");
}

function shaftPath(L: number) {
  const { x, y } = PIVOT;
  return `M ${x} ${y} Q ${x + L * 0.5} ${y - 6}, ${x + L * 0.985} ${y - 2}`;
}

/** A few barb splits along the vane, the detail that makes it read as a feather. */
function barbPath(L: number, W: number) {
  const { x, y } = PIVOT;
  const parts: string[] = [];
  [0.38, 0.55, 0.7].forEach((t, i) => {
    const bx = x + L * t;
    parts.push(`M ${bx} ${y - 3} L ${bx + L * 0.06} ${y - W * (0.72 - i * 0.12)}`);
  });
  return parts.join(" ");
}

function FeatherShape({ spec, gradId }: { spec: FeatherSpec; gradId: string }) {
  return (
    <>
      <path
        d={featherPath(spec.length, spec.width)}
        fill={`url(#${gradId}-fill)`}
        fillOpacity={0.2 + spec.row * 0.1}
        stroke={`url(#${gradId})`}
        strokeWidth={1.2}
        strokeOpacity={spec.opacity}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={shaftPath(spec.length)}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth={0.8}
        strokeOpacity={spec.opacity * 0.8}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={barbPath(spec.length, spec.width)}
        fill="none"
        stroke="#0a0a0c"
        strokeWidth={1.4}
        strokeOpacity={0.9}
      />
    </>
  );
}

function Gradients({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient
        id={id}
        gradientUnits="userSpaceOnUse"
        x1={PIVOT.x + 380}
        y1={PIVOT.y - 560}
        x2={PIVOT.x}
        y2={PIVOT.y}
      >
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#6B6B74" />
        <stop offset="100%" stopColor="#2A2A30" />
      </linearGradient>
      <linearGradient
        id={`${id}-fill`}
        gradientUnits="userSpaceOnUse"
        x1={PIVOT.x + 380}
        y1={PIVOT.y - 560}
        x2={PIVOT.x}
        y2={PIVOT.y}
      >
        <stop offset="0%" stopColor="#C9CCD3" />
        <stop offset="100%" stopColor="#050506" />
      </linearGradient>
    </defs>
  );
}

const pivotStyle = {
  transformBox: "view-box",
  transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`,
} as const;

/** Draw order: back row (primaries) first so coverts layer on top. */
const ORDERED = [...FEATHERS].sort((a, b) => a.row - b.row);

/** A static wing at a fixed openness (0 folded, 1 open). */
export function StaticWing({
  openness = 1,
  className,
  title,
}: {
  openness?: number;
  className?: string;
  title?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox={`0 0 ${WING_VIEWBOX.w} ${WING_VIEWBOX.h}`}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="none"
    >
      <Gradients id={id} />
      {ORDERED.map((f, i) => {
        const angle = f.closed + (f.open - f.closed) * openness;
        return (
          <g key={i} transform={`rotate(${angle} ${PIVOT.x} ${PIVOT.y})`}>
            <FeatherShape spec={f} gradId={id} />
          </g>
        );
      })}
    </svg>
  );
}

function ScrollFeather({
  spec,
  progress,
  index,
  gradId,
}: {
  spec: FeatherSpec;
  progress: MotionValue<number>;
  index: number;
  gradId: string;
}) {
  // Each layer starts a touch later than the one before: the wing unfolds
  // feather by feather instead of rotating as one block.
  const start = Math.min(index * 0.018, 0.3);
  const rotate = useTransform(progress, [start, start + 0.7], [spec.closed, spec.open], {
    clamp: true,
  });
  return (
    <motion.g style={{ ...pivotStyle, rotate }}>
      <FeatherShape spec={spec} gradId={gradId} />
    </motion.g>
  );
}

/** Scroll-linked wing: progress 0 = folded, 1 = fully open. */
export function UnfoldingWing({
  progress,
  className,
}: {
  progress: MotionValue<number>;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox={`0 0 ${WING_VIEWBOX.w} ${WING_VIEWBOX.h}`}
      className={className}
      aria-hidden
      fill="none"
    >
      <Gradients id={id} />
      {ORDERED.map((f, i) => (
        <ScrollFeather key={i} spec={f} progress={progress} index={i} gradId={id} />
      ))}
    </svg>
  );
}

/** Small single feather glyph (dividers, loader). Horizontal, 64x16. */
export const SMALL_FEATHER = {
  vane: "M3 8 C 14 1.5, 40 0.5, 61 7.4 C 42 12.5, 16 13.5, 3 8 Z",
  shaft: "M1 8 Q 32 7.2, 61 7.4",
  barbs: "M30 7.5 L 35 2.6 M 41 7.5 L 45 3.4",
};

export function FeatherGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 16" className={className} aria-hidden fill="none">
      <path d={SMALL_FEATHER.vane} stroke="currentColor" strokeWidth={0.8} />
      <path d={SMALL_FEATHER.shaft} stroke="currentColor" strokeWidth={0.6} />
      <path d={SMALL_FEATHER.barbs} stroke="currentColor" strokeWidth={0.6} />
    </svg>
  );
}
