"use client";
import { motion } from "framer-motion";
import Section from "../components/Section";
import { profile } from "../data";

const ease = [0.16, 1, 0.3, 1];

// Best rank first ("1st" before "2nd"), then newest first ("Nov 2024" before "Feb 2024").
const rankOf = (a) => parseInt(a.rank, 10) || Infinity;
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const dateOf = (a) => {
  const [mon, year] = a.period.toLowerCase().split(" ");
  return Number(year) * 12 + MONTHS.indexOf(mon.slice(0, 3));
};
const byDate = (a, b) => dateOf(b) - dateOf(a);
// Hackathon wins fill the main grid; recognitions (a badge, no rank) share one box below it.
const recognitions = profile.achievements.filter((a) => a.badge).sort(byDate);
const awards = profile.achievements.filter((a) => !a.badge).sort((a, b) => rankOf(a) - rankOf(b) || byDate(a, b));

function Title({ a }) {
  return (
    <h3 className="text-xl font-medium tracking-[-0.03em] text-white">
      {a.link ? (
        <a
          href={a.link}
          target="_blank"
          rel="noopener noreferrer"
          className="underline-offset-4 decoration-orange-400/60 transition-colors hover:text-orange-400 hover:underline"
        >
          {a.title}
          <span className="ml-1.5 text-sm text-orange-400">↗</span>
        </a>
      ) : (
        a.title
      )}
    </h3>
  );
}

const cardBase =
  "group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#141414] p-6 transition-colors hover:border-white/20";
const glow =
  "pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-orange-500/25 blur-3xl transition-opacity duration-500 group-hover:opacity-100 opacity-60";
const bigGradient =
  "bg-gradient-to-br from-amber-300 via-orange-500 to-red-600 bg-clip-text text-transparent";

export default function Achievements() {
  return (
    <Section
      id="achievements"
      eyebrow="Achievements"
      title="Awards"
      count={profile.achievements.length}
      subtitle="Hackathon wins and team recognition, where the idea, the build and the demo all came together."
    >
      <div className={`grid gap-4 sm:grid-cols-2 ${awards.length === 4 ? "lg:grid-cols-2" : "lg:grid-cols-3"}`}>
        {awards.map((a, i) => {
          const isFirst = a.rank === "1st";
          return (
            <motion.article
              key={a.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: i * 0.1, ease }}
              className={`${cardBase} flex flex-col sm:odd:last:col-span-2 lg:odd:last:col-span-1`}
            >
              {isFirst && <div className={glow} />}

              <div className="relative flex items-start justify-between">
                <span
                  className={`-ml-0.5 py-0.5 pl-0.5 pr-3 text-5xl font-bold italic leading-none tracking-[-0.07em] ${
                    isFirst ? bigGradient : "text-white/85"
                  }`}
                >
                  {a.rank}
                </span>
                <span className="shrink-0 pt-1 text-right text-xs uppercase tracking-wider text-white/40">{a.period}</span>
              </div>

              <div className="relative mt-auto pt-6">
                <Title a={a} />
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.details}</p>
              </div>
            </motion.article>
          );
        })}
      </div>

      {recognitions.length > 0 && (
        <motion.article
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease }}
          className={`${cardBase} mt-4 grid gap-8 sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-white/10`}
        >
          <div className={glow} />
          {recognitions.map((a, i) => (
            <div
              key={a.title}
              className={`relative flex flex-col sm:px-8 ${i === 0 ? "sm:pl-0" : ""} ${i === recognitions.length - 1 ? "sm:pr-0" : ""}`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`-ml-0.5 py-0.5 pl-0.5 pr-3 text-5xl font-bold italic leading-none tracking-[-0.07em] ${bigGradient}`}
                >
                  {a.badge}
                </span>
                <span className="shrink-0 pt-1 text-right text-xs uppercase tracking-wider text-white/40">{a.period}</span>
              </div>
              <div className="mt-auto pt-6">
                <Title a={a} />
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.details}</p>
              </div>
            </div>
          ))}
        </motion.article>
      )}
    </Section>
  );
}
