export type ProjectType = "personal" | "university-group" | "faculty-guided";
export type ProjectCategory = "computer" | "space";

export interface ProjectMedia {
  type: "image" | "video";
  src: string;
  alt: string;
  caption?: string;
}

export interface Technology {
  name: string;
  usedFor: string;
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  objective: string;
  type: ProjectType;
  categories: ProjectCategory[];
  guide?: string;
  teamSize?: number;
  howItWorks: string[];
  technologies: Technology[];
  hardware?: Technology[];
  proof: {
    repo?: string;
    live?: string;
    media: ProjectMedia[];
  };
  year?: number;
  cover: string;
}

export interface PublicationAuthor {
  name: string;
  linkedin?: string;
}

export interface Publication {
  slug: string;
  title: string;
  authors: PublicationAuthor[];
  abstract: string;
  publishedIn: string;
  achievements: string[];
  link?: string;
  year?: number;
}

export interface ContactItem {
  label: string;
  href: string;
  text: string;
  icon: "mail" | "linkedin" | "instagram" | "github";
  copy?: boolean;
}

export interface Painting {
  slug: string;
  title?: string;
  width: number;
  height: number;
  /** Tiny inline WebP preview shown while the full image loads. */
  blur: string;
}
