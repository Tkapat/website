import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeftLong, FaLinkedinIn } from "react-icons/fa6";
import { casko, instrument, poiret, ubuntulight } from "@/app/fonts";
import { getPublication, publications } from "@/data/publications";
import Reveal from "@/app/components/Reveal";
import SplitTitle from "@/app/components/SplitTitle";
import ShinyText from "@/app/components/ShinyText";

export function generateStaticParams() {
  return publications.map((publication) => ({ slug: publication.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const publication = getPublication(slug);
  if (!publication) return {};
  return {
    title: publication.title,
    description: publication.abstract.slice(0, 180),
  };
}

function Section({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section>
        <div className="mb-3 flex items-baseline gap-3">
          <span className={`${instrument.className} text-[10px] uppercase tracking-[0.25em] text-[#FFAE0B]/80`}>
            {index}
          </span>
          <h2 className={`${casko.className} text-[1.05rem] text-white sm:text-[1.3rem]`}>{title}</h2>
        </div>
        {children}
      </section>
    </Reveal>
  );
}

export default async function PublicationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const publication = getPublication(slug);
  if (!publication) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: publication.title,
    abstract: publication.abstract,
    author: publication.authors.map((author) => ({ "@type": "Person", name: author.name })),
    isPartOf: publication.publishedIn,
    datePublished: publication.year ? String(publication.year) : undefined,
    url: `https://tkapat.xyz/publications/${publication.slug}`,
  };

  return (
    <main className="relative z-10 min-h-dvh w-full overflow-x-hidden text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="relative z-20 mx-auto flex min-h-dvh w-full max-w-4xl flex-col px-4 pb-40 pt-5 sm:px-8">
        <div className="flex items-center justify-end">
          <Link
            href="/publications"
            className={`${instrument.className} inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-white/60 transition-colors hover:text-white`}
          >
            <FaArrowLeftLong size={11} /> Publications
          </Link>
        </div>

        <header className="mt-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`${instrument.className} rounded-full border border-[#FFAE0B]/40 bg-[#FFAE0B]/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-[#FFAE0B]`}>
              <ShinyText>
                {publication.year ? `Book chapter · ${publication.year}` : "Book chapter"}
              </ShinyText>
            </span>
          </div>
          <SplitTitle className={`${casko.className} mt-5 text-[1.7rem] leading-tight text-white sm:text-[2.4rem]`}>
            {publication.title}
          </SplitTitle>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
            {publication.authors.map((author) =>
              author.linkedin ? (
                <a
                  key={author.name}
                  href={author.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${author.name} on LinkedIn`}
                  className={`${ubuntulight.className} inline-flex items-center gap-1 text-[12px] text-white/75 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#FFAE0B] hover:decoration-[#FFAE0B]`}
                >
                  {author.name}
                  <FaLinkedinIn size={10} />
                </a>
              ) : (
                <span key={author.name} className={`${ubuntulight.className} text-[12px] text-white/55`}>
                  {author.name}
                </span>
              )
            )}
          </div>
        </header>

        <div className="mt-10 space-y-9">
          <Section index="01" title="Abstract">
            <p className={`${ubuntulight.className} text-[14px] leading-relaxed text-white/70`}>
              {publication.abstract}
            </p>
          </Section>

          <Section index="02" title="Published in">
            <p className={`${poiret.className} text-[14px] leading-relaxed text-white/65`}>
              {publication.publishedIn}
            </p>
          </Section>

          <Section index="03" title="Achievements">
            <ul className="space-y-3">
              {publication.achievements.map((achievement) => (
                <li key={achievement} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFAE0B]/80" />
                  <span className={`${ubuntulight.className} text-[13px] leading-relaxed text-white/70`}>
                    {achievement}
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          {publication.link && (
            <Section index="04" title="Read the paper">
              <a
                href={publication.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`${instrument.className} inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:border-[#FFAE0B]/70 hover:text-[#FFAE0B]`}
              >
                Open paper
              </a>
            </Section>
          )}
        </div>
      </div>
    </main>
  );
}
