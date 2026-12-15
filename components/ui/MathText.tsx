"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathSegment {
  type: "text" | "inline" | "block";
  content: string;
}

/**
 * Checks whether a single `$` at `index` opens a valid same-line inline math expression
 * and returns the closing `$` index if matched, or `-1` otherwise.
 */
function findInlineClosingDollar(input: string, openIndex: number): number {
  const start = openIndex + 1;
  if (start >= input.length) return -1;

  for (let i = start; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === "\n") return -1;
    if (ch === "\\" && i + 1 < input.length) {
      i += 1;
      continue;
    }
    if (ch === "$") {
      // Do not treat `$$` as an empty inline math delimiter.
      if (i === start || input[i + 1] === "$") return -1;
      const candidate = input.slice(start, i);
      if (!candidate.trim()) return -1;
      return i;
    }
  }
  return -1;
}

/**
 * Tokenizes plain text and LaTeX math segments (`$$...$$`, `\[...\]`, `$...$`, `\(...\)`).
 * Plain text stays unparsed and is rendered via React text nodes rather than raw HTML.
 */
export function tokenizeMathText(input: string): MathSegment[] {
  if (!input) return [];

  const segments: MathSegment[] = [];
  let textBuffer = "";
  let i = 0;

  const flushText = () => {
    if (textBuffer) {
      segments.push({ type: "text", content: textBuffer });
      textBuffer = "";
    }
  };

  while (i < input.length) {
    // Escaped literal dollar `\$` in prose
    if (input[i] === "\\" && input[i + 1] === "$") {
      textBuffer += "$";
      i += 2;
      continue;
    }

    // Block math: `$$...$$`
    if (input[i] === "$" && input[i + 1] === "$") {
      const closeIdx = input.indexOf("$$", i + 2);
      if (closeIdx !== -1) {
        const expr = input.slice(i + 2, closeIdx).trim();
        if (expr) {
          flushText();
          segments.push({ type: "block", content: expr });
          i = closeIdx + 2;
          continue;
        }
      }
      textBuffer += "$$";
      i += 2;
      continue;
    }

    // Block math: `\[...\]`
    if (input[i] === "\\" && input[i + 1] === "[") {
      const closeIdx = input.indexOf("\\]", i + 2);
      if (closeIdx !== -1) {
        const expr = input.slice(i + 2, closeIdx).trim();
        if (expr) {
          flushText();
          segments.push({ type: "block", content: expr });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Inline math: `\(...\)`
    if (input[i] === "\\" && input[i + 1] === "(") {
      const closeIdx = input.indexOf("\\)", i + 2);
      if (closeIdx !== -1) {
        const expr = input.slice(i + 2, closeIdx).trim();
        if (expr) {
          flushText();
          segments.push({ type: "inline", content: expr });
          i = closeIdx + 2;
          continue;
        }
      }
    }

    // Inline math: `$...$`
    if (input[i] === "$") {
      const closeIdx = findInlineClosingDollar(input, i);
      if (closeIdx !== -1) {
        const expr = input.slice(i + 1, closeIdx).trim();
        if (expr) {
          flushText();
          segments.push({ type: "inline", content: expr });
          i = closeIdx + 1;
          continue;
        }
      }
      textBuffer += "$";
      i += 1;
      continue;
    }

    textBuffer += input[i];
    i += 1;
  }

  flushText();
  return segments;
}

function renderLatex(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr, {
      displayMode,
      throwOnError: false,
      strict: "ignore",
      trust: false,
    });
  } catch {
    return "";
  }
}

interface MathTextProps {
  text?: string | null;
  className?: string;
  as?: "span" | "div" | "p";
}

/**
 * Safely renders mixed plain text (English/Hindi, punctuation, line breaks) and KaTeX LaTeX.
 * Plain text is always rendered as React text nodes; only delimited TeX expressions pass
 * through KaTeX with `trust: false` so untrusted text is never injected as raw HTML.
 */
export default function MathText({
  text,
  className = "",
  as: Component = "span",
}: MathTextProps) {
  const segments = useMemo(() => tokenizeMathText(text ?? ""), [text]);

  if (!text) return null;

  return (
    <Component className={`dec-math-root ${className}`.trim()}>
      {segments.map((seg, idx) => {
        if (seg.type === "text") {
          return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
        }

        const isBlock = seg.type === "block";
        const html = renderLatex(seg.content, isBlock);

        if (!html) {
          return (
            <React.Fragment key={idx}>
              {isBlock ? `$$${seg.content}$$` : `$${seg.content}$`}
            </React.Fragment>
          );
        }

        return (
          <span
            key={idx}
            className={isBlock ? "dec-math-block" : "dec-math-inline"}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </Component>
  );
}
