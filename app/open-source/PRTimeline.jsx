"use client";
import { useMemo, useState } from "react";
import Arrow from "../components/Arrow";
import OrgLogo from "../components/OrgLogo";

// Months shown open by default; older months start collapsed.
const OPEN_MONTHS = 2;

function formatDay(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

function monthLabel(key) {
  return new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

function Card({ p }) {
  return (
    <a
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col rounded-2xl border border-white/[0.07] bg-[#141414] p-5 transition-colors hover:border-white/20"
    >
      <span className="flex items-center gap-2.5 text-xs text-white/45">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/[0.04] ring-1 ring-white/10">
          <OrgLogo name={p.logo} className="h-4 w-4" />
        </span>
        <span className="min-w-0 truncate">
          {p.repo.split("/")[1]} <span className="text-orange-400">#{p.number}</span>
        </span>
        <span className="ml-auto shrink-0 tabular-nums">{formatDay(p.merged)}</span>
      </span>
      <h3 className="mt-3 text-base font-medium leading-snug tracking-[-0.01em] text-white">{p.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
      <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
        {p.tags.slice(0, 3).map((t) => (
          <span key={t} className="rounded-full border border-white/12 px-2.5 py-0.5 text-[11px] text-white/55">
            {t}
          </span>
        ))}
        <Arrow dir="up-right" className="ml-auto h-4 w-4 text-orange-400 opacity-60 transition-opacity group-hover:opacity-100" />
      </span>
    </a>
  );
}

// Sidebar with stats and a repo filter, next to PRs grouped by merge month.
// Older months collapse to one line, so the page grows slowly.
export default function PRTimeline({ prs }) {
  const [repo, setRepo] = useState("all");
  const [year, setYear] = useState("all");

  // Years with at least one merged PR, newest first.
  const years = useMemo(() => [...new Set(prs.map((p) => p.merged.slice(0, 4)))].sort().reverse(), [prs]);
  const inYear = useMemo(() => prs.filter((p) => year === "all" || p.merged.startsWith(year)), [prs, year]);

  const repos = useMemo(() => {
    const counts = new Map();
    for (const p of inYear) counts.set(p.repo, { n: (counts.get(p.repo)?.n || 0) + 1, logo: p.logo });
    return [...counts.entries()].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]));
  }, [inYear]);

  const months = useMemo(() => {
    const groups = new Map();
    for (const p of inYear) {
      if (repo !== "all" && p.repo !== repo) continue;
      const key = p.merged.slice(0, 7);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    }
    return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [inYear, repo]);

  const orgs = new Set(inYear.map((p) => p.repo.split("/")[0].toLowerCase())).size;
  const item = (active) =>
    `flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
      active ? "bg-white/[0.06] text-white" : "text-white/55 hover:bg-white/[0.03] hover:text-white"
    }`;

  return (
    <div className="mt-10 grid gap-10 sm:mt-12 lg:grid-cols-[16rem_1fr] lg:gap-14">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <dl className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          {[
            [inYear.length, "merged PRs"],
            [repos.length, "repositories"],
            [orgs, "organisations"],
          ].map(([n, label]) => (
            <div key={label} className="rounded-2xl border border-white/[0.07] bg-[#141414] px-4 py-3">
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="block text-2xl font-semibold tracking-[-0.03em] text-white">{n}</span>
                <span className="text-xs text-white/45">{label}</span>
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 mb-2 px-3 text-xs font-semibold uppercase tracking-widest text-white/35">Year</p>
        <div className="flex flex-wrap gap-1.5 px-3 lg:px-0" role="group" aria-label="Filter by year">
          {["all", ...years].map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              onClick={() => {
                setYear(y);
                setRepo("all");
              }}
              className={`rounded-full border px-3 py-1 text-xs tabular-nums transition-colors ${
                year === y ? "border-orange-400/60 bg-orange-400/10 text-white" : "border-white/12 text-white/55 hover:border-white/30 hover:text-white"
              }`}
            >
              {y === "all" ? "All years" : y}
            </button>
          ))}
        </div>

        <p className="mt-8 mb-2 px-3 text-xs font-semibold uppercase tracking-widest text-white/35">Repositories</p>
        <div className="-mx-6 flex gap-1 overflow-x-auto px-6 lg:mx-0 lg:flex-col lg:px-0" role="group" aria-label="Filter by repository">
          <button type="button" aria-pressed={repo === "all"} onClick={() => setRepo("all")} className={`${item(repo === "all")} shrink-0 lg:shrink`}>
            <span className="flex-1">All</span>
            <span className="text-xs tabular-nums text-white/35">{inYear.length}</span>
          </button>
          {repos.map(([r, { n, logo }]) => (
            <button key={r} type="button" aria-pressed={repo === r} onClick={() => setRepo(r)} className={`${item(repo === r)} shrink-0 lg:shrink`}>
              <OrgLogo name={logo} className="h-4 w-4" />
              <span className="flex-1 truncate">{r.split("/")[1]}</span>
              <span className="text-xs tabular-nums text-white/35">{n}</span>
            </button>
          ))}
        </div>
      </aside>

      <div className="space-y-10">
        {months.map(([key, items], i) => (
          <details key={`${year}-${repo}-${key}`} open={i < OPEN_MONTHS} className="group/month">
            <summary className="flex cursor-pointer list-none items-baseline gap-3 border-b border-white/10 pb-3 [&::-webkit-details-marker]:hidden">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-white sm:text-2xl">{monthLabel(key)}</h2>
              <span className="text-sm text-white/40">
                {items.length} {items.length === 1 ? "PR" : "PRs"}
              </span>
              <span aria-hidden="true" className="ml-auto text-sm text-white/40 transition-transform group-open/month:rotate-180">
                ▾
              </span>
            </summary>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => (
                <li key={p.url}>
                  <Card p={p} />
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
