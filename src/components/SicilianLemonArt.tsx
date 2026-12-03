"use client";

import React, { useId } from "react";

interface ArtProps {
  className?: string;
  flip?: boolean;
}

/**
 * Editorial botanical Sicilian lemon branch (two sculpted lemons, veined citrus leaves & blossom)
 * Uses unique gradient IDs per instance so hidden responsive instances never break visible ones.
 */
export function LemonBranchIllustration({
  className = "w-44 h-auto",
  flip = false,
}: ArtProps) {
  const uid = useId().replace(/:/g, "");
  const gradA = `lemonBodyA-${uid}`;
  const gradB = `lemonBodyB-${uid}`;
  const leafDark = `citrusLeafDark-${uid}`;
  const leafLight = `citrusLeafLight-${uid}`;

  return (
    <svg
      viewBox="0 0 240 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        <radialGradient id={gradA} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#FFF08A" />
          <stop offset="48%" stopColor="#F4D03F" />
          <stop offset="85%" stopColor="#DFB11E" />
          <stop offset="100%" stopColor="#C19312" />
        </radialGradient>
        <radialGradient id={gradB} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF4A3" />
          <stop offset="50%" stopColor="#F1C935" />
          <stop offset="88%" stopColor="#D4A419" />
          <stop offset="100%" stopColor="#B88A10" />
        </radialGradient>
        <linearGradient id={leafDark} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3E6B47" />
          <stop offset="60%" stopColor="#264930" />
          <stop offset="100%" stopColor="#1B3422" />
        </linearGradient>
        <linearGradient id={leafLight} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#5C8A5B" />
          <stop offset="65%" stopColor="#355F3F" />
          <stop offset="100%" stopColor="#23412B" />
        </linearGradient>
      </defs>

      {/* Woody curved twig */}
      <path
        d="M12 132 C54 114, 96 92, 152 68 C178 57, 204 42, 224 24"
        stroke="#6B5B35"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M84 96 C96 112, 108 126, 122 136"
        stroke="#6B5B35"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M138 74 C146 58, 158 46, 174 36"
        stroke="#6B5B35"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Back foliage leaves */}
      <g>
        <path
          d="M58 108 C42 82, 54 46, 94 34 C94 68, 82 96, 58 108 Z"
          fill={`url(#${leafDark})`}
        />
        <path
          d="M58 108 C72 80, 82 58, 92 38"
          stroke="#9FC08C"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        <path
          d="M150 66 C160 34, 192 14, 228 18 C216 50, 186 68, 150 66 Z"
          fill={`url(#${leafLight})`}
        />
        <path
          d="M152 64 C178 46, 200 32, 224 20"
          stroke="#B5D19F"
          strokeOpacity="0.45"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        <path
          d="M46 116 C32 134, 34 156, 58 168 C74 152, 72 128, 46 116 Z"
          fill={`url(#${leafLight})`}
        />
        <path
          d="M48 119 C54 136, 56 150, 58 164"
          stroke="#B5D19F"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeLinecap="round"
        />

        <path
          d="M148 92 C176 86, 208 98, 226 126 C194 134, 164 120, 148 92 Z"
          fill={`url(#${leafDark})`}
        />
        <path
          d="M152 94 C178 102, 200 112, 222 124"
          stroke="#9FC08C"
          strokeOpacity="0.42"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>

      {/* Main Sicilian Lemon */}
      <g transform="translate(116 112) rotate(22)">
        <path
          d="M-5 -39 C-2 -44, 2 -44, 5 -39 L2 -34 L-2 -34 Z"
          fill="#3E6B47"
        />
        <path
          d="M0 -37 C18 -35, 31 -18, 31 2 C31 22, 18 37, 5 41 C2 43, 2 46, 0 47 C-2 46, -2 43, -5 41 C-18 37, -31 22, -31 2 C-31 -18, -18 -35, 0 -37 Z"
          fill={`url(#${gradA})`}
        />
        <ellipse
          cx="-10"
          cy="-12"
          rx="6.5"
          ry="16"
          transform="rotate(-14 -10 -12)"
          fill="#FFFBE0"
          fillOpacity="0.45"
        />
        <g fill="#B98A12" fillOpacity="0.32">
          <circle cx="9" cy="-14" r="1.1" />
          <circle cx="15" cy="-4" r="1" />
          <circle cx="12" cy="11" r="1.2" />
          <circle cx="4" cy="24" r="1" />
          <circle cx="-8" cy="19" r="1.1" />
          <circle cx="-14" cy="7" r="0.9" />
          <circle cx="2" cy="-2" r="0.9" />
          <circle cx="18" cy="6" r="0.9" />
        </g>
      </g>

      {/* Second smaller Sicilian Lemon */}
      <g transform="translate(166 76) rotate(-28) scale(0.72)">
        <path
          d="M-5 -39 C-2 -44, 2 -44, 5 -39 L2 -34 L-2 -34 Z"
          fill="#3E6B47"
        />
        <path
          d="M0 -37 C18 -35, 31 -18, 31 2 C31 22, 18 37, 5 41 C2 43, 2 46, 0 47 C-2 46, -2 43, -5 41 C-18 37, -31 22, -31 2 C-31 -18, -18 -35, 0 -37 Z"
          fill={`url(#${gradB})`}
        />
        <ellipse
          cx="-9"
          cy="-11"
          rx="5.5"
          ry="14"
          transform="rotate(-12 -9 -11)"
          fill="#FFFBE0"
          fillOpacity="0.42"
        />
        <g fill="#B98A12" fillOpacity="0.3">
          <circle cx="10" cy="-10" r="1.1" />
          <circle cx="13" cy="6" r="1" />
          <circle cx="2" cy="20" r="1" />
          <circle cx="-9" cy="12" r="1" />
        </g>
      </g>

      {/* Delicate white citrus blossom */}
      <g transform="translate(88 74)">
        <ellipse cx="0" cy="-8" rx="4.2" ry="7.2" fill="#FFFEFA" stroke="#E6D9A2" strokeWidth="0.6" />
        <ellipse cx="7.6" cy="-2.4" rx="4.2" ry="7.2" transform="rotate(72 7.6 -2.4)" fill="#FFFEFA" stroke="#E6D9A2" strokeWidth="0.6" />
        <ellipse cx="4.8" cy="6.6" rx="4.2" ry="7.2" transform="rotate(144 4.8 6.6)" fill="#FFFEFA" stroke="#E6D9A2" strokeWidth="0.6" />
        <ellipse cx="-4.8" cy="6.6" rx="4.2" ry="7.2" transform="rotate(216 -4.8 6.6)" fill="#FFFEFA" stroke="#E6D9A2" strokeWidth="0.6" />
        <ellipse cx="-7.6" cy="-2.4" rx="4.2" ry="7.2" transform="rotate(288 -7.6 -2.4)" fill="#FFFEFA" stroke="#E6D9A2" strokeWidth="0.6" />
        <circle cx="0" cy="0" r="3.4" fill="#F2C83B" />
        <circle cx="0" cy="0" r="1.4" fill="#C99614" />
      </g>
    </svg>
  );
}

