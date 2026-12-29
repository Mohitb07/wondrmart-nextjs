"use client";

import {
  AssistantHistoryItem,
  AssistantProductCard,
  streamShoppingAssistant,
} from "@/actions/askShoppingAssistant";
import { formatPrice } from "@/lib/format";
import { cloudinaryImage } from "@/services/cloudinary";
import { AdvancedImage } from "@cloudinary/react";
import axios from "axios";
import { sanitize } from "isomorphic-dompurify";
import { marked } from "marked";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowDown, FiArrowUp, FiArrowUpRight, FiMaximize2, FiMinimize2, FiSquare, FiTrash2, FiX, FiMonitor, FiActivity, FiStar, FiRepeat, FiTag, FiBarChart2 } from "react-icons/fi";
import styles from "./Assistant.module.css";
import { HiSparkles } from "react-icons/hi2";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AssistantProductCard[];
  status?: string;
  isStreaming?: boolean;
  isError?: boolean;
};

const MAX_MESSAGE_CHARS = 300;
const MAX_HISTORY_MESSAGES = 6;
const MAX_HISTORY_CONTENT_CHARS = 600;

const GENERAL_STARTERS = [
  { icon: FiMonitor, text: "Find a TV under ₹1,20,000" },
  { icon: FiBarChart2, text: "Compare Apple TV and Shield TV" },
  { icon: FiActivity, text: "Find a fitness watch for running" },
];

const PRODUCT_STARTERS = [
  { icon: FiStar, text: "What are the pros and cons?" },
  { icon: FiRepeat, text: "Show me similar alternatives" },
  { icon: FiTag, text: "Is this worth the price?" },
];

function AssistantOrb() {
  return <span aria-hidden="true" className={styles.orb} />;
}

function renderAssistantHtml(markdown: string): string {
  try {
    const parsed = marked.parse(markdown, { async: false }) as string;
    return sanitize(parsed);
  } catch {
    return sanitize(markdown);
  }
}

function getFriendlyErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  if (axios.isAxiosError(err)) {
    const serverMsg = err.response?.data?.message;
    if (typeof serverMsg === "string" && serverMsg.trim()) {
      return serverMsg;
    }
  }
  return "Sorry, something went wrong. Please try again.";
}

