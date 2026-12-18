"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import { FiMail, FiCheck, FiCopy } from "react-icons/fi";
import { instrument, ubuntulight } from "@/app/fonts";
import { contacts } from "@/data/contact";
import type { ContactItem } from "@/data/types";
import SpotlightCard from "./SpotlightCard";

const icons = {
  mail: FiMail,
  linkedin: FaLinkedinIn,
  instagram: FaInstagram,
  github: FaGithub,
};

function ContactRow({ item, index, onCopied }: { item: ContactItem; index: number; onCopied: () => void }) {
  const [copied, setCopied] = useState(false);
  const Icon = icons[item.icon];
  const isExternal = item.href.startsWith("http");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.text);
      setCopied(true);
      onCopied();
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08 * index + 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <SpotlightCard className="rounded-[16px]">
        <div className="glass-lite hover-lift rounded-[16px] transition-colors hover:border-[#FFAE0B]/30">
          <div className="flex items-center gap-4 p-4 sm:p-5">
            <motion.div
              whileHover={{ rotate: 6, scale: 1.05 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
              className="glass-lite flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px]"
            >
              <Icon size={19} className="text-white/85" />
            </motion.div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className={`${instrument.className} text-[10px] uppercase tracking-[0.22em] text-white/45`}>
                  {item.label}
                </div>
                {item.copy && (
                  <button
                    type="button"
                    onClick={copy}
                    aria-label="Copy email address"
                    title="Copy email address"
                    className={`${instrument.className} inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/65 transition-colors hover:border-[#FFAE0B]/60 hover:text-[#FFAE0B]`}
                  >
                    {copied ? <FiCheck size={11} /> : <FiCopy size={11} />}
                  </button>
                )}
              </div>
              <a
                href={item.href}
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                aria-label={`${item.label}: ${item.text}`}
                className={`${ubuntulight.className} mt-0.5 block break-words text-[12.5px] leading-snug text-white/85 transition-colors hover:text-[#FFAE0B] sm:text-[14px]`}
              >
                {item.text}
              </a>
            </div>

            {!item.copy && (
              <span className={`${instrument.className} shrink-0 text-[10px] uppercase tracking-[0.14em] text-white/35`}>
                Open ↗
              </span>
            )}
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}

export default function ContactGrid() {
  const [toast, setToast] = useState(false);

  const showToast = () => {
    setToast(true);
    window.setTimeout(() => setToast(false), 1800);
  };

  return (
    <>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {contacts.map((item, index) => (
          <ContactRow key={item.label} item={item} index={index} onCopied={showToast} />
        ))}
        <p className={`${instrument.className} col-span-full text-center text-[10px] uppercase tracking-[0.2em] text-white/30`}>
          Always open to research, builds and collaborations
        </p>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className={`${instrument.className} fixed bottom-28 left-1/2 z-[950] -translate-x-1/2 rounded-full border border-[#FFAE0B]/40 bg-black/80 px-5 py-2 text-[10px] uppercase tracking-[0.2em] text-[#FFAE0B] backdrop-blur-md`}
          >
            Email copied
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
