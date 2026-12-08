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
