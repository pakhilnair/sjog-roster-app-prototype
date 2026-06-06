"use client";

interface WeekSelectorProps {
  selectedWeek: number;
  onWeekChange: (week: number) => void;
}

const weeks = [
  { number: 3, label: "Week 3", dateRange: "May 4 – 10", days: 7 },
  { number: 4, label: "Week 4", dateRange: "May 11 – 17", days: 7 },
  { number: 5, label: "Week 5", dateRange: "May 18 – 22", days: 5 },
];

export function WeekSelector({ selectedWeek, onWeekChange }: WeekSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      {weeks.map((week) => (
        <button
          key={week.number}
          onClick={() => onWeekChange(week.number)}
          className={`
            relative px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 
            border cursor-pointer
            ${
              selectedWeek === week.number
                ? "bg-primary/15 border-primary/40 text-primary shadow-lg shadow-primary/10 scale-[1.02]"
                : "bg-surface border-border text-foreground-muted hover:bg-surface-elevated hover:border-border hover:text-foreground"
            }
          `}
        >
          <span className="block font-semibold">{week.label}</span>
          <span className="block text-xs mt-0.5 opacity-75">{week.dateRange}</span>
        </button>
      ))}
    </div>
  );
}