/**
 * Compact Sicilian lemon + two leaves emblem for inline badges, headers & dividers
 */
export function LemonIcon({ className = "w-6 h-6" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const gradId = `miniLemonGrad-${uid}`;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FFF29A" />
          <stop offset="52%" stopColor="#F3CE3E" />
          <stop offset="100%" stopColor="#CFA018" />
        </radialGradient>
      </defs>
      <path
        d="M22 14 C14 7, 7 8, 6 15 C12 18, 17 17, 22 14 Z"
        fill="#396643"
      />
      <path
        d="M25 14 C31 6, 39 6, 42 12 C36 16, 30 16, 25 14 Z"
        fill="#274A31"
      />
      <g transform="translate(24 28) rotate(-24)">
        <path
          d="M0 -15 C8 -14, 13 -7, 13 1 C13 9, 8 15, 2.5 16.5 C1 17.5, 1 18.5, 0 19 C-1 18.5, -1 17.5, -2.5 16.5 C-8 15, -13 9, -13 1 C-13 -7, -8 -14, 0 -15 Z"
          fill={`url(#${gradId})`}
        />
        <ellipse
          cx="-4"
          cy="-4"
          rx="2.6"
          ry="6"
          transform="rotate(-12 -4 -4)"
          fill="#FFFCE6"
          fillOpacity="0.48"
        />
      </g>
    </svg>
  );
}

/**
 * Sliced Sicilian lemon botanical stamp (great for editorial cards & stationery corners)
 */
export function LemonSliceWatermark({
  className = "w-28 h-28",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="60" cy="60" r="54" fill="#F2CD3B" />
      <circle cx="60" cy="60" r="47" fill="#FFFDF4" />
      {Array.from({ length: 8 }).map((_, idx) => {
        const angle = idx * 45;
        return (
          <path
            key={angle}
            d="M60 60 L60 18 A42 42 0 0 1 88 29 Z"
            fill="#F6DA5E"
            stroke="#FFFDF4"
            strokeWidth="3.2"
            strokeLinejoin="round"
            transform={`rotate(${angle} 60 60)`}
          />
        );
      })}
      <circle cx="60" cy="60" r="5.5" fill="#FFFDF4" />
    </svg>
  );
}

/**
 * Fine-art editorial horizontal divider featuring a centered Sicilian lemon sprig
 */
export function LemonDivider({
  dark = false,
  className = "my-8",
}: {
  dark?: boolean;
  className?: string;
}) {
  const lineColor = dark ? "bg-[#F3D34A]/35" : "bg-[#D8CA98]";
  return (
    <div
      className={`flex items-center justify-center gap-4 ${className}`}
      aria-hidden="true"
    >
      <span className={`h-px w-14 sm:w-20 ${lineColor}`} />
      <LemonIcon className="w-7 h-7 shrink-0" />
      <span className={`h-px w-14 sm:w-20 ${lineColor}`} />
    </div>
  );
}
