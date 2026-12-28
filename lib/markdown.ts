import TurndownService from "turndown";
import { marked } from "marked";
import { sanitize } from "isomorphic-dompurify";

const turndownService = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  codeBlockStyle: "fenced",
});

export const convertHtmlToMarkdown = (htmlOrMarkdown: string): string => {
  if (!htmlOrMarkdown) return "";
  // If string contains HTML tags like <ul, <li, <div, <p, <strong, etc.
  if (/<[a-z][\s\S]*>/i.test(htmlOrMarkdown)) {
    try {
      return turndownService.turndown(htmlOrMarkdown);
    } catch {
      return htmlOrMarkdown;
    }
  }
  return htmlOrMarkdown;
};

export const renderDescriptionToHtml = (description: string): string => {
  if (!description) return "";
  try {
    let htmlContent = description;
    // If it's pure Markdown (no HTML tags), convert Markdown to HTML
    if (!/<[a-z][\s\S]*>/i.test(description)) {
      htmlContent = marked.parse(description, { async: false }) as string;
    }
    return sanitize(htmlContent);
  } catch {
    return sanitize(description);
  }
};

/**
 * Splits a single line of text at sentence-ending full stops while preserving
 * decimal/version numbers (e.g. "6.9", "3.2") and ellipses.
 */
function splitLineByFullStops(line: string): {
  parts: string[];
  hasSentenceStop: boolean;
} {
  const parts: string[] = [];
  let start = 0;
  let hasSentenceStop = false;

  for (let i = 0; i < line.length; i++) {
    if (line[i] !== ".") continue;

    const prev = i > 0 ? line[i - 1] : "";
    const next = i + 1 < line.length ? line[i + 1] : "";

    // Keep decimal/version numbers like 6.9 or 5.3 intact
    if (/\d/.test(prev) && /\d/.test(next)) continue;

    // Skip interior dots of an ellipsis ("...")
    if (next === ".") continue;

    const isEndOfLine = next === "";
    const isFollowedBySpace = /\s/.test(next);
    const isFollowedByCapital = /[A-Z]/.test(next);

    if (isEndOfLine || isFollowedBySpace || isFollowedByCapital) {
      hasSentenceStop = true;
      const chunk = line.slice(start, i).replace(/\.+$/, "").trim();
      if (chunk) parts.push(chunk);
      start = i + 1;
    }
  }

  const tail = line.slice(start).trim();
  if (tail) parts.push(tail);

  return { parts, hasSentenceStop };
}

/**
 * Converts pasted product description text into Markdown bullet points based
 * on full stops (and multi-line bullet items). Returns null when the pasted
 * text is a plain inline snippet without sentence stops or line breaks so
 * normal inline pasting still works.
 */
export const formatPastedTextToBullets = (rawText: string): string | null => {
  if (!rawText) return null;

  const normalized = rawText.replace(/\r\n?/g, "\n").trim();
  if (!normalized) return null;

  const rawLines = normalized
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const hasMultipleLines = rawLines.length > 1;
  const bullets: string[] = [];
  let foundSentenceStop = false;
  let foundExistingBullet = false;

  for (const rawLine of rawLines) {
    const bulletMatch = rawLine.match(/^([-*•●▪◦]+|\d+\.)\s+(.*)$/);
    const cleanLine = bulletMatch ? bulletMatch[2].trim() : rawLine;
    if (bulletMatch) foundExistingBullet = true;

    const { parts, hasSentenceStop } = splitLineByFullStops(cleanLine);
    if (hasSentenceStop) foundSentenceStop = true;

    for (const part of parts) {
      const cleaned = part.replace(/^[-*•●▪◦]+\s*/, "").trim();
      if (cleaned) bullets.push(`- ${cleaned}`);
    }
  }

  if (!foundSentenceStop && !hasMultipleLines && !foundExistingBullet) {
    return null;
  }

  return bullets.length > 0 ? bullets.join("\n") : null;
};
