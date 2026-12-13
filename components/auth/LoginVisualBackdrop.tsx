"use client";

import React from "react";

/**
 * Custom crisp SVG illustrations and glowing wave graphics matching the
 * DualEdge Careers Student Portal visual direction (OMR card, open book,
 * pencil, calculator, coordinate graph, math symbols, and energy waves).
 */

export function DesktopEducationalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Deep midnight navy radial atmospheric base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 75% at 22% 45%, #07224A 0%, #03142E 52%, #020C1E 100%)",
        }}
      />

      {/* Ambient cyan / electric-blue & subtle gold glow pockets */}
      <div
        className="absolute -left-24 top-1/3 h-[520px] w-[520px] rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(13, 94, 244, 0.28) 0%, rgba(13, 94, 244, 0.06) 50%, transparent 72%)",
        }}
      />
      <div
        className="absolute right-[8%] top-[12%] h-[480px] w-[480px] rounded-full opacity-60"
        style={{
          background:
            "radial-gradient(circle, rgba(20, 184, 166, 0.2) 0%, rgba(56, 189, 248, 0.08) 48%, transparent 74%)",
        }}
      />
      <div
        className="absolute left-[18%] bottom-[-120px] h-[360px] w-[540px] rounded-full opacity-50"
        style={{
          background:
            "radial-gradient(circle, rgba(250, 204, 21, 0.14) 0%, rgba(245, 158, 11, 0.04) 48%, transparent 72%)",
        }}
      />

      {/* Sweeping Cyan, Blue & Golden Wave Ribbons across the stage */}
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="deskCyanWave1" x1="0%" y1="88%" x2="100%" y2="12%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.1" />
            <stop offset="42%" stopColor="#38BDF8" stopOpacity="0.55" />
            <stop offset="76%" stopColor="#2DD4BF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0D5EF4" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="deskCyanWave2" x1="8%" y1="95%" x2="96%" y2="38%">
            <stop offset="0%" stopColor="#0D5EF4" stopOpacity="0.08" />
            <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.42" />
            <stop offset="82%" stopColor="#22D3EE" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0284C7" stopOpacity="0.06" />
          </linearGradient>
          <linearGradient id="deskGoldWave" x1="0%" y1="78%" x2="55%" y2="95%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
            <stop offset="35%" stopColor="#FACC15" stopOpacity="0.58" />
            <stop offset="72%" stopColor="#FDE047" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Diagonal cyan sweep passing behind center-right */}
        <path
          d="M -60 760 C 260 640, 480 490, 760 340 C 1020 200, 1240 120, 1500 70"
          stroke="url(#deskCyanWave1)"
          strokeWidth="3"
        />
        <path
          d="M -40 795 C 290 685, 520 535, 795 375 C 1060 220, 1280 155, 1500 110"
          stroke="url(#deskCyanWave1)"
          strokeWidth="1.2"
          strokeOpacity="0.55"
        />

        {/* Lower horizontal-arc cyan wave */}
        <path
          d="M -40 845 C 320 820, 620 795, 920 725 C 1180 665, 1340 595, 1500 520"
          stroke="url(#deskCyanWave2)"
          strokeWidth="2.6"
        />
        <path
          d="M 120 885 C 460 855, 760 815, 1060 740 C 1240 695, 1380 650, 1500 605"
          stroke="url(#deskCyanWave2)"
          strokeWidth="1.25"
          strokeOpacity="0.5"
        />

        {/* Warm golden bottom-left ribbon */}
        <path
          d="M -40 705 C 120 755, 290 830, 560 865 C 680 880, 790 875, 890 860"
          stroke="url(#deskGoldWave)"
          strokeWidth="2.8"
        />
        <path
          d="M -40 722 C 130 772, 300 842, 540 874"
          stroke="url(#deskGoldWave)"
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
      </svg>

      {/* CENTRAL & LEFT-MIDGROUND EDUCATIONAL FLOATING GRAPHICS */}
      {/* Positioned around ~38%-56% X so they stay visible between Left Copy & Right Login Card */}
      <div className="absolute inset-0">
        {/* ÷ Division Symbol (Top left-center) */}
        <div className="hidden xl:block absolute left-[24%] top-[13%] text-[#56A8FF]/75 text-4xl font-semibold drop-shadow-[0_0_14px_rgba(56,189,248,0.45)]">
          ÷
        </div>

        {/* Coordinate Graph Axes + Curve (Top center-left) */}
        <svg
          viewBox="0 0 150 120"
          fill="none"
          className="hidden xl:block absolute left-[28%] top-[10%] w-32 h-26 opacity-80 drop-shadow-[0_0_12px_rgba(56,189,248,0.35)]"
        >
          {/* Y axis */}
          <line x1="36" y1="12" x2="36" y2="108" stroke="#60A5FA" strokeWidth="1.4" strokeOpacity="0.7" />
          <polygon points="36,8 32,16 40,16" fill="#60A5FA" fillOpacity="0.7" />
          {/* X axis */}
          <line x1="12" y1="78" x2="140" y2="78" stroke="#60A5FA" strokeWidth="1.4" strokeOpacity="0.7" />
          <polygon points="144,78 136,74 136,82" fill="#60A5FA" fillOpacity="0.7" />
          {/* Tick marks */}
          <line x1="60" y1="74" x2="60" y2="82" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="88" y1="74" x2="88" y2="82" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="116" y1="74" x2="116" y2="82" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="32" y1="50" x2="40" y2="50" stroke="#60A5FA" strokeWidth="1.2" strokeOpacity="0.55" />
          {/* Sinusoidal / parabola curve */}
          <path
            d="M 16 95 C 34 95, 48 24, 72 24 C 96 24, 106 86, 132 76"
            stroke="#38BDF8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <text x="23" y="16" fill="#93C5FD" fontSize="10" fontWeight="600">y</text>
          <text x="136" y="92" fill="#93C5FD" fontSize="10" fontWeight="600">x</text>
        </svg>

        {/* Big Floating Question Mark ? */}
        <div className="hidden lg:block absolute left-[43.5%] top-[9%] text-[#58A6FF]/75 text-6xl xl:text-7xl font-bold leading-none drop-shadow-[0_0_20px_rgba(56,189,248,0.4)]">
          ?
        </div>

        {/* x² Symbol */}
        <div className="hidden xl:block absolute left-[51%] top-[12%] text-[#93C5FD]/80 text-2xl font-semibold tracking-tight drop-shadow-[0_0_12px_rgba(96,165,250,0.4)]">
          x<sup className="text-sm">2</sup>
        </div>

        {/* OMR / Multiple-Choice Test Card (Tilted, Center Lane) */}
        <div className="hidden xl:block absolute left-[42.5%] 2xl:left-[40%] top-[26%] -rotate-6 w-32 2xl:w-36 rounded-2xl border border-sky-200/35 bg-gradient-to-br from-[#DCEBFF]/90 via-[#BFD7FF]/85 to-[#8EB8FA]/80 p-3 2xl:p-3.5 shadow-[0_18px_45px_rgba(2,12,32,0.55),0_0_28px_rgba(56,189,248,0.22)]">
          <div className="space-y-2 2xl:space-y-2.5">
            {[
              { letter: "A", active: true, barW: "w-12 2xl:w-14" },
              { letter: "B", active: false, barW: "w-14 2xl:w-16" },
              { letter: "C", active: false, barW: "w-10 2xl:w-12" },
              { letter: "D", active: false, barW: "w-13 2xl:w-15" },
            ].map((row) => (
              <div key={row.letter} className="flex items-center gap-2.5">
                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-extrabold ${
                    row.active
                      ? "border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-[0_0_8px_rgba(29,78,216,0.6)]"
                      : "border-[#3B5998]/55 bg-white/60 text-[#1E3A8A]"
                  }`}
                >
                  {row.letter}
                </div>
                <div
                  className={`h-2 ${row.barW} rounded-full ${
                    row.active ? "bg-[#1D4ED8]/55" : "bg-[#1E3A8A]/20"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Plus + Symbol */}
        <div className="hidden xl:block absolute left-[41%] top-[53%] text-[#60A5FA]/80 text-4xl font-semibold drop-shadow-[0_0_14px_rgba(56,189,248,0.45)]">
          +
        </div>

        {/* Classic Yellow Pencil (Angled between OMR card & book) */}
        <svg
          viewBox="0 0 120 140"
          fill="none"
          className="hidden xl:block absolute left-[46%] top-[49%] w-22 2xl:w-24 h-26 2xl:h-28 drop-shadow-[0_14px_24px_rgba(2,8,23,0.6)]"
        >
          <g transform="rotate(28 60 70)">
            {/* Eraser */}
            <rect x="52" y="10" width="16" height="12" rx="3" fill="#F472B6" />
            {/* Ferrule */}
            <rect x="52" y="21" width="16" height="7" fill="#CBD5E1" />
            {/* Yellow wooden barrel */}
            <rect x="52" y="28" width="16" height="74" fill="#FACC15" />
            <rect x="57" y="28" width="6" height="74" fill="#EAB308" />
            {/* Sharpened wood cone */}
            <polygon points="52,102 68,102 60,122" fill="#FDE68A" />
            {/* Graphite tip */}
            <polygon points="57,114 63,114 60,122" fill="#1E293B" />
          </g>
        </svg>

        {/* Mini Calculator Illustration */}
        <svg
          viewBox="0 0 92 114"
          fill="none"
          className="hidden xl:block absolute left-[47.5%] top-[67%] w-18 2xl:w-20 h-22 2xl:h-24 rotate-[16deg] drop-shadow-[0_16px_28px_rgba(2,10,28,0.65)]"
        >
          <rect x="6" y="6" width="80" height="102" rx="12" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.8" />
          <rect x="14" y="15" width="64" height="22" rx="5" fill="#0F172A" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="48" y1="26" x2="70" y2="26" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
          {/* Buttons 4x3 */}
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={15 + c * 22}
                y={46 + r * 14}
                width="16"
                height="10"
                rx="3"
                fill={r === 3 && c === 2 ? "#FACC15" : "#93C5FD"}
                fillOpacity={r === 3 && c === 2 ? 0.92 : 0.78}
              />
            ))
          )}
        </svg>

        {/* Open Study Book (Bottom center-left) */}
        <svg
          viewBox="0 0 210 130"
          fill="none"
          className="hidden lg:block absolute left-[28%] xl:left-[30%] bottom-[9%] w-40 xl:w-48 h-28 drop-shadow-[0_18px_36px_rgba(13,94,244,0.3)]"
        >
          {/* Back cover */}
          <path
            d="M 16 62 L 102 36 L 194 62 L 106 112 Z"
            fill="#1E3A8A"
            stroke="#60A5FA"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Left curved page */}
          <path
            d="M 22 56 Q 62 32 103 42 L 103 98 Q 62 84 22 92 Z"
            fill="#E2EEFF"
          />
          {/* Right curved page */}
          <path
            d="M 188 56 Q 148 32 107 42 L 107 98 Q 148 84 188 92 Z"
            fill="#C7DCFF"
          />
          {/* Center spine fold */}
          <line x1="105" y1="42" x2="105" y2="102" stroke="#1D4ED8" strokeOpacity="0.45" strokeWidth="2" />
          {/* Ruled page lines */}
          {[0, 1, 2, 3, 4].map((i) => (
            <React.Fragment key={i}>
              <path
                d={`M 34 ${54 + i * 7} Q 65 ${44 + i * 7} 95 ${50 + i * 7}`}
                stroke="#3B82F6"
                strokeOpacity="0.35"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d={`M 115 ${50 + i * 7} Q 145 ${44 + i * 7} 176 ${54 + i * 7}`}
                stroke="#2563EB"
                strokeOpacity="0.35"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </React.Fragment>
          ))}
        </svg>

        {/* Bottom math symbols: √x, π, Σ */}
        <div className="hidden lg:block absolute left-[17%] bottom-[13%] text-[#93C5FD]/85 text-3xl font-semibold tracking-tight drop-shadow-[0_0_14px_rgba(56,189,248,0.45)]">
          √x
        </div>
        <div className="hidden xl:block absolute left-[40%] bottom-[7%] text-[#93C5FD]/80 text-3xl font-serif font-bold drop-shadow-[0_0_14px_rgba(56,189,248,0.45)]">
          π
        </div>
        <div className="hidden xl:block absolute left-[46%] bottom-[11%] text-[#BFDBFE]/85 text-4xl font-semibold drop-shadow-[0_0_16px_rgba(56,189,248,0.5)]">
          Σ
        </div>
      </div>
    </div>
  );
}

