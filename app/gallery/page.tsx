import type { Metadata } from "next";
import GalleryGrid from "@/app/components/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Sketch and painting gallery by Tirthadeep Kapat — hyperrealistic portraits, graphite studies and colour landscapes.",
};

export default function GalleryPage() {
  return <GalleryGrid />;
}
