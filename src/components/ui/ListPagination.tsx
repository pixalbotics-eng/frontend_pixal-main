'use client';

import React from 'react';
import Link from 'next/link';
import type { PaginationMeta } from '@/lib/pagination';

type ListPaginationProps = {
  meta: PaginationMeta | null;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  className?: string;
  /** When set, pages are real links, so crawlers can reach every page of the list. */
  hrefFor?: (page: number) => string;
};

export default function ListPagination({
  meta,
  onPageChange,
  isLoading = false,
  className = '',
  hrefFor,
}: ListPaginationProps) {
  if (!meta || meta.totalPages <= 1) return null;

  const { page, totalPages, total, limit } = meta;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, Math.max(0, total));

  const pill = 'inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border px-4 py-2 text-sm font-medium';
  const linkClass = `${pill} border-pb-border bg-pb-surface text-pb-text transition hover:border-pb-accent/40`;

  return (
    <nav
      className={`mt-10 flex flex-col items-center justify-between gap-4 border-t border-pb-border pt-8 sm:flex-row ${className}`}
      aria-label="Pagination"
    >
      <p className="text-sm text-pb-muted">
        <span className="font-medium text-pb-text">
          Page {page} of {totalPages}
        </span>
        {total > 0 ? (
          <span className="ml-2">
            ({start}–{end} of {total})
          </span>
        ) : null}
      </p>
      {hrefFor ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {page > 1 && (
            <Link href={hrefFor(page - 1)} prefetch={false} scroll={false} className={linkClass}>
              Previous
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) =>
            n === page ? (
              <span key={n} aria-current="page" className={`${pill} border-pb-accent bg-pb-accent text-white`}>
                {n}
              </span>
            ) : (
              <Link key={n} href={hrefFor(n)} prefetch={false} scroll={false} aria-label={`Page ${n}`} className={linkClass}>
                {n}
              </Link>
            )
          )}
          {page < totalPages && (
            <Link href={hrefFor(page + 1)} prefetch={false} scroll={false} className={linkClass}>
              Next
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={isLoading || page <= 1}
            className="min-w-[5rem] rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-text transition hover:border-pb-accent/40 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={isLoading || page >= totalPages}
            className="min-w-[5rem] rounded-full border border-pb-border bg-pb-surface px-4 py-2 text-sm font-medium text-pb-text transition hover:border-pb-accent/40 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
          </button>
        </div>
      )}
    </nav>
  );
}
