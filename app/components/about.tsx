"use client";

import { useState } from "react";
import { ubuntu } from "@/app/fonts";
import { IoClose } from "react-icons/io5";

const About = ({ show, close }: { show: boolean; close: () => void }) => {
  const [closing, setClosing] = useState(false);

  if (!show) return null;

  const handleClose = () => {
    setClosing(true);
    window.setTimeout(() => {
      setClosing(false);
      close();
    }, 450);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-title"
      className={`${
        closing ? "animate-popclose" : "animate-pop"
      } fixed left-1/2 top-1/2 z-[9999] flex max-h-[85dvh] w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center overflow-y-auto rounded-[1.5rem] border border-[#807F7F] bg-white/10 p-8 backdrop-blur-2xl sm:p-10`}
    >
      <div id="about-title" className={`${ubuntu.className} mb-2 text-[2.2rem] text-[#FFAE0B] sm:text-[3rem]`}>
        About Me
      </div>
      <div className="mb-8 mt-4">
        <p className="leading-relaxed text-white">
          I&apos;m Tirthadeep Kapat, a Computer Science and Engineering student with a deep interest in
          space technology and software development. I work with website and app development, and I&apos;ve
          got hands-on experience in C, Python, TypeScript, Next.js and React Native. Outside of code, I
          love creating hyper-realistic sketches — it&apos;s my way of blending logic with imagination.
          I&apos;m someone who genuinely admires the universe and stays thankful for life, always curious
          about what&apos;s out there and what&apos;s next.
        </p>
      </div>
      <button onClick={handleClose} className="axnbutton" aria-label="Close about dialog">
        <IoClose size={20} />
      </button>
    </div>
  );
};

export default About;
