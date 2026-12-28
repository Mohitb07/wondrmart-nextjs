"use client";

import { getReviewSummary } from "@/actions/getReviewSummary";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { FiCheck, FiExternalLink, FiGlobe, FiMinus } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";

type ReviewSummaryCardProps = {
  productId: string;
};

function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function getHostnameLabel(rawUrl: string, fallback: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return fallback;
  }
}

function formatUpdatedDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

const ReviewSummaryCard: React.FC<ReviewSummaryCardProps> = ({ productId }) => {
  const { data: reviewSummary, isLoading, isError } = useQuery({
    queryKey: ["reviewSummary", productId],
    queryFn: () => getReviewSummary(productId),
    refetchOnWindowFocus: false,
    retry: 1,
  });

  if (isLoading || isError || !reviewSummary) {
    return null;
  }

  const safeSources = (reviewSummary.sources || []).filter((s) =>
    isSafeExternalUrl(s.url)
  );
  const updatedLabel = formatUpdatedDate(reviewSummary.fetched_at);
  const sourceCountText =
    safeSources.length > 0
      ? `Based on ${safeSources.length} public web ${
          safeSources.length === 1 ? "source" : "sources"
        }`
      : "Based on public web reviews";

  return (
    <section
      aria-labelledby="web-review-summary-heading"
      className="relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-gradient-to-br from-zinc-900/90 via-zinc-900/65 to-zinc-950/95 p-5 sm:p-7 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.85)]"
    >
      {/* Subtle ambient glow in the top-left corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-brand/10 blur-3xl"
      />

      <div className="relative space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/10 text-brand shadow-inner">
              <HiSparkles className="text-lg" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="web-review-summary-heading"
                className="text-lg sm:text-xl font-bold tracking-tight text-white"
              >
                What Reviewers Say
              </h2>
              <p className="text-xs text-zinc-400">
                {sourceCountText}
                {updatedLabel ? ` · Updated ${updatedLabel}` : ""}
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            AI Digest
          </span>
        </div>

        {/* Verdict Summary */}
        <p className="max-w-4xl border-l-2 border-brand/60 pl-4 text-sm sm:text-[15px] leading-7 text-zinc-200">
          {reviewSummary.summary}
        </p>

        {/* Pros & Cons */}
        {(reviewSummary.pros.length > 0 || reviewSummary.cons.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviewSummary.pros.length > 0 && (
              <div className="rounded-xl border border-zinc-800/80 border-t-2 border-t-emerald-500/50 bg-zinc-950/60 p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                      <FiCheck className="text-[11px]" strokeWidth={2.75} aria-hidden="true" />
                    </span>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Pros
                    </h3>
                  </div>
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-emerald-300/90">
                    {reviewSummary.pros.length}
                  </span>
                </div>

                <ul className="space-y-2">
                  {reviewSummary.pros.map((pro, idx) => (
                    <li
                      key={`${idx}-${pro}`}
                      className="flex items-start gap-2.5 rounded-lg border border-zinc-800/70 bg-zinc-900/55 px-3 py-2 text-[13px] leading-snug text-zinc-200 transition-colors hover:border-emerald-500/30 hover:bg-zinc-900/90"
                    >
                      <FiCheck
                        className="mt-0.5 flex-shrink-0 text-xs text-emerald-400"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span>{pro}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {reviewSummary.cons.length > 0 && (
              <div className="rounded-xl border border-zinc-800/80 border-t-2 border-t-amber-500/50 bg-zinc-950/60 p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                      <FiMinus className="text-[11px]" strokeWidth={2.75} aria-hidden="true" />
                    </span>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Cons
                    </h3>
                  </div>
                  <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-300/90">
                    {reviewSummary.cons.length}
                  </span>
                </div>

                <ul className="space-y-2">
                  {reviewSummary.cons.map((con, idx) => (
                    <li
                      key={`${idx}-${con}`}
                      className="flex items-start gap-2.5 rounded-lg border border-zinc-800/70 bg-zinc-900/55 px-3 py-2 text-[13px] leading-snug text-zinc-200 transition-colors hover:border-amber-500/30 hover:bg-zinc-900/90"
                    >
                      <FiMinus
                        className="mt-0.5 flex-shrink-0 text-xs text-amber-400"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                      <span>{con}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Sources & Attribution Footer */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-t border-zinc-800/80 pt-4">
          {safeSources.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 mr-1">
                <FiGlobe className="text-xs" aria-hidden="true" />
                Sources
              </span>
              {safeSources.map((source) => (
                <a
                  key={source.url}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={source.title}
                  className="group inline-flex max-w-[200px] items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-950/80 px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-brand/50 hover:bg-zinc-900 hover:text-white"
                >
                  <span className="truncate">
                    {getHostnameLabel(source.url, source.title)}
                  </span>
                  <FiExternalLink
                    className="flex-shrink-0 text-[10px] text-zinc-500 transition-colors group-hover:text-brand"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          ) : (
            <span />
          )}

          <p className="text-[11px] text-zinc-500 lg:text-right">
            Summarized from external web reviews, not verified store purchases.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ReviewSummaryCard;
