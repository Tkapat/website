import type { Metadata } from "next";
import { casko, instrument, poiret } from "@/app/fonts";
import ContactGrid from "@/app/components/ContactGrid";
import ShinyText from "@/app/components/ShinyText";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Tirthadeep Kapat — email, LinkedIn, GitHub and Instagram.",
};

export default function ContactPage() {
  return (
    <main className="relative z-10 min-h-dvh w-full overflow-x-hidden text-white">
      <div className="relative z-20 mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pb-40 pt-5 sm:px-8">
        <div className="flex items-center justify-end">
          <span className={`${instrument.className} text-[10px] uppercase tracking-[0.25em] text-white/40`}>
            <ShinyText>Say hello</ShinyText>
          </span>
        </div>

        <header className="mt-12">
          <h1 className={`${casko.className} text-[2rem] text-white sm:text-[2.8rem]`}>Tirthadeep Kapat</h1>
          <p className={`${poiret.className} mt-3 max-w-xl text-[15px] text-white/65 sm:text-[17px]`}>
            Four quiet ways to reach me. No forms, no backend — just a message away.
          </p>
        </header>

        <ContactGrid />
      </div>
    </main>
  );
}
