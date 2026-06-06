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
            tabular-nums font-medium text-foreground-muted
            ${variant === "compact" ? "text-[10px]" : "text-xs"}
          `}
        >
          {time}
        </span>
      )}
      {pagerCode && (
        <span
          className={`
            inline-flex items-center rounded-md font-semibold tracking-wide uppercase
            bg-special-bg text-special border border-special-border
            ${variant === "compact" ? "text-[9px] px-1.5 py-0" : "text-[10px] px-2 py-0.5"}
          `}
        >
          {pagerCode}
        </span>
      )}
      {status === "tbc" && (
        <span
          className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-md font-semibold
                     bg-tbc-bg text-tbc border border-tbc-border tracking-wide uppercase"
        >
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
      className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded-md font-semibold
                  tracking-wider uppercase border ${config.className}`}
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
    added: { label: "Added", className: "bg-success-bg text-success border-success/30" },
    split: { label: "Split", className: "bg-special-bg text-special border-special-border" },
  };

  const c = config[type];
  return (
    <span
      className={`inline-flex items-center text-[9px] px-1.5 py-0 rounded font-semibold
                  tracking-wider uppercase border ${c.className}`}
    >
      {c.label}
    </span>
  );
}
