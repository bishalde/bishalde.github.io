"use client";
import { useMemo, useState } from "react";
import Arrow from "../components/Arrow";
import OrgLogo from "../components/OrgLogo";

const PAGE_SIZE = 10;

function formatDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Compact, filterable list of merged PRs. Each row is one line and expands
// for the summary, so the page stays short however many PRs are added.
export default function PRList({ prs }) {
  const [repo, setRepo] = useState("all");
  const [year, setYear] = useState("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  // Years with at least one merged PR, newest first.
  const years = useMemo(
    () => [...new Set(prs.map((p) => p.merged.slice(0, 4)))].sort().reverse(),
    [prs],
  );
  const inYear = useMemo(
    () => prs.filter((p) => year === "all" || p.merged.startsWith(year)),
    [prs, year],
  );

  // Repos in the selected year, ordered by how many PRs they have, then by name.
  const repos = useMemo(() => {
    const counts = new Map();
    for (const p of inYear) counts.set(p.repo, (counts.get(p.repo) || 0) + 1);
    return [...counts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    );
  }, [inYear]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inYear.filter(
      (p) =>
        (repo === "all" || p.repo === repo) &&
        (!q ||
          [p.title, p.summary, p.repo, String(p.number), ...p.tags]
            .join(" ")
            .toLowerCase()
            .includes(q)),
    );
  }, [inYear, repo, query]);

  const shown = filtered.slice(0, limit);

  function pickRepo(r) {
    setRepo(r);
    setLimit(PAGE_SIZE);
  }

  function pickYear(y) {
    setYear(y);
    setRepo("all");
    setLimit(PAGE_SIZE);
  }

  const chip = (active) =>
    `inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
      active
        ? "border-orange-400/60 bg-orange-400/10 text-white"
        : "border-white/12 text-white/60 hover:border-white/30 hover:text-white"
    }`;

  return (
    <div className="mt-10 sm:mt-12">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
          role="group"
          aria-label="Filter by repository"
        >
          <button
            type="button"
            aria-pressed={repo === "all"}
            onClick={() => pickRepo("all")}
            className={chip(repo === "all")}
          >
            All <span className="text-white/40">{inYear.length}</span>
          </button>
          {repos.map(([r, n]) => {
            const p = prs.find((x) => x.repo === r);
            return (
              <button
                key={r}
                type="button"
                aria-pressed={repo === r}
                onClick={() => pickRepo(r)}
                className={chip(repo === r)}
              >
                <OrgLogo name={p.logo} className="h-3.5 w-3.5" />
                {r.split("/")[1]} <span className="text-white/40">{n}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <label className="shrink-0">
            <span className="sr-only">Filter by year</span>
            <select
              value={year}
              onChange={(e) => pickYear(e.target.value)}
              className="rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-sm text-white focus:border-orange-400/60 focus:outline-none"
            >
              <option value="all" className="bg-[#141414]">
                All years
              </option>
              {years.map((y) => (
                <option key={y} value={y} className="bg-[#141414]">
                  {y}
                </option>
              ))}
            </select>
          </label>
          <label className="relative block flex-1 lg:w-64 lg:flex-none">
            <span className="sr-only">Search pull requests</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(PAGE_SIZE);
              }}
              placeholder="Search fixes…"
              className="w-full rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-sm text-white placeholder:text-white/35 focus:border-orange-400/60 focus:outline-none"
            />
          </label>
        </div>
      </div>

      <p className="mt-6 text-xs text-white/40" aria-live="polite">
        {filtered.length === prs.length
          ? `${prs.length} pull requests`
          : `${filtered.length} of ${prs.length} pull requests`}
      </p>

      <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
        {shown.map((p) => (
          <li key={p.url}>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] ring-1 ring-white/10">
                  <OrgLogo name={p.logo} className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-white/45">
                    {p.repo}{" "}
                    <span className="text-orange-400">#{p.number}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-base font-medium tracking-[-0.01em] text-white sm:text-lg">
                    {p.title}
                  </span>
                </span>
                <span className="hidden shrink-0 text-xs tabular-nums text-white/45 sm:block">
                  {formatDate(p.merged)}
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/12 text-white/60 transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <div className="pb-6 sm:pl-[3.25rem]">
                <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {p.summary}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ab7df8]/40 px-2.5 py-0.5 text-xs text-[#ab7df8]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ab7df8]" />{" "}
                    Merged {formatDate(p.merged)}
                  </span>
                  {p.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/12 px-3 py-1 text-xs text-white/60"
                    >
                      {t}
                    </span>
                  ))}
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-2 text-sm text-orange-400 hover:text-orange-300"
                  >
                    View PR #{p.number}
                    <Arrow dir="up-right" className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </details>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="py-10 text-center text-sm text-white/50">
            No pull requests match.
          </li>
        )}
      </ul>

      {filtered.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE_SIZE)}
          className="mt-8 rounded-full border border-white/15 px-6 py-2.5 text-sm text-white transition-colors hover:border-white/40 hover:bg-white/5"
        >
          Show {Math.min(PAGE_SIZE, filtered.length - limit)} more
        </button>
      )}
    </div>
  );
}
