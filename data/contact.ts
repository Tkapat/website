import type { ContactItem } from "./types";

const email = "tirthadeepkapat06@gmail.com";

export const contacts: ContactItem[] = [
  {
    label: "Email",
    href: `mailto:${email}`,
    text: email,
    icon: "mail",
    copy: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/tirthadeep-kapat-41a583324/",
    text: "in/tirthadeep-kapat",
    icon: "linkedin",
  },
  {
    label: "GitHub",
    href: "https://github.com/Tkapat",
    text: "github.com/Tkapat",
    icon: "github",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/tdkapat/",
    text: "@tdkapat",
    icon: "instagram",
  },
];
