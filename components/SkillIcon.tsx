"use client";
import {
  AppWindow,
  Cable,
  Component,
  ContactRound,
  Database,
  Files,
  LayoutDashboard,
  Network,
  PanelsTopLeft,
  PenTool,
  ShieldCheck,
  Webhook,
  Wrench,
} from "lucide-react";
const logos: Record<string, string> = {
  HTML5: "html5",
  CSS3: "css3",
  JavaScript: "javascript",
  "Next.js": "nextjs",
  React: "react",
  TypeScript: "typescript",
  "Node.js": "nodejs",
  "Express.js": "express",
  Python: "python",
  PHP: "php",
  Java: "java",
  WordPress: "wordpress",
  "Tailwind CSS": "tailwindcss",
  Vite: "vite",
  GSAP: "gsap",
  "Three.js": "threejs",
  "Motion (Framer Motion)": "framermotion",
  Zustand: "zustand",
  Linux: "linux",
  Docker: "docker",
  Proxmox: "proxmox",
  Nginx: "nginx",
  Debian: "debian",
  Ubuntu: "ubuntu",
  Tailscale: "tailscale",
  Bash: "bash",
  SQLite: "sqlite",
  PostgreSQL: "postgresql",
  MySQL: "mysql",
  Redis: "redis",
  Zod: "zod",
  Git: "git",
  GitHub: "github",
  Vercel: "vercel",
  Cloudflare: "cloudflare",
  Netlify: "netlify",
  Hostinger: "hostinger",
  "GitHub Pages": "github",
  "VS Code": "vscode",
  ChatGPT: "chatgpt",
  Codex: "codex",
  Claude: "claude",
  OpenCode: "opencode",
  Playwright: "playwright",
};
const concepts: Record<string, typeof Database> = {
  "REST API": Webhook,
  WebSockets: Cable,
  Authentication: ShieldCheck,
  "UI/UX Design": PenTool,
  "Responsive Design": PanelsTopLeft,
  "Design Systems": Component,
  "Admin Dashboards": LayoutDashboard,
  CRM: ContactRound,
  CMS: Files,
  "Internal Tools": Wrench,
  "Business Applications": AppWindow,
  Networking: Network,
};
/**
 * Static skill mark. Standalone icons toggle their tooltip through one delegated
 * listener (SkillIconController); marquee icons are managed by MarqueeMotion.
 */
export default function SkillIcon({
  name,
  decorative = false,
  tabIndex,
  managed = false,
}: {
  name: string;
  decorative?: boolean;
  tabIndex?: number;
  managed?: boolean;
}) {
  const logo = logos[name];
  const Generic = concepts[name] || Database;
  if (decorative)
    return (
      <span className="skill-icon" aria-hidden="true" data-tool={name}>
        {logo ? (
          <span
            className="skill-glyph"
            style={{ maskImage: `url(/icons/skills/${logo}.svg)` }}
          />
        ) : (
          <Generic size={24} />
        )}
        <span className="skill-tooltip" aria-hidden="true">
          {name}
        </span>
      </span>
    );
  return (
    <button
      tabIndex={tabIndex}
      type="button"
      className="skill-icon"
      aria-label={name}
      data-tool={managed ? name : undefined}
      data-skill-toggle={managed ? undefined : ""}
      aria-pressed={managed ? undefined : false}
    >
      {logo ? (
        <span
          className="skill-glyph"
          aria-hidden="true"
          style={{ maskImage: `url(/icons/skills/${logo}.svg)` }}
        />
      ) : (
        <Generic size={24} aria-hidden="true" />
      )}
      <span className="skill-tooltip" aria-hidden="true">
        {name}
      </span>
    </button>
  );
}
