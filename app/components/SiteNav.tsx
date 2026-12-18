"use client";

import Sidebar from "./sidebar";

/** Floating glass nav, shared by every route. */
export default function SiteNav() {
  return (
    <div className="fixed bottom-6 left-1/2 z-[900] flex -translate-x-1/2 items-center pb-[env(safe-area-inset-bottom)] lg:bottom-10">
      <Sidebar />
    </div>
  );
}
