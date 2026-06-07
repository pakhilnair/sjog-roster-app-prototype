"use client";

import { DayRoster } from "@/data/rosterData";
import {
  getDayShort,
  getDayNumber,
  isWeekend,
} from "@/lib/rosterUtils";
import Link from "next/link";

interface AfterhoursGridProps {
  weekData: DayRoster[];
  dates: string[];
}

interface AfterhoursRow {
  label: string;
  shiftTime: string;
  icon: string;
  getDoctor: (day: DayRoster) => { doctor: string; status: string } | null;
}

export function AfterhoursGrid({ weekData, dates }: AfterhoursGridProps) {
  const sections: { title: string; rows: AfterhoursRow[] }[] = [
    {
      title: "Special Assignments",
      rows: [
        {
          label: "Rapid Response",
          shiftTime: "08:00–15:30",
          icon: "🚨",
          getDoctor: (day) =>
            day.master.rapidResponse
              ? {
                  doctor: day.master.rapidResponse.doctor,
                  status: day.master.rapidResponse.status,
                }
              : null,
        },
      ],
    },
    {
      title: "Ward Cover & Nights",
      rows: [
        {
          label: "Ward Cover (Slot 1)",
          shiftTime: "15:30–23:00",
          icon: "🌆",
          getDoctor: (day) => {
            const wc = day.master.wardCover[0];
            return wc ? { doctor: wc.doctor, status: wc.status } : null;
          },
        },
        {
          label: "Ward Cover (Slot 2)",
          shiftTime: "15:30–23:00",
          icon: "🌆",
          getDoctor: (day) => {
            const wc = day.master.wardCover[1];
            return wc ? { doctor: wc.doctor, status: wc.status } : null;
          },
        },
        {
          label: "Weekend Cover (Early)",
          shiftTime: "08:00–20:30",
          icon: "☀️",
          getDoctor: (day) => {
            const wc = day.master.wardCover.find(
              (w) => w.role.includes("Weekend") && w.shiftTime.includes("08:00")
            );
            return wc ? { doctor: wc.doctor, status: wc.status } : null;
          },
        },
        {
          label: "Weekend Cover (Late)",
          shiftTime: "09:00–21:30",
          icon: "☀️",
          getDoctor: (day) => {
            const wc = day.master.wardCover.find(
              (w) => w.role.includes("Weekend") && w.shiftTime.includes("09:00")
            );
            return wc ? { doctor: wc.doctor, status: wc.status } : null;
          },
        },
        {
          label: "Night Shift",
          shiftTime: "21:00–08:30",
          icon: "🌙",
          getDoctor: (day) => {
            const ns = day.master.nightShift[0];
            return ns ? { doctor: ns.doctor, status: ns.status } : null;
          },
        },
        {
          label: "ICU Registrar (SafeNet)",
          shiftTime: "22:00–07:00",
          icon: "🏥",
          getDoctor: (day) =>
            day.master.icuRegistrar
              ? {
                  doctor: day.master.icuRegistrar.doctor,
                  status: day.master.icuRegistrar.status,
                }
              : null,
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 animate-slide-up">
      {sections.map((section) => (
        <div
          key={section.title}
          className="rounded-2xl border border-border/80 bg-surface/40 shadow-xl backdrop-blur-xl overflow-hidden"
        >
          <div className="px-6 py-3 bg-surface-elevated/40 border-b border-border/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground-muted font-display">
              {section.title}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[750px] md:min-w-[850px]">
              <thead>
                <tr>
                  <th className="relative sticky left-0 z-20 bg-surface px-2.5 md:px-6 py-3 md:py-3.5 text-left text-xs md:text-sm font-extrabold text-foreground-muted uppercase tracking-wider border-b border-r border-border w-[90px] md:w-[220px] font-display after:absolute after:top-0 after:right-[-8px] after:bottom-0 after:w-2 after:bg-gradient-to-r after:from-black/[0.03] dark:after:from-black/15 after:to-transparent after:pointer-events-none">
                    Role
                  </th>
                  <th className="px-1.5 md:px-3 py-3 md:py-3.5 text-center text-sm md:text-sm font-extrabold text-foreground-muted uppercase tracking-wider border-b border-border-subtle w-[60px] md:w-[90px] font-display">
                    Hours
                  </th>
                  {dates.map((date) => (
                    <th
                      key={date}
                      className={`px-2 md:px-4 py-3 md:py-3.5 text-center border-b border-border-subtle min-w-[95px] md:min-w-[140px] font-display text-[11px] md:text-xs font-bold text-foreground-muted/80
                        ${isWeekend(date) ? "bg-surface-elevated/20" : ""}`}
                    >
                      <Link
                        href={`/day/${date}`}
                        className="hover:text-primary transition-colors cursor-pointer"
                      >
                        {getDayShort(date)} {getDayNumber(date)}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row) => {
                  // Check if this row has any data for the week
                  const hasData = dates.some((date) => {
                    const dayData = weekData.find((d) => d.date === date);
                    return dayData && row.getDoctor(dayData);
                  });

                  if (!hasData) return null;

                  return (
                    <tr
                      key={row.label}
                      className="hover:bg-surface-hover/20 transition-colors border-b border-border-subtle last:border-0"
                    >
                      <td className="relative sticky left-0 z-10 bg-surface group-hover/row:bg-surface-hover transition-colors px-2.5 md:px-6 py-2.5 md:py-3.5 text-xs md:text-sm font-semibold text-foreground font-display whitespace-normal break-words w-[90px] md:w-[220px] border-r border-border after:absolute after:top-0 after:right-[-8px] after:bottom-0 after:w-2 after:bg-gradient-to-r after:from-black/[0.03] dark:after:from-black/15 after:to-transparent after:pointer-events-none">
                        <span className="mr-1.5 md:mr-2.5 text-sm md:text-base">{row.icon}</span>
                        {row.label}
                      </td>
                      <td className="px-1.5 md:px-3 py-2.5 md:py-3.5 text-center text-[11px] md:text-xs font-bold tabular-nums text-foreground-muted border-b border-border-subtle whitespace-normal w-[60px] md:w-[90px] bg-surface/20">
                        {row.shiftTime}
                      </td>
                      {dates.map((date) => {
                        const dayData = weekData.find((d) => d.date === date);
                        const result = dayData ? row.getDoctor(dayData) : null;
                        const weekend = isWeekend(date);

                        if (!result) {
                          return (
                            <td
                              key={date}
                              className={`px-2 md:px-4 py-2.5 md:py-3.5 text-center text-[10px] md:text-xs text-foreground-dim/30 border-b border-border-subtle
                                ${weekend ? "bg-surface-elevated/20" : ""}`}
                            >
                              —
                            </td>
                          );
                        }

                        const isTbc = result.status === "tbc";

                        return (
                          <td
                            key={date}
                            className={`px-2 md:px-4 py-2.5 md:py-3.5 text-center border-b border-border-subtle transition-colors
                              ${weekend ? "bg-surface-elevated/20" : ""}
                              ${isTbc ? "bg-tbc-bg/40 border-y border-tbc-border/20" : ""}`}
                          >
                            <span
                              className={`text-xs md:text-sm font-bold font-display tracking-wide
                                ${isTbc ? "text-tbc italic" : "text-foreground"}`}
                            >
                              {isTbc ? "TBC" : result.doctor}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
