import { ShiftCategory, AssignmentStatus } from "@/data/rosterData";

interface ShiftBadgeProps {
  time?: string;
  pagerCode?: string;
  status?: AssignmentStatus;
  variant?: "default" | "compact";
}

export function ShiftBadge({ time, pagerCode, status, variant = "default" }: ShiftBadgeProps) {
  if (!time && !pagerCode && !status) return null;

  return (
    <div className={`flex items-center gap-1.5 ${variant === "compact" ? "gap-1" : ""}`}>
      {time && (
        <span
          className={`
            tabular-nums font-bold text-foreground-muted font-display
            ${variant === "compact" ? "text-[10px]" : "text-xs"}
          `}
        >
          {time}
        </span>
      )}
      {pagerCode && (
        <span
          className={`
            inline-flex items-center gap-1 rounded-md font-bold tracking-wider uppercase font-display
            bg-special-bg text-special border border-special-border
            ${variant === "compact" ? "text-[8px] px-1.5 py-0.5" : "text-[9px] px-2 py-1"}
          `}
        >
          <span className="w-1 h-1 rounded-full bg-special shadow-[0_0_4px_currentColor] animate-pulse" />
          {pagerCode}
        </span>
      )}
      {status === "tbc" && (
        <span
          className="inline-flex items-center gap-1 text-[9px] px-2 py-1 rounded-md font-bold
                     bg-tbc-bg text-tbc border border-tbc-border tracking-wider uppercase font-display"
        >
          <span className="w-1 h-1 rounded-full bg-tbc shadow-[0_0_4px_currentColor]" />
          TBC
        </span>
      )}
    </div>
  );
}

interface CategoryBadgeProps {
  category: ShiftCategory;
}

const categoryConfig: Record<
  ShiftCategory,
  { label: string; className: string }
> = {
  medicine: {
    label: "Medicine",
    className: "bg-medicine-bg text-medicine border-medicine-border",
  },
  surgery: {
    label: "Surgery",
    className: "bg-surgery-bg text-surgery border-surgery-border",
  },
  haematology: {
    label: "Haematology",
    className: "bg-haematology-bg text-haematology border-haematology-border",
  },
  respiratory: {
    label: "Respiratory",
    className: "bg-respiratory-bg text-respiratory border-respiratory-border",
  },
  palliative: {
    label: "Palliative",
    className: "bg-palliative-bg text-palliative border-palliative-border",
  },
};

export function CategoryBadge({ category }: CategoryBadgeProps) {
  const config = categoryConfig[category];
  return (
    <span
      className={`inline-flex items-center text-[9px] px-2 py-0.5 rounded-md font-extrabold
                  tracking-wider uppercase border font-display ${config.className}`}
    >
      {config.label}
    </span>
  );
}

interface ChangeBadgeProps {
  type: "changed" | "added" | "split";
}

export function ChangeBadge({ type }: ChangeBadgeProps) {
  const config = {
    changed: { label: "Updated", className: "bg-changed-bg text-changed border-changed-border" },
    added: { label: "Added", className: "bg-success-bg text-success border-success/20" },
    split: { label: "Split", className: "bg-special-bg text-special border-special-border" },
  };

  const c = config[type];
  return (
    <span
      className={`inline-flex items-center text-[8px] px-1.5 py-0.5 rounded font-extrabold
                  tracking-widest uppercase border font-display ${c.className}`}
    >
      {c.label}
    </span>
  );
}
