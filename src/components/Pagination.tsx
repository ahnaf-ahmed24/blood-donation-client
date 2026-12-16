"use client";

import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  /** Shown between the arrows, e.g. "1–12 of 36". */
  summary?: string;
}

/** Shared pagination control – identical on every list page. */
export default function Pagination({ page, totalPages, onChange, summary }: Props) {
  if (totalPages <= 1) return summary ? <p className="text-sm text-base-content/55">{summary}</p> : null;

  const pages: (number | "…")[] = [];
  for (let index = 1; index <= totalPages; index += 1) {
    if (index === 1 || index === totalPages || Math.abs(index - page) <= 1) {
      pages.push(index);
    } else if (pages[pages.length - 1] !== "…") {
      pages.push("…");
    }
  }

  return (
    <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="text-sm text-base-content/55">{summary}</p>

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="btn btn-ghost btn-sm btn-square disabled:opacity-35"
        >
          <FiChevronLeft aria-hidden />
        </button>

        {pages.map((entry, index) =>
          entry === "…" ? (
            <span key={`gap-${index}`} className="px-1.5 text-base-content/40">
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onChange(entry)}
              aria-current={entry === page ? "page" : undefined}
              className={`btn btn-sm min-w-9 ${
                entry === page ? "btn-primary" : "btn-ghost"
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="btn btn-ghost btn-sm btn-square disabled:opacity-35"
        >
          <FiChevronRight aria-hidden />
        </button>
      </nav>
    </div>
  );
}
