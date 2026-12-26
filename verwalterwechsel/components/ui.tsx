import type { ReactNode } from "react";

export const FORM_ANCHOR = "anfrage";
export const FORM_CARD_ID = "fragebogen";

export const buttonPrimary =
  "inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-brand-dark px-7 text-lg font-bold text-white transition hover:bg-brand-deep active:scale-[0.98] disabled:cursor-wait disabled:opacity-70";

export function CtaLink({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <a href={`#${FORM_ANCHOR}`} className={`${buttonPrimary} group ${className}`}>
      {children}
      <ArrowIcon className="size-5 transition-transform group-hover:translate-x-1" />
    </a>
  );
}

export function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold text-brand-dark">{eyebrow}</p>
      <h2 className="mt-2 text-3xl leading-tight font-bold sm:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-lg text-mute">{children}</p>}
    </div>
  );
}

type IconProps = { className?: string };

function Icon({ className = "size-7", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  );
}

export const ArrowIcon = (p: IconProps) => <Icon {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>;
export const CheckIcon = (p: IconProps) => <Icon {...p}><path strokeWidth="3" d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
export const PhoneIcon = (p: IconProps) => (
  <Icon {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></Icon>
);
export const BuildingIcon = (p: IconProps) => (
  <Icon {...p}><path d="M4 21V7l8-4 8 4v14M9 21v-5h6v5M8 10h2M14 10h2" /></Icon>
);
export const KeyIcon = (p: IconProps) => (
  <Icon {...p}><circle cx="8" cy="12" r="4" /><path d="M12 12h9M18 12v3M21 12v2" /></Icon>
);
export const HouseIcon = (p: IconProps) => (
  <Icon {...p}><path d="M3 21h18M5 21V9l7-5 7 5v12M10 21v-6h4v6" /></Icon>
);
export const ScaleIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z" /></Icon>
);
export const ToolIcon = (p: IconProps) => (
  <Icon {...p}><path d="M14.5 6.5a4 4 0 0 1 5-1l-2.5 2.5 1 2 2 1 1.5-1.500a4 4 0 0 1-5.500 4.500L9 21a2.100 2.100 0 0 1-3-3l7-7a4 4 0 0 1 1.500-4.500" /></Icon>
);
export const PinIcon = (p: IconProps) => (
  <Icon {...p}><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21" /><circle cx="12" cy="9.500" r="2.500" /></Icon>
);
export const LockIcon = (p: IconProps) => (
  <Icon {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Icon>
);
