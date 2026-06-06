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
    <div className="space-y-4 animate-slide-up">
      {sections.map((section) => (
        <div
          key={section.title}
          className="rounded-xl border border-border bg-surface overflow-hidden"
        >
          <div className="px-4 py-2.5 bg-surface-elevated border-b border-border">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              {section.title}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[800px]">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-surface px-4 py-2 text-left text-xs font-medium text-foreground-muted border-b border-border-subtle w-[200px]">
                    Role
                  </th>
                  <th className="px-2 py-2 text-center text-xs font-medium text-foreground-muted border-b border-border-subtle w-[80px]">
                    Hours
                  </th>
                  {dates.map((date) => (
                    <th
                      key={date}
                      className={`px-3 py-2 text-center border-b border-border-subtle min-w-[130px] ${
                        isWeekend(date) ? "bg-surface-elevated/20" : ""
                      }`}
                    >
                      <Link
                        href={`/day/${date}`}
                        className="text-xs text-foreground-muted hover:text-foreground transition-colors"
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
                      className="hover:bg-surface-elevated/30 transition-colors"
                    >
                      <td className="sticky left-0 z-10 bg-surface px-4 py-2.5 text-sm font-medium text-foreground border-b border-border-subtle whitespace-nowrap">
                        <span className="mr-2">{row.icon}</span>
                        {row.label}
                      </td>
                      <td className="px-2 py-2.5 text-center text-[11px] tabular-nums text-foreground-muted border-b border-border-subtle whitespace-nowrap">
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
                              className={`px-3 py-2.5 text-center text-xs text-foreground-muted/30 border-b border-border-subtle ${
                                weekend ? "bg-surface-elevated/20" : ""
                              }`}
                            >
                              —
                            </td>
                          );
                        }

                        return (
                          <td
                            key={date}
                            className={`px-3 py-2.5 text-center border-b border-border-subtle ${
                              weekend ? "bg-surface-elevated/20" : ""
                            } ${result.status === "tbc" ? "bg-tbc-bg" : ""}`}
                          >
                            <span
                              className={`text-sm font-medium ${
                                result.status === "tbc"
                                  ? "text-tbc italic"
                                  : "text-foreground"
                              }`}
                            >
                              {result.status === "tbc" ? "TBC" : result.doctor}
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
