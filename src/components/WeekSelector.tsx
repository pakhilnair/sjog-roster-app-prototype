"use client";

interface WeekSelectorProps {
  selectedWeek: number;
  onWeekChange: (week: number) => void;
}

const weeks = [
  { number: 3, label: "Week 3", dateRange: "May 4 – 10" },
  { number: 4, label: "Week 4", dateRange: "May 11 – 17" },
  { number: 5, label: "Week 5", dateRange: "May 18 – 22" },
];

export function WeekSelector({ selectedWeek, onWeekChange }: WeekSelectorProps) {
  return (
    <div className="flex items-center gap-2.5 p-1 rounded-2xl bg-surface/50 border border-border/80">
      {weeks.map((week) => {
        const isActive = selectedWeek === week.number;
        return (
          <button
            key={week.number}
            onClick={() => onWeekChange(week.number)}
            className={`
              relative px-4 py-2.5 rounded-xl text-left transition-all duration-300 cursor-pointer
              ${
                isActive
                  ? "bg-gradient-to-tr from-primary/25 to-primary-hover/5 border border-primary/40 text-primary shadow-[0_0_15px_rgba(14,165,233,0.15)] scale-[1.02]"
                  : "bg-transparent border border-transparent text-foreground-muted hover:text-foreground hover:bg-surface-elevated/40"
              }
            `}
          >
            <span className="block text-xs font-bold uppercase tracking-wider font-display">{week.label}</span>
            <span className="block text-[10px] font-semibold opacity-80 mt-0.5 tabular-nums">{week.dateRange}</span>
          </button>
        );
      })}
    </div>
  );
}
