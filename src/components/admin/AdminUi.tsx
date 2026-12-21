import { Loader2 } from "lucide-react";

export function AdminHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-3 text-[clamp(36px,4.6vw,52px)]">{title}</h1>
      </div>
      {children}
    </div>
  );
}

export function Notice({ error, ok }: { error?: string; ok?: string }) {
  return (
    <div aria-live="polite" className="mt-5">
      {error && (
        <p role="alert" className="rounded-[10px] border border-[#C9A6A0] bg-[#F7EEEB] px-4 py-3 text-[14px] text-[#7F3F35]">
          {error}
        </p>
      )}
      {ok && !error && <p className="rounded-[10px] bg-[#E4E6DC] px-4 py-3 text-[14px] text-[#3F5A45]">{ok}</p>}
    </div>
  );
}

export function Loading() {
  return (
    <div className="grid place-items-center py-20">
      <Loader2 className="animate-spin text-charcoal" aria-label="Loading" />
    </div>
  );
}

export function Table({ head, children, minWidth = 760 }: { head: string[]; children: React.ReactNode; minWidth?: number }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-[16px] border border-line bg-cream">
      <table className="w-full text-left text-[14px]" style={{ minWidth }}>
        <thead className="border-b border-line text-[11.5px] uppercase tracking-[0.12em] text-charcoal">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-line [&>tr:last-child]:border-0 [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3">{children}</tbody>
      </table>
    </div>
  );
}

export function Pill({ tone = "neutral", children }: { tone?: "good" | "bad" | "neutral" | "warn"; children: React.ReactNode }) {
  const cls = {
    good: "bg-[#E4E6DC] text-[#3F5A45]",
    bad: "bg-[#F1E4E1] text-[#8E4A40]",
    warn: "bg-champagne text-espresso",
    neutral: "bg-beige text-charcoal",
  }[tone];
  return <span className={`inline-block rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${cls}`}>{children}</span>;
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-end gap-2 text-[13px]">
      <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <span className="px-2 text-charcoal">
        Page {page} of {pages}
      </span>
      <button type="button" className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </nav>
  );
}
