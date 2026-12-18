"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaArrowRightLong } from "react-icons/fa6";
import { casko, instrument, poiret } from "@/app/fonts";
import {
  isProjectCategory,
  projectCategoryLabels,
  projectTypeLabels,
  projectsForCategory,
} from "@/data/projects";
import type { Project, ProjectCategory } from "@/data/types";
import { usePager } from "@/hooks/usePager";
import SpotlightCard from "./SpotlightCard";
import ShinyText from "./ShinyText";
import TiltCard from "./TiltCard";
import { cn } from "@/lib/utils";

const filters: { label: string; value: ProjectCategory | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Computer", value: "computer" },
  { label: "Space", value: "space" },
];

function ProjectCard({ project, className = "" }: { project: Project; className?: string }) {
  return (
    <SpotlightCard className={cn("w-full rounded-[18px] background-blur[2px]", className)}>
      <TiltCard className="glass-lite flex w-full flex-col overflow-hidden rounded-[18px] md:flex-row">
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 md:aspect-auto md:h-auto md:min-h-[21rem] md:w-[45%] md:border-b-0 md:border-r">
          <Image
            src={project.cover}
            alt={`${project.name} cover`}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 420px"
            className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
          <span
            className={`${instrument.className} absolute left-4 top-4 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-white/85 backdrop-blur-sm`}
          >
            {projectTypeLabels[project.type]}
          </span>
          <span className={`${instrument.className} absolute right-4 top-4 text-[10px] text-white/55`}>
            {project.year}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-center p-5 sm:p-6 md:w-[55%] md:p-7">
          <div className="flex flex-wrap items-center gap-2">
            {project.categories.map((category) => (
              <span
                key={category}
                className={`${instrument.className} rounded-full border border-[#FFAE0B]/30 bg-[#FFAE0B]/10 px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-[#FFAE0B]`}
              >
                {projectCategoryLabels[category]}
              </span>
            ))}
          </div>

          <h2 className={`${casko.className} mt-3 text-[1.7rem] text-white sm:text-[2rem]`}>
            {project.name}
          </h2>
          <p className={`${poiret.className} mt-2 text-[13px] text-white/70 sm:text-[15px]`}>
            {project.tagline}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech.name}
                className={`${instrument.className} rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] text-white/72 transition-colors hover:border-[#FFAE0B]/40 hover:text-white`}
              >
                {tech.name}
              </span>
            ))}
            {project.technologies.length > 4 && (
              <span className={`${instrument.className} px-1 py-1 text-[10px] text-white/50`}>
                +{project.technologies.length - 4}
              </span>
            )}
          </div>

          <Link
            href={`/projects/${project.slug}`}
            className={`${instrument.className} group mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-white transition-colors hover:border-[#FFAE0B]/70 hover:text-[#FFAE0B]`}
          >
            View project
            <FaArrowRightLong
              size={11}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>
      </TiltCard>
    </SpotlightCard>
  );
}

export default function ProjectsList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const rawCategory = searchParams.get("category");
  const category = isProjectCategory(rawCategory) ? rawCategory : undefined;

  const [isDesktop, setIsDesktop] = useState(false);
  const filtered = useMemo(() => projectsForCategory(category), [category]);
  const { index, setIndex } = usePager(filtered.length, { enabled: isDesktop });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setIndex(0);
  }, [category, setIndex]);

  useEffect(() => {
    if (index > filtered.length - 1) setIndex(0);
  }, [filtered.length, index, setIndex]);

  const activeProject = filtered[Math.min(index, filtered.length - 1)];

  const chooseFilter = (value: ProjectCategory | "all") => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") params.delete("category");
    else params.set("category", value);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <main className="relative z-10 flex min-h-dvh w-full flex-col overflow-hidden text-white md:h-dvh">
      <header className="relative z-20 flex items-start justify-end px-5 pt-5 sm:px-8">
        <div className="text-right">
          <h1 className={`${casko.className} text-[1.4rem] text-white sm:text-[1.8rem]`}>Projects</h1>
          <p className={`${instrument.className} text-[10px] uppercase tracking-[0.25em] text-white/45`}>
            {String(index + 1).padStart(2, "0")} / {String(filtered.length).padStart(2, "0")}
          </p>
        </div>
      </header>

      <div className="relative z-20 mt-5 flex justify-center px-4">
        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1 backdrop-blur-md">
          {filters.map((filter) => {
            const active = filter.value === "all" ? !category : category === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => chooseFilter(filter.value)}
                aria-pressed={active}
                className={cn(
                  instrument.className,
                  "relative rounded-full px-3.5 py-1.5 text-[10px] uppercase tracking-[0.14em] transition-colors sm:px-4 sm:text-[11px]",
                  active ? "text-white" : "text-white/55 hover:text-white/85"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="project-filter-pill"
                    className="absolute inset-0 rounded-full border border-[#FFAE0B]/40 bg-[#FFAE0B]/15"
                    transition={
                      reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }
                    }
                  />
                )}
                <span className="relative z-10">{filter.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {category && (
        <p className={`${instrument.className} relative z-20 mt-3 text-center text-[10px] uppercase tracking-[0.22em] text-white/40`}>
          <ShinyText>{projectCategoryLabels[category]} projects</ShinyText>
        </p>
      )}

      <div className="relative z-20 hidden min-h-0 flex-1 items-center justify-center px-8 pb-28 pt-4 md:flex">
        <div className="w-full max-w-4xl">
          <AnimatePresence mode="wait">
            {activeProject && (
              <motion.div
                key={`${category ?? "all"}-${activeProject.slug}`}
                initial={{ opacity: 0, y: 26, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProjectCard project={activeProject} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="relative z-20 flex flex-col gap-6 px-4 pb-40 pt-8 md:hidden">
        {filtered.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>

      <div className="fixed bottom-[6.6rem] left-1/2 z-30 hidden -translate-x-1/2 items-center gap-3 md:flex">
        {filtered.map((project, dotIndex) => (
          <button
            key={project.slug}
            type="button"
            onClick={() => setIndex(dotIndex)}
            aria-label={`Go to ${project.name}`}
            aria-current={dotIndex === index ? "true" : undefined}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              dotIndex === index ? "w-6 bg-[#FFAE0B]/90" : "w-1.5 bg-white/30 hover:bg-white/60"
            )}
          />
        ))}
      </div>
    </main>
  );
}
