"use client";

import React from "react";

/**
 * Educational SVG illustrations (open books, TEST checklist clipboard,
 * graduation cap, math symbols, and glowing cyan/blue wave ribbons) matching
 * the DualEdge Careers Student Portal visual theme.
 *
 * Uses explicit positioning/dimensions inside `position: absolute; inset: 0`
 * containers so illustrations remain anchored in all dev/production CSS builds.
 */

export function HeroBannerArtwork({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      {/* Glowing blue/cyan ambient light pockets */}
      <div
        style={{
          position: "absolute",
          left: "-64px",
          top: "-64px",
          width: "288px",
          height: "288px",
          borderRadius: "9999px",
          opacity: 0.55,
          background:
            "radial-gradient(circle, rgba(13, 94, 244, 0.34) 0%, transparent 72%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: "12%",
          top: "-40px",
          width: "320px",
          height: "320px",
          borderRadius: "9999px",
          opacity: 0.6,
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.24) 0%, rgba(20, 184, 166, 0.08) 52%, transparent 74%)",
        }}
      />

      {/* Sweeping glowing blue wave curves */}
      <svg
        viewBox="0 0 1200 320"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id="portalHeroWave1" x1="0%" y1="90%" x2="100%" y2="15%">
            <stop offset="0%" stopColor="#0D5EF4" stopOpacity="0.1" />
            <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.52" />
            <stop offset="85%" stopColor="#22D3EE" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0D5EF4" stopOpacity="0.05" />
          </linearGradient>
          <linearGradient id="portalHeroWave2" x1="20%" y1="100%" x2="95%" y2="25%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.05" />
            <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path
          d="M -40 275 C 240 260, 480 210, 740 135 C 940 78, 1080 42, 1240 20"
          stroke="url(#portalHeroWave1)"
          strokeWidth="2.6"
        />
        <path
          d="M 120 300 C 400 280, 620 225, 860 155 C 1020 108, 1140 80, 1240 65"
          stroke="url(#portalHeroWave2)"
          strokeWidth="1.3"
        />
      </svg>

      {/* Desktop Right-Side Educational Cluster (Book, TEST Clipboard, Graduation Cap, ?, π) */}
      <div
        className="hidden md:block"
        style={{
          position: "absolute",
          inset: 0,
          opacity: subtle ? 0.52 : 1,
          transform: subtle ? "translateX(-150px)" : undefined,
        }}
      >
        {/* Question mark left-mid */}
        <div
          style={{
            position: "absolute",
            right: "44%",
            top: "24px",
            color: "rgba(96, 165, 250, 0.58)",
            fontSize: "44px",
            fontWeight: 700,
            lineHeight: 1,
            textShadow: "0 0 16px rgba(56,189,248,0.4)",
          }}
        >
          ?
        </div>

        {/* Question mark center-top */}
        <div
          style={{
            position: "absolute",
            right: "26%",
            top: "12px",
            color: "rgba(56, 189, 248, 0.65)",
            fontSize: "54px",
            fontWeight: 700,
            lineHeight: 1,
            textShadow: "0 0 18px rgba(56,189,248,0.45)",
          }}
        >
          ?
        </div>

        {/* Subtle math symbols */}
        <div
          style={{
            position: "absolute",
            right: "48%",
            bottom: "42px",
            color: "rgba(147, 197, 253, 0.5)",
            fontSize: "18px",
            fontWeight: 600,
          }}
        >
          √x
        </div>
        <div
          style={{
            position: "absolute",
            right: "10%",
            bottom: "42px",
            color: "rgba(147, 197, 253, 0.5)",
            fontSize: "20px",
            fontFamily: "Georgia, serif",
            fontWeight: 700,
          }}
        >
          π
        </div>

        {/* Floating Open Textbook */}
        <svg
          viewBox="0 0 190 125"
          fill="none"
          style={{
            position: "absolute",
            right: "30%",
            top: "30px",
            width: "168px",
            height: "110px",
            transform: "rotate(-6deg)",
            filter: "drop-shadow(0 14px 28px rgba(13,94,244,0.35))",
          }}
        >
          <path
            d="M 14 58 L 92 34 L 176 58 L 96 106 Z"
            fill="#1E40AF"
            stroke="#60A5FA"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <path d="M 20 52 Q 56 30 93 40 L 93 92 Q 56 80 20 86 Z" fill="#E8F1FF" />
          <path d="M 170 52 Q 134 30 97 40 L 97 92 Q 134 80 170 86 Z" fill="#C7DCFF" />
          <line x1="95" y1="40" x2="95" y2="96" stroke="#2563EB" strokeOpacity="0.45" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => (
            <React.Fragment key={i}>
              <path
                d={`M 32 ${51 + i * 7} Q 60 ${42 + i * 7} 86 ${48 + i * 7}`}
                stroke="#3B82F6"
                strokeOpacity="0.35"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d={`M 104 ${48 + i * 7} Q 130 ${42 + i * 7} 158 ${51 + i * 7}`}
                stroke="#2563EB"
                strokeOpacity="0.35"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </React.Fragment>
          ))}
        </svg>

        {/* Floating "TEST" Checklist Clipboard */}
        <div
          style={{
            position: "absolute",
            right: "15%",
            top: "20px",
            width: "126px",
            transform: "rotate(8deg)",
            borderRadius: "16px",
            border: "1px solid rgba(186, 230, 253, 0.45)",
            background:
              "linear-gradient(135deg, rgba(234,243,255,0.96) 0%, rgba(210,228,255,0.92) 55%, rgba(168,202,255,0.88) 100%)",
            padding: "12px",
            boxShadow:
              "0 18px 40px rgba(2,10,28,0.5), 0 0 24px rgba(56,189,248,0.22)",
          }}
        >
          <div
            style={{
              margin: "-16px auto 6px",
              height: "10px",
              width: "40px",
              borderRadius: "9999px",
              backgroundColor: "#1E3A8A",
              border: "1px solid rgba(125, 211, 252, 0.4)",
            }}
          />
          <div
            style={{
              fontSize: "11px",
              fontWeight: 900,
              letterSpacing: "0.1em",
              color: "#0B1C39",
              textAlign: "center",
              marginBottom: "8px",
            }}
          >
            TEST
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {[true, true, false].map((checked, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div
                  style={{
                    width: "14px",
                    height: "14px",
                    borderRadius: "4px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "8px",
                    fontWeight: 900,
                    backgroundColor: checked ? "#0D5EF4" : "rgba(255,255,255,0.75)",
                    color: "#FFFFFF",
                    border: checked ? "none" : "1px solid rgba(30, 58, 138, 0.4)",
                  }}
                >
                  {checked ? "✓" : ""}
                </div>
                <div
                  style={{
                    height: "6px",
                    flex: 1,
                    borderRadius: "9999px",
                    backgroundColor: "rgba(30, 58, 138, 0.25)",
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Graduation Cap */}
        <svg
          viewBox="0 0 120 90"
          fill="none"
          style={{
            position: "absolute",
            right: "4%",
            top: "16px",
            width: "96px",
            height: "80px",
            transform: "rotate(12deg)",
            filter: "drop-shadow(0 12px 24px rgba(2,8,23,0.65))",
          }}
        >
          <polygon points="60,14 110,34 60,54 10,34" fill="#1E293B" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="1.2" />
          <path d="M 32 43 V 62 C 32 70, 88 70, 88 62 V 43" fill="#0F172A" stroke="#38BDF8" strokeOpacity="0.3" strokeWidth="1" />
          <line x1="94" y1="39" x2="94" y2="68" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="94" cy="70" r="3.5" fill="#FACC15" />
        </svg>
      </div>

      {/* Mobile Compact Educational Graphics (Right side of Mobile Welcome Hero) */}
      <div className="md:hidden" style={{ position: "absolute", inset: 0 }}>
        <div
          style={{
            position: "absolute",
            right: "34%",
            top: "16px",
            color: "rgba(96, 165, 250, 0.55)",
            fontSize: "28px",
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          ?
        </div>
        <div
          style={{
            position: "absolute",
            right: "8px",
            top: "12px",
            width: "80px",
            transform: "rotate(8deg)",
            borderRadius: "12px",
            border: "1px solid rgba(186, 230, 253, 0.45)",
            background:
              "linear-gradient(135deg, rgba(234,243,255,0.95) 0%, rgba(182,211,255,0.9) 100%)",
            padding: "8px",
            boxShadow: "0 10px 24px rgba(2,10,28,0.45)",
          }}
        >
          <div
            style={{
              fontSize: "9px",
              fontWeight: 900,
              letterSpacing: "0.1em",
              color: "#0B1C39",
              textAlign: "center",
              marginBottom: "4px",
            }}
          >
            TEST
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {[true, true, false].map((c, idx) => (
              <div key={idx} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "3px",
                    fontSize: "7px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    backgroundColor: c ? "#0D5EF4" : "#FFFFFF",
                    color: "#FFFFFF",
                    border: c ? "none" : "1px solid #94A3B8",
                  }}
                >
                  {c ? "✓" : ""}
                </span>
                <span
                  style={{
                    height: "4px",
                    flex: 1,
                    borderRadius: "9999px",
                    backgroundColor: "rgba(30, 58, 138, 0.25)",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <svg
          viewBox="0 0 140 90"
          fill="none"
          style={{
            position: "absolute",
            right: "56px",
            top: "64px",
            width: "80px",
            height: "56px",
            transform: "rotate(-6deg)",
            opacity: 0.9,
            filter: "drop-shadow(0 6px 14px rgba(2,10,28,0.45))",
          }}
        >
          <path d="M 10 42 L 68 24 L 130 42 L 72 78 Z" fill="#1E40AF" />
          <path d="M 14 38 Q 42 22 69 29 L 69 68 Q 42 58 14 64 Z" fill="#E8F1FF" />
          <path d="M 126 38 Q 98 22 71 29 L 71 68 Q 98 58 126 64 Z" fill="#C7DCFF" />
        </svg>
      </div>
    </div>
  );
}

export function PromoExamArtwork() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        userSelect: "none",
      }}
    >
      {/* Subtle wave line */}
      <svg
        viewBox="0 0 500 220"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <path
          d="M -20 185 C 120 155, 280 120, 520 55"
          stroke="#38BDF8"
          strokeOpacity="0.28"
          strokeWidth="2"
        />
        <path
          d="M 40 210 C 190 175, 340 145, 520 95"
          stroke="#0D5EF4"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
      </svg>

      {/* Right-aligned floating TEST clipboard & stacked books */}
      <div className="hidden sm:block" style={{ position: "absolute", inset: 0 }}>
        <div
          style={{
            position: "absolute",
            right: "27%",
            top: "16px",
            color: "rgba(96, 165, 250, 0.52)",
            fontSize: "28px",
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          ?
        </div>
        <div
          style={{
            position: "absolute",
            right: "20px",
            top: "20px",
            width: "84px",
            transform: "rotate(6deg)",
            borderRadius: "12px",
            border: "1px solid rgba(186, 230, 253, 0.45)",
            background: "linear-gradient(135deg, #EAF3FF 0%, #BDD6FF 100%)",
            padding: "10px",
            boxShadow: "0 16px 32px rgba(2,10,28,0.45)",
          }}
        >
          <div
            style={{
              fontSize: "9px",
              fontWeight: 900,
              letterSpacing: "0.1em",
              color: "#0B1C39",
              textAlign: "center",
              marginBottom: "6px",
            }}
          >
            TEST
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {[true, true, false].map((checked, idx) => (
              <div key={idx} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "3px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "7px",
                    fontWeight: 700,
                    backgroundColor: checked ? "#0D5EF4" : "#FFFFFF",
                    color: "#FFFFFF",
                    border: checked ? "none" : "1px solid #94A3B8",
                  }}
                >
                  {checked ? "✓" : ""}
                </span>
                <span
                  style={{
                    height: "5px",
                    flex: 1,
                    borderRadius: "9999px",
                    backgroundColor: "rgba(30, 58, 138, 0.25)",
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        {/* Stacked books */}
        <svg
          viewBox="0 0 110 70"
          fill="none"
          style={{
            position: "absolute",
            right: "48px",
            bottom: "12px",
            width: "96px",
            height: "64px",
            filter: "drop-shadow(0 10px 20px rgba(2,10,28,0.5))",
          }}
        >
          <rect x="12" y="34" width="84" height="16" rx="4" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.2" />
          <rect x="18" y="37" width="70" height="4" rx="2" fill="#E0F2FE" fillOpacity="0.7" />
          <rect x="18" y="18" width="76" height="15" rx="4" fill="#0EA5E9" stroke="#BAE6FD" strokeWidth="1.2" />
          <rect x="24" y="21" width="62" height="3.5" rx="1.5" fill="#FFFFFF" fillOpacity="0.75" />
        </svg>
      </div>
    </div>
  );
}
