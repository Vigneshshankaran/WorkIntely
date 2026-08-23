import React, { useId } from 'react';

/* Circular "wi" badge — a gradient disc with the wordmark cut out in solid
   white, instead of WiWordmark's inline gradient-stroke glyph. Same "wi"
   geometry, just recomposed for contexts that want a self-contained icon
   (e.g. sitting next to a title) rather than a mark that reads as part of
   a text line. */
export default function WiBadgeMark({ className = '', title = 'Wi' }) {
  const gradientId = useId();

  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      role="img"
      aria-label={title}
      focusable="false"
    >
      <defs>
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="10"
          y1="10"
          x2="190"
          y2="190"
        >
          <stop offset="0%" stopColor="#9b2ff5" />
          <stop offset="48%" stopColor="#3b3ef2" />
          <stop offset="100%" stopColor="#0a84ff" />
        </linearGradient>
      </defs>

      <circle cx="100" cy="100" r="100" fill={`url(#${gradientId})`} />

      {/* Soft rounded wave for the "w" — cubic curves, not straight zigzag
          lines, so the humps read as bubbly rather than angular. */}
      <path
        d="M32 74
           C47 74 47 128 62 128
           C77 128 72 80 87 80
           C102 80 97 128 112 128
           C127 128 127 74 142 74"
        fill="none"
        stroke="#ffffff"
        strokeWidth="17"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* "i" — a short rounded stem plus an oversized dot, sitting up and to
          the right so it reads as a distinct, playful accent. */}
      <path
        d="M158 100 L158 128"
        fill="none"
        stroke="#ffffff"
        strokeWidth="17"
        strokeLinecap="round"
      />
      <circle cx="158" cy="78" r="13" fill="#ffffff" />
    </svg>
  );
}
