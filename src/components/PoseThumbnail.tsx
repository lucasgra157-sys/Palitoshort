import React from 'react';
import {
  computeTargets,
  FACE_COLORS,
  FAMILY_PALETTES,
  PIECE_KEYS_BODY,
} from '../data/models';
import type { PosePreset } from '../types/studio';

interface PoseThumbnailProps {
  pose: PosePreset;
  className?: string;
}

export const PoseThumbnail: React.FC<PoseThumbnailProps> = ({ pose, className }) => {
  const scale = 0.22;
  const targets = computeTargets(pose, 0, 0, scale);
  const palette = FAMILY_PALETTES[pose.family];
  const headColor = FACE_COLORS[pose.face] ?? '#f7b93d';
  const f = pose.face;

  return (
    <svg viewBox="0 0 150 200" className={className} aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="142"
        height="192"
        rx="12"
        fill="#ffffff"
        stroke="#38bdf8"
        strokeWidth="4"
      />
      <g transform="translate(75 62)">
        {PIECE_KEYS_BODY.map((key) => {
          const t = targets[key];
          return (
            <g
              key={key}
              transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.a})`}
            >
              <rect
                x={-25}
                y={-5}
                width={50}
                height={10}
                rx={5}
                fill={palette[key]}
                stroke="rgba(0,0,0,0.22)"
                strokeWidth={1.2}
              />
            </g>
          );
        })}
        <g transform={`translate(${targets.head.x.toFixed(1)} ${targets.head.y.toFixed(1)})`}>
          {pose.family === 'rocket' ? (
            <path
              d="M0 -28 Q20 -6 19 14 L-19 14 Q-20 -6 0 -28 Z"
              fill={headColor}
              stroke="#fff"
              strokeWidth="2"
            />
          ) : pose.family === 'robot' ? (
            <>
              <line x1="0" y1="-22" x2="0" y2="-32" stroke="#475569" strokeWidth="3" />
              <circle cx="0" cy="-33" r="3.5" fill="#f43f5e" />
              <rect
                x="-24"
                y="-22"
                width="48"
                height="44"
                rx="9"
                fill={headColor}
                stroke="#fff"
                strokeWidth="2"
              />
              <rect x="-16" y="-8" width="32" height="12" rx="4" fill="#0f172a" />
            </>
          ) : (
            <>
              {/* Mini top accessories */}
              {(f === 'cat' || f === 'unicorn') && (
                <>
                  <polygon points="-18,-14 -12,-32 -4,-18" fill={headColor} stroke="#fff" strokeWidth="1.5" />
                  <polygon points="18,-14 12,-32 4,-18" fill={headColor} stroke="#fff" strokeWidth="1.5" />
                </>
              )}
              {f === 'unicorn' && (
                <polygon points="-5,-20 0,-38 5,-20" fill="#facc15" stroke="#fff" strokeWidth="1.5" />
              )}
              {f === 'crown' && (
                <polygon
                  points="-14,-18 -15,-32 -6,-25 0,-35 6,-25 15,-32 14,-18"
                  fill="#fde047"
                  stroke="#fff"
                  strokeWidth="1.5"
                />
              )}
              {f === 'chef' && (
                <ellipse cx="0" cy="-24" rx="16" ry="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              )}
              {f === 'party' && (
                <polygon points="-11,-18 0,-36 11,-18" fill="#f43f5e" stroke="#fff" strokeWidth="1.5" />
              )}
              {f === 'alien' && (
                <>
                  <line x1="0" y1="-22" x2="0" y2="-32" stroke="#16a34a" strokeWidth="2.5" />
                  <circle cx="0" cy="-33" r="3.5" fill="#fde047" />
                </>
              )}
              {f === 'monster' && (
                <>
                  <polygon points="-16,-18 -10,-32 -5,-20" fill="#facc15" />
                  <polygon points="16,-18 10,-32 5,-20" fill="#facc15" />
                </>
              )}
              {f === 'astronaut' && (
                <circle r={28} fill="rgba(224,242,254,0.6)" stroke="#38bdf8" strokeWidth="1.5" />
              )}

              <circle r={24} fill={headColor} stroke="#fff" strokeWidth="2.5" />

              {/* Distinct mini facial features */}
              {(f === 'shades' || f === 'coolBlue') ? (
                <>
                  <rect x="-17" y="-10" width="14" height="9" rx="3" fill="#18181b" />
                  <rect x="3" y="-10" width="14" height="9" rx="3" fill="#18181b" />
                  <line x1="-3" y1="-6" x2="3" y2="-6" stroke="#18181b" strokeWidth="2" />
                </>
              ) : f === 'hero' ? (
                <>
                  <rect x="-18" y="-10" width="36" height="10" rx="5" fill="#1e293b" />
                  <circle cx="-8" cy="-5" r="3" fill="#fff" />
                  <circle cx="8" cy="-5" r="3" fill="#fff" />
                </>
              ) : f === 'ninja' ? (
                <>
                  <rect x="-22" y="-15" width="44" height="7" rx="2" fill="#ef4444" />
                  <rect x="-16" y="-7" width="32" height="10" rx="5" fill="#fff" />
                  <circle cx="-7" cy="-2" r="2.3" fill="#18181b" />
                  <circle cx="7" cy="-2" r="2.3" fill="#18181b" />
                </>
              ) : f === 'astronaut' ? (
                <rect x="-17" y="-12" width="34" height="19" rx="9" fill="#0f172a" stroke="#e2e8f0" strokeWidth="1.5" />
              ) : f === 'pirate' ? (
                <>
                  <circle cx="-8" cy="-4" r="5.5" fill="#18181b" />
                  <circle cx="8" cy="-4" r="2.5" fill="#18181b" />
                </>
              ) : f === 'heart' ? (
                <>
                  <circle cx="-8" cy="-4" r="4" fill="#e11d48" />
                  <circle cx="8" cy="-4" r="4" fill="#e11d48" />
                </>
              ) : f === 'clown' ? (
                <>
                  <circle cx="-8" cy="-6" r="2.3" fill="#18181b" />
                  <circle cx="8" cy="-6" r="2.3" fill="#18181b" />
                  <circle cx="0" cy="1" r="5" fill="#ef4444" />
                </>
              ) : f === 'alien' ? (
                <>
                  <circle cx="-10" cy="-3" r="3.2" fill="#fff" stroke="#18181b" strokeWidth="1" />
                  <circle cx="0" cy="-8" r="3.2" fill="#fff" stroke="#18181b" strokeWidth="1" />
                  <circle cx="10" cy="-3" r="3.2" fill="#fff" stroke="#18181b" strokeWidth="1" />
                </>
              ) : (
                <>
                  <circle cx="-7" cy="-3" r="2.5" fill="#18181b" />
                  <circle cx="7" cy="-3" r="2.5" fill="#18181b" />
                </>
              )}

              <path
                d="M-8 7 Q0 14 8 7"
                fill="none"
                stroke={f === 'astronaut' ? '#7dd3fc' : '#18181b'}
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </>
          )}
        </g>
      </g>
    </svg>
  );
};
