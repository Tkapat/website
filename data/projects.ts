import type { Project, ProjectCategory } from "./types";

export const projects: Project[] = [
  {
    slug: "palmpc",
    name: "palmPC",
    tagline: "Your laptop's file system, controlled from your palm — no cloud.",
    objective:
      "Turn an Android phone and a Linux laptop on the same local network into one private file space. No account, no relay, no internet requirement — just pinned mTLS between two devices you own.",
    type: "personal",
    categories: ["computer"],
    teamSize: 1,
    year: 2026,
    cover: "/projects/palmpc/cover.svg",
    howItWorks: [
      "Run the Rust daemon on the laptop and pair the phone once with a QR/link and a matching 6-digit code.",
      "The phone discovers the laptop over the local network using mDNS and a UDP beacon, then verifies a pinned TLS certificate.",
      "Browse, search, copy, move, upload and download files over TLS 1.3 mutual auth; interrupted transfers resume exactly where they stopped.",
      "Share files, drag and drop between apps, or merge PDFs and images entirely on-device.",
    ],
    technologies: [
      { name: "React Native 0.88", usedFor: "Android app UI and navigation" },
      { name: "TypeScript", usedFor: "Type-safe app code and API client" },
      { name: "Kotlin", usedFor: "Native networking, storage, transfer and merge layer" },
      { name: "Rust (tokio, axum, rustls)", usedFor: "Laptop daemon and confined filesystem API" },
      { name: "TLS 1.3 mTLS + ECDSA P-256", usedFor: "Mutual authentication and certificate pinning" },
      { name: "Room + foreground service", usedFor: "Persistent, resumable transfer queue" },
      { name: "PDFBox-Android", usedFor: "On-device PDF page import and assembly" },
    ],
    hardware: [
      { name: "Android phone", usedFor: "Client, storage and primary UI" },
      { name: "Linux laptop", usedFor: "Daemon host and shared folder roots" },
    ],
    proof: {
      repo: "https://github.com/Tkapat/palmPC",
      media: [],
    },
  },
  {
    slug: "radscope",
    name: "Radscope",
    tagline: "A browser-based control deck for a radio telescope.",
    objective:
      "Control a dual-axis telescope mount, track celestial objects and capture telemetry from a desktop app that talks directly to an ESP32 controller over the local network.",
    type: "personal",
    categories: ["computer", "space"],
    teamSize: 1,
    year: 2026,
    cover: "/projects/radscope/cover.svg",
    howItWorks: [
      "Provision the ESP32 over Bluetooth Low Energy with your Wi-Fi network, then connect to its WebSocket server.",
      "Pick a target — Sun, Moon, planets, a satellite constellation or custom RA/Dec coordinates.",
      "The app computes true-sky azimuth and elevation, transforms them into the mount's Polaris-aligned motor frame and sends tracking commands.",
      "The ESP32 clamps to configured limits, drives the steppers through DM542 drivers and streams status telemetry back to the 3D sky map.",
      "Telemetry and error deltas can be logged and exported as CSV for later analysis.",
    ],
    technologies: [
      { name: "React + TypeScript + Vite", usedFor: "Desktop UI and astronomy math" },
      { name: "Tauri v2", usedFor: "Lightweight native desktop shell" },
      { name: "Three.js", usedFor: "Interactive 3D sky dome and target trail" },
      { name: "astronomy-engine", usedFor: "Solar-system and custom RA/Dec positions" },
      { name: "satellite.js", usedFor: "TLE propagation and satellite look angles" },
      { name: "Web Bluetooth + WebSocket", usedFor: "BLE Wi-Fi provisioning and JSON control/telemetry" },
      { name: "ESP32 firmware (Arduino/C++)", usedFor: "Motor stepping, limits, homing, park and persistence" },
    ],
    hardware: [
      { name: "ESP32-WROVER", usedFor: "Motor control, Wi-Fi, BLE and WebSocket server" },
      { name: "DM542 drivers + NEMA 21 motors", usedFor: "Azimuth and elevation movement" },
      { name: "Dual-axis mount + radio dish", usedFor: "Mechanical telescope assembly" },
    ],
    proof: {
      repo: "https://github.com/Tkapat/radscope",
      media: [],
    },
  },
];

export const getProject = (slug: string) => projects.find((project) => project.slug === slug);

export const projectTypeLabels: Record<Project["type"], string> = {
  personal: "Personal project",
  "university-group": "University group project",
  "faculty-guided": "Project under faculty guidance",
};

export const projectCategoryLabels: Record<ProjectCategory, string> = {
  computer: "Computer Science",
  space: "Space Science",
};

export const isProjectCategory = (value: string | null): value is ProjectCategory =>
  value === "computer" || value === "space";

export const projectsForCategory = (category?: ProjectCategory) =>
  category ? projects.filter((project) => project.categories.includes(category)) : projects;
