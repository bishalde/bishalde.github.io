"use client";
import { motion } from "framer-motion";
import { iconMap } from "../components/TechIcon";
import { profile } from "../data";

const ease = [0.16, 1, 0.3, 1];

// Brand colors that disappear on a near-black tile get a readable stand-in.
const displayColor = { Django: "#44B78B" };

const categories = Object.entries(profile.skills).map(([name, items]) => ({ name, items }));
const allTech = categories.flatMap(({ name, items }) => items.map((tech) => ({ tech, category: name })));

function brand(tech) {
  const entry = iconMap[tech];
  return { Icon: entry?.icon, color: displayColor[tech] || entry?.color || "#fb923c" };
}

function Chip({ tech }) {
  const { Icon, color } = brand(tech);
  return (
    <li
      style={{ "--c": color }}
      className="group flex items-center gap-2 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2.5 pr-3.5 text-sm text-white/75 transition-colors hover:border-[var(--c)] hover:text-white"
    >
      {Icon && (
        <Icon size={15} className="text-[var(--c)] opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
      )}
      {tech}
    </li>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="scroll-mt-24 py-20 sm:py-28">
      {/* Header */}
      <div className="grid gap-6 border-b border-white/10 pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">Technical Expertise</p>
          <h2 className="heading flex items-start text-5xl sm:text-6xl lg:text-7xl">
            Technologies
            <sup className="ml-2 mt-2 text-xl font-normal tracking-normal text-white/70 sm:text-2xl">({allTech.length})</sup>
          </h2>
        </div>
        <p className="max-w-sm text-base leading-relaxed text-muted-foreground lg:pb-2 lg:text-right">
          The toolkit I reach for to design, ship and run production software — from the first
          component to the last dashboard.
        </p>
      </div>

      {/* One row per category */}
      <ul>
        {categories.map(({ name, items }, i) => (
          <motion.li
            key={name}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: i * 0.05, ease }}
            className="grid gap-4 border-b border-white/10 py-6 lg:grid-cols-[16rem_1fr] lg:items-center lg:gap-10"
          >
            <div className="flex items-baseline gap-3">
              <span className="text-xs tabular-nums text-white/35">({String(i + 1).padStart(2, "0")})</span>
              <h3 className="text-xl font-medium tracking-[-0.02em] text-white">
                {name}
                <sup className="ml-1.5 text-xs font-normal tabular-nums tracking-normal text-orange-400">{items.length}</sup>
              </h3>
            </div>
            <ul className="flex flex-wrap gap-2">
              {items.map((tech) => (
                <Chip key={tech} tech={tech} />
              ))}
            </ul>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
