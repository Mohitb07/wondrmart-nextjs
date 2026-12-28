"use client";

import React, { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import {
  convertHtmlToMarkdown,
  formatPastedTextToBullets,
} from "@/lib/markdown";
import {
  FiBold,
  FiItalic,
  FiList,
  FiEye,
  FiEdit3,
  FiType,
} from "react-icons/fi";

interface MarkdownEditorProps {
  value: string;
  onChange: (val: string) => void;
  isDark?: boolean;
}

export default function MarkdownEditor({
  value,
  onChange,
  isDark = true,
}: MarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [autoBulletOnPaste, setAutoBulletOnPaste] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const insertMarkdown = (prefix: string, suffix: string = "", defaultText: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || defaultText;

    const replacement = `${prefix}${selectedText}${suffix}`;
    const newValue = value.substring(0, start) + replacement + value.substring(end);

    onChange(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + selectedText.length
      );
    }, 0);
  };

  const handleBold = () => insertMarkdown("**", "**", "bold text");
  const handleItalic = () => insertMarkdown("*", "*", "italic text");
  const handleHeading = () => insertMarkdown("\n### ", "", "Heading");
  const handleBulletList = () => insertMarkdown("\n- ", "", "Bullet point");

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!autoBulletOnPaste) return;

    const plainText = e.clipboardData.getData("text/plain");
    const htmlText = !plainText ? e.clipboardData.getData("text/html") : "";
    const sourceText = plainText || (htmlText ? convertHtmlToMarkdown(htmlText) : "");

    const formattedBullets = formatPastedTextToBullets(sourceText);
    if (!formattedBullets) return;

    e.preventDefault();

    const textarea = e.currentTarget;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    let before = value.substring(0, start);
    const after = value.substring(end);

    // If cursor sits right after an empty "- " or "* " bullet prefix, replace it
    // instead of producing "- - First item".
    if (/(^|\n)[-*]\s$/.test(before)) {
      before = before.replace(/[-*]\s$/, "");
    }

    const needsLeadingNewline = before.length > 0 && !before.endsWith("\n");
    const needsTrailingNewline = after.length > 0 && !after.startsWith("\n");

    const inserted = `${needsLeadingNewline ? "\n" : ""}${formattedBullets}${
      needsTrailingNewline ? "\n" : ""
    }`;
    const nextValue = before + inserted + after;
    const nextCursorPos = before.length + inserted.length;

    onChange(nextValue);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextCursorPos, nextCursorPos);
      }
    }, 0);
  };

  return (
    <div
      className={`rounded-lg border overflow-hidden transition-colors ${
        isDark ? "bg-neutral-900 border-neutral-800" : "bg-white border-neutral-300"
      }`}
    >
      {/* Top Toolbar */}
      <div
        className={`px-3 py-2 border-b flex flex-wrap items-center justify-between gap-2 ${
          isDark ? "bg-neutral-800/80 border-neutral-800" : "bg-neutral-100 border-neutral-200"
        }`}
      >
        {/* Formatting Buttons */}
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={handleBold}
            title="Bold (**text**)"
            className={`p-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors ${
              isDark ? "hover:bg-neutral-700 text-neutral-300" : "hover:bg-neutral-200 text-neutral-700"
            }`}
          >
            <FiBold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleItalic}
            title="Italic (*text*)"
            className={`p-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors ${
              isDark ? "hover:bg-neutral-700 text-neutral-300" : "hover:bg-neutral-200 text-neutral-700"
            }`}
          >
            <FiItalic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleHeading}
            title="Heading (### Heading)"
            className={`p-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors ${
              isDark ? "hover:bg-neutral-700 text-neutral-300" : "hover:bg-neutral-200 text-neutral-700"
            }`}
          >
            <FiType className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleBulletList}
            title="Bullet List (- item)"
            className={`p-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors ${
              isDark ? "hover:bg-neutral-700 text-brand-light" : "hover:bg-neutral-200 text-neutral-800"
            }`}
          >
            <FiList className="w-3.5 h-3.5" /> Bullet List
          </button>
          <button
            type="button"
            onClick={() => setAutoBulletOnPaste((prev) => !prev)}
            title="Automatically format pasted sentences (split by full stop) into bullet points"
            className={`ml-1 px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors ${
              autoBulletOnPaste
                ? "bg-brand-light/15 border-brand-light/40 text-brand-light"
                : isDark
                ? "bg-neutral-900 border-neutral-700 text-neutral-400 hover:text-neutral-200"
                : "bg-white border-neutral-300 text-neutral-500 hover:text-neutral-800"
            }`}
          >
            Auto-bullets on paste: {autoBulletOnPaste ? "ON" : "OFF"}
          </button>
        </div>

        {/* Write / Preview Tab Switcher */}
        <div
          className={`flex rounded p-0.5 border ${
            isDark ? "bg-neutral-900 border-neutral-700" : "bg-neutral-200 border-neutral-300"
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab("write")}
            className={`px-2.5 py-1 text-xs font-bold rounded flex items-center gap-1 transition-all ${
              activeTab === "write"
                ? "bg-brand-light text-black shadow-sm"
                : isDark
                ? "text-neutral-400 hover:text-neutral-200"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <FiEdit3 className="w-3 h-3" /> Write
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`px-2.5 py-1 text-xs font-bold rounded flex items-center gap-1 transition-all ${
              activeTab === "preview"
                ? "bg-brand-light text-black shadow-sm"
                : isDark
                ? "text-neutral-400 hover:text-neutral-200"
                : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            <FiEye className="w-3 h-3" /> Preview
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      {activeTab === "write" ? (
        <textarea
          ref={textareaRef}
          rows={10}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPaste={handlePaste}
          placeholder={`Enter product description in Markdown (pasting sentences auto-creates bullets)...

Example:
- UNIBODY DESIGN: Heat-forged aluminium enclosure
- DURABLE CERAMIC SHIELD: Front & back protection
- 30-hour battery life`}
          className={`w-full p-3.5 text-xs font-mono focus:outline-none resize-y min-h-[200px] ${
            isDark
              ? "bg-neutral-900 text-neutral-100 placeholder-neutral-500"
              : "bg-white text-neutral-900 placeholder-neutral-400"
          }`}
        />
      ) : (
        <div
          className={`p-4 min-h-[200px] max-h-[400px] overflow-y-auto text-xs prose max-w-none ${
            isDark
              ? "bg-neutral-900 text-neutral-200 prose-invert"
              : "bg-neutral-50 text-neutral-800"
          }`}
        >
          {value.trim() ? (
            <ReactMarkdown>{convertHtmlToMarkdown(value)}</ReactMarkdown>
          ) : (
            <p className="text-neutral-500 italic text-xs">Nothing to preview yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
