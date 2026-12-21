"use client";

import Link from "next/link";
import { AdminHeader, Loading, Notice } from "@/components/admin/AdminUi";
import { formatBytes, useAdminData } from "@/components/admin/useAdminData";

interface Stats {
  totals: { users: number; invitations: number; live: number; rsvps: number; openReports: number };
  storage: { kind: string; bytes: number; files: number }[];
  days: string[];
  series: Record<"views" | "rsvps" | "published" | "signups", number[]>;
  topTemplates: { templateId: string; count: number }[];
}

const SERIES: { key: keyof Stats["series"]; label: string }[] = [
  { key: "views", label: "Invitation views" },
  { key: "rsvps", label: "RSVP replies" },
  { key: "published", label: "Invitations published" },
  { key: "signups", label: "New accounts" },
];

/** 30 daily bars; the latest day is emphasised and the total labelled. */
function DailyBars({ label, values, days }: { label: string; values: number[]; days: string[] }) {
  const max = Math.max(1, ...values);
  const total = values.reduce((a, b) => a + b, 0);
  const W = 300;
  const H = 72;
  const gap = 2;
  const bw = (W - gap * (values.length - 1)) / values.length;
  return (
    <figure className="rounded-[16px] border border-line bg-cream p-5">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium text-charcoal">{label}</span>
        <span className="font-serif text-[30px] leading-none text-espresso">{total.toLocaleString("en-IN")}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 h-[72px] w-full" role="img" aria-label={`${label}: ${total} in the last 30 days`}>
        {values.map((v, i) => {
          const h = v === 0 ? 1 : Math.max(2, (v / max) * H);
          return (
            <rect key={days[i]} x={i * (bw + gap)} y={H - h} width={bw} height={h} rx={1} fill={i === values.length - 1 ? "#352B27" : v === 0 ? "#E2D8CA" : "#B49A70"}>
              <title>{`${days[i]}: ${v}`}</title>
            </rect>
          );
        })}
      </svg>
      <p className="mt-2 flex justify-between text-[11px] text-charcoal/70">
        <span>30 days ago</span>
        <span>Today</span>
      </p>
    </figure>
  );
}

export default function AdminOverview() {
  const { data, error, loading } = useAdminData<Stats>("/api/admin/stats");

  return (
    <div>
      <AdminHeader eyebrow="Admin console" title="Overview" />
      <Notice error={error} />
      {loading && !data ? (
        <Loading />
      ) : data ? (
        <>
          <dl className="mt-8 grid grid-cols-2 overflow-hidden rounded-[16px] border border-line sm:grid-cols-3 lg:grid-cols-5">
            {(
              [
                ["Users", data.totals.users, "/admin/users"],
                ["Invitations", data.totals.invitations, "/admin/invitations"],
                ["Published", data.totals.live, "/admin/invitations?status=live"],
                ["RSVP replies", data.totals.rsvps, null],
                ["Open reports", data.totals.openReports, "/admin/reports"],
              ] as const
            ).map(([label, value, href]) => (
              <div key={label} className="-mb-px -mr-px border-b border-r border-line bg-cream px-5 py-5">
                <dt className="text-[12.5px] font-medium text-charcoal">{href ? <Link href={href} className="hover:underline">{label}</Link> : label}</dt>
                <dd className={`mt-2 font-serif text-[38px] leading-none ${label === "Open reports" && value > 0 ? "text-[#8E4A40]" : "text-espresso"}`}>
                  {value.toLocaleString("en-IN")}
                </dd>
              </div>
            ))}
          </dl>

          <h2 className="display mt-12 text-[28px]">Last 30 days</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {SERIES.map((s) => (
              <DailyBars key={s.key} label={s.label} values={data.series[s.key]} days={data.days} />
            ))}
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="display text-[28px]">Storage</h2>
              <ul className="mt-4 divide-y divide-line rounded-[16px] border border-line bg-cream">
                {data.storage.length === 0 ? (
                  <li className="px-5 py-4 text-[14px] text-charcoal">No uploads recorded yet.</li>
                ) : (
                  data.storage.map((s) => (
                    <li key={s.kind} className="flex items-center justify-between px-5 py-4 text-[14px]">
                      <span>{s.kind === "template-preview" ? "Template previews" : "Couple photographs"}</span>
                      <span className="text-charcoal">
                        {s.files.toLocaleString("en-IN")} files · <strong className="text-espresso">{formatBytes(s.bytes)}</strong>
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </section>
            <section>
              <h2 className="display text-[28px]">Most-used designs</h2>
              <ol className="mt-4 divide-y divide-line rounded-[16px] border border-line bg-cream">
                {data.topTemplates.length === 0 ? (
                  <li className="px-5 py-4 text-[14px] text-charcoal">No invitations yet.</li>
                ) : (
                  data.topTemplates.map((t, i) => (
                    <li key={t.templateId ?? i} className="flex items-center justify-between px-5 py-4 text-[14px]">
                      <span>
                        <span className="mr-3 font-serif text-gold">{String(i + 1).padStart(2, "0")}</span>
                        {t.templateId ?? "Unknown"}
                      </span>
                      <span className="text-charcoal">{t.count}</span>
                    </li>
                  ))
                )}
              </ol>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
