"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaArrowLeftLong, FaGithub, FaGlobe, FaXmark } from "react-icons/fa6";
import { casko, poiret, instrument, ubuntulight } from "@/app/fonts";
import { projectCategoryLabels, projectTypeLabels, projects } from "@/data/projects";
import type { Project, ProjectMedia } from "@/data/types";
import Reveal from "@/app/components/Reveal";
import SplitTitle from "@/app/components/SplitTitle";
import SpotlightCard from "@/app/components/SpotlightCard";

function SectionHeading({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline gap-3">
      <span className={`${instrument.className} text-[10px] uppercase tracking-[0.25em] text-[#FFAE0B]/80`}>
        {index}
      </span>
      <h2 className={`${casko.className} text-[1.1rem] text-white sm:text-[1.35rem]`}>{children}</h2>
    </div>
  );
}

export default function ProjectView({ project }: { project: Project }) {
  const [activeMedia, setActiveMedia] = useState<ProjectMedia | null>(null);
  const siblings = projects.filter((item) =>
    item.categories.some((category) => project.categories.includes(category))
  );
  const currentIndex = siblings.findIndex((item) => item.slug === project.slug);
  const previous = siblings[currentIndex - 1];
  const next = siblings[currentIndex + 1];

  return (
    <main className="relative z-10 min-h-dvh w-full overflow-x-hidden text-white">
      <div className="relative z-20 mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-4 pb-40 pt-5 sm:px-8">
        <div className="flex items-center justify-end">
          <Link
            href="/projects"
            className={`${instrument.className} inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-white/60 transition-colors hover:text-white`}
          >
            <FaArrowLeftLong size={11} /> Projects
          </Link>
        </div>

        <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-[18px] border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
          <Image src={project.cover} alt={`${project.name} cover`} fill unoptimized sizes="900px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        </div>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`${instrument.className} rounded-full border border-[#FFAE0B]/40 bg-[#FFAE0B]/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#FFAE0B]`}>
              {projectTypeLabels[project.type]}
            </span>
            {project.categories.map((category) => (
              <span
                key={category}
                className={`${instrument.className} rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/65`}
              >
                {projectCategoryLabels[category]}
              </span>
            ))}
            {project.guide && (
              <span className={`${instrument.className} text-[10px] text-white/50`}>Guide: {project.guide}</span>
            )}
            {project.year && (
              <span className={`${instrument.className} text-[10px] text-white/40`}>{project.year}</span>
            )}
          </div>
          <SplitTitle className={`${casko.className} mt-4 text-[2.2rem] leading-none text-white sm:text-[3.2rem]`}>
            {project.name}
          </SplitTitle>
          <p className={`${poiret.className} mt-3 text-[15px] text-white/70 sm:text-[18px]`}>
            {project.tagline}
          </p>
        </header>

        <div className="mt-8 space-y-10">
          <Reveal>
            <section>
              <SectionHeading index="01">Objective</SectionHeading>
              <p className={`${ubuntulight.className} max-w-3xl text-[14px] leading-relaxed text-white/70 sm:text-[15px]`}>
                {project.objective}
              </p>
            </section>
          </Reveal>

          <Reveal>
            <section>
              <SectionHeading index="02">How it works</SectionHeading>
              <ol className="space-y-3">
                {project.howItWorks.map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span className={`${instrument.className} mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/20 text-[10px] text-white/60`}>
                      {index + 1}
                    </span>
                    <p className={`${ubuntulight.className} text-[14px] leading-relaxed text-white/70`}>{step}</p>
                  </li>
                ))}
              </ol>
            </section>
          </Reveal>

          <Reveal>
            <section>
              <SectionHeading index="03">Technologies</SectionHeading>
              <div className="grid gap-3 sm:grid-cols-2">
                {project.technologies.map((tech) => (
                  <SpotlightCard key={tech.name} className="rounded-[14px]">
                    <div className="glass-lite hover-lift rounded-[14px] p-4">
                      <div className={`${instrument.className} text-[12px] text-white`}>{tech.name}</div>
                      <div className={`${ubuntulight.className} mt-1 text-[12px] text-white/60`}>{tech.usedFor}</div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </section>
          </Reveal>

          {project.hardware && project.hardware.length > 0 && (
            <Reveal>
              <section>
                <SectionHeading index="04">Hardware</SectionHeading>
                <div className="grid gap-3 sm:grid-cols-3">
                  {project.hardware.map((item) => (
                    <SpotlightCard key={item.name} className="rounded-[14px]">
                      <div className="glass-lite hover-lift rounded-[14px] p-4">
                        <div className={`${instrument.className} text-[12px] text-white`}>{item.name}</div>
                        <div className={`${ubuntulight.className} mt-1 text-[12px] text-white/60`}>{item.usedFor}</div>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
              </section>
            </Reveal>
          )}

          <Reveal>
            <section>
              <SectionHeading index={project.hardware?.length ? "05" : "04"}>Working proof</SectionHeading>
              <div className="flex flex-wrap gap-3">
                {project.proof.repo && (
                  <a
                    href={project.proof.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.name} GitHub repository`}
                    className={`${instrument.className} inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:border-white/60`}
                  >
                    <FaGithub size={13} /> GitHub
                  </a>
                )}
                {project.proof.live && (
                  <a
                    href={project.proof.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.name} live site`}
                    className={`${instrument.className} inline-flex items-center gap-2 rounded-full border border-[#FFAE0B]/50 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#FFAE0B] transition-colors hover:border-[#FFAE0B]`}
                  >
                    <FaGlobe size={13} /> Live
                  </a>
                )}
              </div>

              {project.proof.media.length > 0 && (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {project.proof.media.map((media) => (
                    <button
                      key={media.src}
                      type="button"
                      onClick={() => setActiveMedia(media)}
                      className="glass-lite group overflow-hidden rounded-[14px] text-left"
                    >
                      {media.type === "image" ? (
                        <Image
                          src={media.src}
                          alt={media.alt}
                          width={800}
                          height={450}
                          unoptimized
                          className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <video
                          src={media.src}
                          muted
                          playsInline
                          preload="none"
                          poster={media.src}
                          className="h-auto w-full"
                        />
                      )}
                      {media.caption && (
                        <span className={`${instrument.className} block px-4 py-3 text-[10px] text-white/50`}>
                          {media.caption}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </section>
          </Reveal>
        </div>

        <nav className="mt-14 flex items-center justify-between border-t border-white/10 pt-6">
          {previous ? (
            <Link
              href={`/projects/${previous.slug}`}
              className={`${instrument.className} text-[11px] uppercase tracking-[0.16em] text-white/55 transition-colors hover:text-white`}
            >
              ← {previous.name}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/projects/${next.slug}`}
              className={`${instrument.className} text-[11px] uppercase tracking-[0.16em] text-white/55 transition-colors hover:text-white`}
            >
              {next.name} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>

      {activeMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeMedia.alt}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setActiveMedia(null)}
        >
          <button
            type="button"
            aria-label="Close media"
            className="axnbutton absolute right-6 top-6"
            onClick={() => setActiveMedia(null)}
          >
            <FaXmark size={18} />
          </button>
          {activeMedia.type === "image" ? (
            <Image
              src={activeMedia.src}
              alt={activeMedia.alt}
              width={1600}
              height={900}
              unoptimized
              className="max-h-[85dvh] w-auto rounded-[12px] object-contain"
              onClick={(event) => event.stopPropagation()}
            />
          ) : (
            <video
              src={activeMedia.src}
              controls
              autoPlay
              preload="none"
              poster={activeMedia.src}
              className="max-h-[85dvh] w-auto rounded-[12px]"
              onClick={(event) => event.stopPropagation()}
            />
          )}
        </div>
      )}
    </main>
  );
}
