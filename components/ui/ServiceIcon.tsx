import { Blocks, CalendarCheck, ContactRound, FileStack, IdCard, LayoutDashboard, LayoutTemplate, RefreshCcw, SearchCheck, type LucideProps } from "lucide-react";

const icons = {
  "business-websites": LayoutTemplate,
  "website-redesign": RefreshCcw,
  "technical-seo": SearchCheck,
  "cms-solutions": FileStack,
  "crm-development": ContactRound,
  "admin-dashboard-development": LayoutDashboard,
  "portfolio-websites": IdCard,
  "booking-systems": CalendarCheck,
  "custom-solutions": Blocks,
} as const;

export default function ServiceIcon({ id, ...props }: { id: string } & LucideProps) {
  const Icon = icons[id as keyof typeof icons] ?? Blocks;
  return <Icon aria-hidden="true" strokeWidth={1.6} {...props} />;
}
