import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectsList from "@/app/components/ProjectsList";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected work by Tirthadeep Kapat — private local-first file sharing with palmPC, radio telescope control with Radscope, in computer science and space technology.",
};

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <main className="relative z-10 flex min-h-dvh items-center justify-center text-white/50">
          Loading projects…
        </main>
      }
    >
      <ProjectsList />
    </Suspense>
  );
}
