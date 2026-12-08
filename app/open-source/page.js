import Link from "next/link";
import Arrow from "../components/Arrow";
import contributions from "../content/open-source.json";
import PRTimeline from "./PRTimeline";

export const metadata = {
  title: "Open Source Contributions",
  description:
    "Merged open source pull requests by Bishal De to Grafana and ClickHouse projects, with a plain-English summary of what each one fixes.",
  alternates: { canonical: "/open-source" },
};

export default function OpenSourcePage() {
  const prs = contributions;
  const repos = [...new Set(prs.map((p) => p.repo))];

  return (
    <div className="mx-auto max-w-7xl px-6 sm:px-8">
      <section className="pt-36 pb-20 sm:pt-44 sm:pb-28">
        <Link href="/#open-source" className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white">
          <Arrow dir="up-left" className="h-3.5 w-3.5" /> Back home
        </Link>

        <div className="mt-10 grid gap-6 border-b border-white/10 pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">Open Source</p>
            <h1 className="heading flex items-start text-5xl text-balance sm:text-6xl lg:text-7xl">
              <span>Merged pull requests</span>
              <sup className="ml-2 mt-2 text-xl font-normal tracking-normal text-white/70 sm:text-2xl">({prs.length})</sup>
            </h1>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-muted-foreground lg:pb-2 lg:text-right">
            Fixes I&apos;ve landed across {repos.length} Grafana and ClickHouse repositories, explained without the jargon.
          </p>
        </div>

        <PRTimeline prs={prs} />

        <p className="mt-10 text-sm text-white/50">
          More in progress on{" "}
          <a href="https://github.com/bishalde" target="_blank" rel="noopener noreferrer" className="text-white underline-offset-4 hover:underline">
            GitHub
          </a>
          .
        </p>
      </section>
    </div>
  );
}
