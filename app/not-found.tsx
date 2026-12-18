import Link from "next/link";
import { casko, instrument, poiret } from "@/app/fonts";
import ShinyText from "./components/ShinyText";

export default function NotFound() {
  return (
    <main className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-6 text-white">
      <div className="relative z-10 text-center">
        <p className={`${instrument.className} text-[10px] uppercase tracking-[0.3em] text-[#FFAE0B]/85`}>
          <ShinyText>Lost in space</ShinyText>
        </p>
        <h1 className={`${casko.className} mt-4 text-[4rem] leading-none text-white sm:text-[7rem]`}>404</h1>
        <p className={`${poiret.className} mt-4 text-[16px] text-white/65`}>
          This orbit does not exist.
        </p>
        <Link
          href="/"
          className={`${instrument.className} mt-8 inline-flex items-center rounded-full border border-white/25 px-5 py-2 text-[11px] uppercase tracking-[0.18em] text-white transition-colors hover:border-[#FFAE0B]/70 hover:text-[#FFAE0B]`}
        >
          Return home
        </Link>
      </div>
    </main>
  );
}