export function MobileEducationalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Deep midnight navy backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 110% 60% at 50% 18%, #07234C 0%, #03132C 52%, #020C1E 100%)",
        }}
      />

      {/* Glowing blue / cyan wave lines in header & footer */}
      <svg
        viewBox="0 0 430 920"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="mobWaveTop" x1="0%" y1="30%" x2="100%" y2="8%">
            <stop offset="0%" stopColor="#0D5EF4" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.25" />
          </linearGradient>
          <linearGradient id="mobWaveBottom" x1="0%" y1="90%" x2="100%" y2="82%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#22D3EE" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#0D5EF4" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        <path
          d="M -20 185 C 95 140, 210 125, 450 85"
          stroke="url(#mobWaveTop)"
          strokeWidth="2.2"
        />
        <path
          d="M -20 205 C 120 165, 250 140, 450 115"
          stroke="url(#mobWaveTop)"
          strokeWidth="1.1"
          strokeOpacity="0.55"
        />
        <path
          d="M -20 845 C 120 820, 290 830, 450 795"
          stroke="url(#mobWaveBottom)"
          strokeWidth="2"
        />
      </svg>

      {/* Subtle floating math & educational graphics framing the top mobile banner (above the text stack) */}
      <div className="absolute left-6 top-[64px] text-[#60A5FA]/75 text-4xl font-bold leading-none drop-shadow-[0_0_16px_rgba(56,189,248,0.45)]">
        ?
      </div>
      <div className="absolute left-4 top-[116px] text-[#38BDF8]/65 text-xl font-semibold">
        +
      </div>
      <div className="absolute left-24 top-[66px] text-[#93C5FD]/55 text-sm font-semibold">
        √x
      </div>
      <div className="absolute right-28 top-[64px] text-[#93C5FD]/55 text-xs font-semibold">
        x<sup>2</sup>
      </div>
      <div className="absolute right-14 top-[118px] text-[#60A5FA]/45 text-base font-serif font-bold">
        π
      </div>

      {/* Glowing Open Book (Top Right of Mobile Atmospheric Strip) */}
      <svg
        viewBox="0 0 140 90"
        fill="none"
        className="absolute right-4 top-[60px] w-20 h-14 opacity-90 drop-shadow-[0_10px_22px_rgba(56,189,248,0.3)]"
      >
        <path d="M 10 42 L 68 24 L 130 42 L 72 78 Z" fill="#1E3A8A" stroke="#60A5FA" strokeOpacity="0.4" strokeWidth="1.2" />
        <path d="M 14 38 Q 42 22 69 29 L 69 68 Q 42 58 14 64 Z" fill="#DCEBFF" />
        <path d="M 126 38 Q 98 22 71 29 L 71 68 Q 98 58 126 64 Z" fill="#BFD7FF" />
        <line x1="70" y1="29" x2="70" y2="70" stroke="#1D4ED8" strokeOpacity="0.4" strokeWidth="1.5" />
      </svg>

      {/* Small Calculator Illustration (Far right edge, tucked clear of centered text) */}
      <svg
        viewBox="0 0 64 80"
        fill="none"
        className="absolute -right-1 top-[104px] w-10 h-12 rotate-12 opacity-75 drop-shadow-[0_8px_18px_rgba(2,10,28,0.6)]"
      >
        <rect x="4" y="4" width="56" height="72" rx="9" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.4" />
        <rect x="10" y="10" width="44" height="15" rx="4" fill="#0F172A" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={11 + c * 15}
              y={32 + r * 12}
              width="11"
              height="8"
              rx="2.5"
              fill={r === 2 && c === 2 ? "#FACC15" : "#93C5FD"}
              fillOpacity={0.85}
            />
          ))
        )}
      </svg>
    </div>
  );
}