function MiniProductCard({
  product,
  onNavigate,
}: {
  product: AssistantProductCard;
  onNavigate: () => void;
}) {
  const isExternalUrl = /^https?:\/\//i.test(product.image_url || "");

  return (
    <Link
      href={`/product/${product.product_id}`}
      onClick={onNavigate}
      className="group flex items-center gap-2.5 rounded-xl border border-zinc-800/90 bg-zinc-950/80 p-2 transition-colors hover:border-brand/50 hover:bg-zinc-900"
    >
      <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-900 border border-zinc-800/80">
        {isExternalUrl ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <AdvancedImage
            cldImg={cloudinaryImage({
              imageUrl: product.image_url,
              width: 120,
              height: 120,
            })}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-zinc-100 group-hover:text-white">
          {product.name}
        </p>
        <p className="text-xs font-bold text-brand">
          {formatPrice(Number(product.price))}
        </p>
      </div>

      <FiArrowUpRight
        className="flex-shrink-0 text-sm text-zinc-500 transition-colors group-hover:text-brand"
        aria-hidden="true"
      />
    </Link>
  );
}

export default function ShoppingAssistant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);

  const panelRef = useRef<HTMLElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const followLatest = useRef(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const closeChat = () => {
    setIsOpen(false);
    setIsExpanded(false);
    launcherRef.current?.focus({ preventScroll: true });
  };

  const currentProductId = useMemo(() => {
    const match = pathname?.match(/^\/product\/([^/?#]+)$/);
    return match ? decodeURIComponent(match[1]) : null;
  }, [pathname]);

  const starters = currentProductId ? PRODUCT_STARTERS : GENERAL_STARTERS;

  const trackScroll = (thread: HTMLDivElement) => {
    const away = thread.scrollHeight - thread.scrollTop - thread.clientHeight >= 48;
    followLatest.current = !away;
    setShowScrollButton(away);
  };

  const jumpToLatest = () => {
    const thread = threadRef.current;
    if (!thread) return;
    thread.scrollTop = thread.scrollHeight;
    trackScroll(thread);
  };

  useEffect(() => {
    const panel = panelRef.current;
    const thread = threadRef.current;
    if (!isOpen || !panel || !thread) return;

    const viewport = window.visualViewport;
    const fitViewport = () => {
      if (!viewport) return;
      panel.style.setProperty("--visible-height", `${viewport.height}px`);
      panel.style.setProperty("--visible-top", `${viewport.offsetTop}px`);
    };
    const scrollToLatest = () => {
      if (followLatest.current) thread.scrollTop = thread.scrollHeight;
      trackScroll(thread);
    };
    followLatest.current = true;
    fitViewport();
    scrollToLatest();
    // Keyboard resizing and late-loading product images can both change the scroll range.
    const observer = new ResizeObserver(scrollToLatest);
    observer.observe(thread);
    viewport?.addEventListener("resize", fitViewport);
    viewport?.addEventListener("scroll", fitViewport);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener("resize", fitViewport);
      viewport?.removeEventListener("scroll", fitViewport);
    };
  }, [isOpen]);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    if (followLatest.current) thread.scrollTop = thread.scrollHeight;
    trackScroll(thread);
  }, [messages, isSending]);

  useEffect(() => {
    if (!isOpen) return;
    const mobile = window.matchMedia("(max-width: 639px), (max-height: 500px) and (pointer: coarse)");
    const focusTimer = setTimeout(() => {
      if (!mobile.matches) inputRef.current?.focus();
    }, 100);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeChat();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setMessages([]);
    inputRef.current?.focus();
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text || isSending) return;

    const history: AssistantHistoryItem[] = messages
      .filter((m) => !m.isError && !m.isStreaming)
      .slice(-MAX_HISTORY_MESSAGES)
      .map((m) => ({
        role: m.role,
        content: m.content.trim().slice(0, MAX_HISTORY_CONTENT_CHARS),
      }))
      .filter((m) => m.content.length > 0);

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: "user",
      content: text,
    };
    const assistantId = `a_${Date.now()}`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      status: "Thinking...",
      isStreaming: true,
    };

    const controller = new AbortController();
    abortRef.current = controller;

    followLatest.current = true;
    setMessages((prev) => [...prev, userMsg, placeholderMsg]);
    setInput("");
    setIsSending(true);

    try {
      await streamShoppingAssistant({
        message: text,
        history,
        currentProductId,
        signal: controller.signal,
        onStatus: (label) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, status: label } : m
            )
          );
        },
        onToken: (chunk) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: m.content + chunk, status: undefined }
                : m
            )
          );
        },
        onDone: (result) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: m.content || result.reply,
                    products: result.products,
                    status: undefined,
                    isStreaming: false,
                  }
                : m
            )
          );
        },
      });
    } catch (err) {
      if (controller.signal.aborted) {
        setMessages((prev) =>
          prev
            .map((m) =>
              m.id === assistantId
                ? { ...m, status: undefined, isStreaming: false }
                : m
            )
            .filter((m) => m.id !== assistantId || m.content.length > 0)
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: getFriendlyErrorMessage(err),
                  status: undefined,
                  isStreaming: false,
                  isError: true,
                }
              : m
          )
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className={styles.widget}>
      {isOpen && (
        <section
          id="shopping-assistant"
          ref={panelRef}
          role="dialog"
          aria-label="wondrMart AI Shopping Assistant"
          className={`${styles.panel} ${isExpanded ? styles.expanded : ""}`}
        >
          {/* Header */}
          <div className={styles.header}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={styles.avatar}>
                <AssistantOrb />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-white">
                  wondrMart AI
                </h2>
                <p className="truncate text-[11px] text-zinc-400">
                  Shopping assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsExpanded((expanded) => !expanded)}
                aria-label={isExpanded ? "Restore chat size" : "Expand chat"}
                title={isExpanded ? "Restore chat size" : "Expand chat"}
                aria-controls="shopping-assistant"
                className={`${styles.control} ${styles.resize}`}
              >
                {isExpanded ? <FiMinimize2 aria-hidden="true" /> : <FiMaximize2 aria-hidden="true" />}
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  aria-label="Clear chat"
                  title="Clear chat"
                  className={styles.control}
                >
                  <FiTrash2 className="text-sm" />
                </button>
              )}
              <button
                type="button"
                onClick={closeChat}
                aria-label="Close assistant"
                className={styles.control}
              >
                <FiX size={20} />
              </button>
            </div>
          </div>

          {/* Context Hint on Product Detail Pages */}
          {currentProductId && messages.length > 0 && (
            <div className="flex items-center gap-2 border-b border-zinc-800/70 bg-brand/5 px-4 py-2 text-[11px] font-medium text-brand">
              <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand" aria-hidden="true" />
              <span className="truncate">
                Viewing a product — ask about specs, reviews, or alternatives
              </span>
            </div>
          )}

          {/* Messages */}
          <div
            role="log"
            aria-label="Conversation"
            className={styles.thread}
            ref={threadRef}
            onScroll={({ currentTarget }) => trackScroll(currentTarget)}
            onLoadCapture={({ currentTarget: el }) => {
              if (followLatest.current) el.scrollTop = el.scrollHeight;
            }}
          >
            {messages.length === 0 ? (
              <div className={styles.welcome}>
                <div className="space-y-2 text-center">
                  <div className={styles.hero}>
                    <HiSparkles aria-hidden="true" size={17} />
                    <span className={styles.welcomeOrb}><AssistantOrb /></span>
                    <HiSparkles aria-hidden="true" size={13} />
                  </div>
                  <h3 className="text-[22px] font-bold leading-tight text-white">
                    {currentProductId ? "Is this the right pick?" : "What are you looking for?"}
                  </h3>
                  <p className="mx-auto max-w-[280px] text-sm leading-relaxed text-zinc-400">
                    {currentProductId ? "Ask about this product’s features, reviews or alternatives." : "Tell me your budget or compare a few products side by side."}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-col gap-2">
                    {starters.map(({ icon: Icon, text: prompt }) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className={styles.prompt}
                      >
                        <Icon aria-hidden="true" />
                        <span>{prompt}</span>
                        <FiArrowUpRight aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className={styles.user}>
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex min-w-0 flex-col items-start gap-2.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-light"><HiSparkles aria-hidden="true" /> wondrMart AI</span>
                    <div
                      className={`max-w-full rounded-xl border px-3.5 py-3 text-sm leading-relaxed ${
                        msg.isError
                          ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
                          : "border-zinc-800/90 bg-zinc-900/85 text-zinc-200"
                      }`}
                    >
                      {msg.isError ? (
                        <p>{msg.content}</p>
                      ) : !msg.content && msg.isStreaming ? (
                        <div role="status" className="inline-flex items-center gap-2 text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-bounce [animation-delay:-0.2s]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-bounce [animation-delay:-0.1s]" />
                            <span className="h-1.5 w-1.5 rounded-full bg-brand animate-bounce" />
                          </span>
                          <span className="text-xs font-medium">
                            {msg.status || "Thinking..."}
                          </span>
                        </div>
                      ) : (
                        <div>
                          <div
                            dangerouslySetInnerHTML={{
                              __html: renderAssistantHtml(msg.content),
                            }}
                            className="overflow-x-auto [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:space-y-1 [&_ul]:mb-2 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:space-y-1 [&_strong]:text-white [&_strong]:font-semibold [&_table]:w-full [&_table]:text-[11px] [&_table]:my-2 [&_table]:border-collapse [&_th]:border [&_th]:border-zinc-700 [&_th]:bg-zinc-950/70 [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:text-zinc-200 [&_td]:border [&_td]:border-zinc-800 [&_td]:px-2 [&_td]:py-1 [&_td]:text-zinc-300 [&_h1]:text-white [&_h1]:font-bold [&_h1]:mb-1 [&_h2]:text-white [&_h2]:font-bold [&_h2]:mb-1 [&_h3]:text-white [&_h3]:font-semibold [&_h3]:mb-1"
                          />
                          {msg.isStreaming && (
                            <span
                              aria-hidden="true"
                              className="ml-0.5 inline-block h-3.5 w-1.5 rounded-sm bg-brand align-middle animate-pulse"
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {!!msg.products?.length && (
                      <div className="w-full space-y-2">
                        {msg.products.map((product) => (
                          <MiniProductCard
                            key={product.product_id}
                            product={product}
                            onNavigate={() => setIsOpen(false)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )
              )
            )}

          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="relative shrink-0 px-4 pb-4 pt-2"
          >
            {showScrollButton && messages.length > 0 && (
              <button
                type="button"
                aria-label="Scroll to latest message"
                title="Scroll to latest message"
                className={styles.jump}
                onMouseDown={(event) => event.preventDefault()}
                onClick={jumpToLatest}
              >
                <FiArrowDown size={19} aria-hidden="true" />
              </button>
            )}
            {messages.length === 0 && (
              <p
                id="assistant-history-notice"
                className="mb-2 text-center text-[11px] leading-4 text-zinc-400"
              >
                Chat history won’t be saved.
              </p>
            )}
            <div className={styles.composer}>
              <input
                ref={inputRef}
                aria-describedby={messages.length === 0 ? "assistant-history-notice" : undefined}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_MESSAGE_CHARS}
                readOnly={isSending}
                placeholder={
                  currentProductId
                    ? "Ask about this product..."
                    : "Ask a shopping question…"
                }
                aria-label="Message shopping assistant"
                className="min-w-0 flex-1 bg-transparent text-base sm:text-sm text-zinc-100 placeholder:text-zinc-400 outline-none"
              />
              {input.length >= 240 && (
                <span className="text-[10px] tabular-nums text-zinc-500">
                  {input.length}/{MAX_MESSAGE_CHARS}
                </span>
              )}
              {isSending ? (
                <button
                  type="button"
                  onClick={handleStop}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className={styles.send}
                >
                  <FiSquare size={14} className="fill-current" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                  className={styles.send}
                >
                  <FiArrowUp size={20} strokeWidth={2.5} aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        hidden={isOpen}
        onClick={() => setIsOpen(true)}
        aria-label="Open AI Shopping Assistant"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className={styles.launcher}
      >
        <AssistantOrb />
        <span className={styles.launcherLabel}>Ask AI</span>
      </button>
    </div>
  );
}
