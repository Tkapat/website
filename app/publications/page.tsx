import type { Metadata } from "next";
import Link from "next/link";
import { FaArrowRightLong } from "react-icons/fa6";
import { casko, instrument, poiret, ubuntulight } from "@/app/fonts";
import { publications } from "@/data/publications";
import Reveal from "@/app/components/Reveal";
import ShinyText from "@/app/components/ShinyText";
import SpotlightCard from "@/app/components/SpotlightCard";

export const metadata: Metadata = {
  title: "Publications",
  description:
    "Research and publications by Tirthadeep Kapat, including Physics Behind Flight Beyond Earth and DeepSafe-Triage: multi-task deep learning for clinical triage and response safety.",
};

export default function PublicationsPage() {
  return (
    <main className="relative z-10 min-h-dvh w-full overflow-x-hidden text-white">
      <div className="relative z-20 mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-4 pb-40 pt-5 sm:px-8">
        <div className="flex items-center justify-end">
          <span className={`${instrument.className} text-[10px] uppercase tracking-[0.25em] text-white/40`}>
            <ShinyText>Research</ShinyText>
          </span>
        </div>

        <header className="mt-12">
          <h1 className={`${casko.className} text-[2rem] text-white sm:text-[2.8rem]`}>Publications</h1>
          <p className={`${poiret.className} mt-3 max-w-2xl text-[15px] text-white/65 sm:text-[17px]`}>
            Research spanning clinical AI safety, spaceflight physics and interplanetary exploration.
          </p>
        </header>

        <div className="mt-10 space-y-5">
          {publications.map((publication) => (
            <Reveal key={publication.slug}>
              <SpotlightCard className="rounded-[16px]">
                <Link
                  href={`/publications/${publication.slug}`}
                  className="glass-lite hover-lift group block rounded-[16px] p-5 transition-colors hover:border-[#FFAE0B]/35 sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    {publication.year && (
                      <span className={`${instrument.className} rounded-full border border-[#FFAE0B]/40 bg-[#FFAE0B]/10 px-3 py-1 text-[9px] uppercase tracking-[0.18em] text-[#FFAE0B]`}>
                        {publication.year}
                      </span>
                    )}
                    <span className={`${instrument.className} text-[10px] uppercase tracking-[0.16em] text-white/45`}>
                      Book chapter
                    </span>
                  </div>

                  <h2 className={`${casko.className} mt-4 text-[1.05rem] leading-snug text-white sm:text-[1.3rem]`}>
                    {publication.title}
                  </h2>

                  <p className={`${ubuntulight.className} mt-3 text-[12px] text-white/60`}>
                    {publication.authors.slice(0, 2).map((author) => author.name).join(", ")}
                    {publication.authors.length > 2 ? ` +${publication.authors.length - 2} more` : ""}
                  </p>

                  <span className={`${instrument.className} mt-4 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-white/60 transition-colors group-hover:text-[#FFAE0B]`}>
                    Read
                    <FaArrowRightLong
                      size={10}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  );
}
