import { DayRoster, ShiftCategory } from "@/data/rosterData";

/**
 * Get the dates for a given week number
 */
export function getWeekDates(weekNumber: number): string[] {
  const weekMap: Record<number, string[]> = {
    3: [
      "2026-05-04", "2026-05-05", "2026-05-06", "2026-05-07", "2026-05-08",
      "2026-05-09", "2026-05-10",
    ],
    4: [
      "2026-05-11", "2026-05-12", "2026-05-13", "2026-05-14", "2026-05-15",
      "2026-05-16", "2026-05-17",
    ],
    5: [
      "2026-05-18", "2026-05-19", "2026-05-20", "2026-05-21", "2026-05-22",
    ],
  };
  return weekMap[weekNumber] || [];
}

/**
 * Format an ISO date string to a friendly display string
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-AU", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatDateLong(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-AU", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getDayOfWeek(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-AU", { weekday: "long" });
}

export function getDayShort(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-AU", { weekday: "short" });
}

export function getDayNumber(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.getDate().toString();
}

export function isWeekend(dateStr: string): boolean {
  const date = new Date(dateStr + "T00:00:00");
  const day = date.getDay();
  return day === 0 || day === 6;
}

/**
 * Category color mappings
 */
export const categoryColors: Record<
  ShiftCategory,
  { text: string; bg: string; border: string; dot: string }
> = {
  medicine: {
    text: "text-medicine",
    bg: "bg-medicine-bg",
    border: "border-medicine-border",
    dot: "bg-medicine",
  },
  surgery: {
    text: "text-surgery",
    bg: "bg-surgery-bg",
    border: "border-surgery-border",
    dot: "bg-surgery",
  },
  haematology: {
    text: "text-haematology",
    bg: "bg-haematology-bg",
    border: "border-haematology-border",
    dot: "bg-haematology",
  },
  respiratory: {
    text: "text-respiratory",
    bg: "bg-respiratory-bg",
    border: "border-respiratory-border",
    dot: "bg-respiratory",
  },
  palliative: {
    text: "text-palliative",
    bg: "bg-palliative-bg",
    border: "border-palliative-border",
    dot: "bg-palliative",
  },
};

/**
 * Get the list of all unique departments grouped by category from the roster data
 */
export interface DepartmentGroup {
  category: ShiftCategory;
  label: string;
  departments: string[];
}

export const departmentGroups: DepartmentGroup[] = [
  {
    category: "respiratory",
    label: "Respiratory",
    departments: ["Respiratory"],
  },
  {
    category: "medicine",
    label: "Medicine",
    departments: [
      "General Medicine 1",
      "General Medicine 2",
      "General Medicine 3",
      "Geriatrics 1",
      "Geriatrics 2",
    ],
  },
  {
    category: "haematology",
    label: "Haematology / Oncology",
    departments: [
      "Haematology/Oncology 1",
      "Haematology/Oncology 2",
      "Haematology Oncology Reg",
    ],
  },
  {
    category: "surgery",
    label: "Surgery",
    departments: [
      "Colorectal Surgery Registrar",
      "Colorectal Intern",
      "Upper GI Surgery",
      "Urology/Vascular",
      "General Surgical Registrar",
      "General Surgery Intern",
    ],
  },
  {
    category: "palliative",
    label: "Palliative Care",
    departments: ["Palliative Care Intern"],
  },
];

/**
 * Get all unique dates sorted
 */
export function getAllDates(data: DayRoster[]): string[] {
  return data.map((d) => d.date).sort();
}

/**
 * Get roster for a specific date
 */
export function getRosterForDate(data: DayRoster[], date: string): DayRoster | undefined {
  return data.find((d) => d.date === date);
}

/**
 * Get all unique doctor names from the roster
 */
export function getAllDoctorNames(data: DayRoster[]): string[] {
  const names = new Set<string>();

  for (const day of data) {
    // From master shifts
    for (const shift of day.master.daytimeShifts) {
      if (shift.doctor && shift.status !== "tbc") {
        names.add(shift.doctor);
      }
    }

    // From rapid response
    if (day.master.rapidResponse && day.master.rapidResponse.status !== "tbc") {
      names.add(day.master.rapidResponse.doctor);
    }

    // From ward cover
    for (const wc of day.master.wardCover) {
      if (wc.status !== "tbc") names.add(wc.doctor);
    }

    // From night shift
    for (const ns of day.master.nightShift) {
      if (ns.status !== "tbc") names.add(ns.doctor);
    }

    // From ICU
    if (day.master.icuRegistrar && day.master.icuRegistrar.status !== "tbc") {
      names.add(day.master.icuRegistrar.doctor);
    }

    // From daily updates
    if (day.dailyUpdate) {
      for (const s of day.dailyUpdate.dayShifts) names.add(s.doctor);
      for (const s of day.dailyUpdate.afterhoursShifts) names.add(s.doctor);
    }
  }

  return Array.from(names).sort();
}

/**
 * Find a doctor's shifts across all dates
 */
export interface DoctorShiftEntry {
  date: string;
  dayOfWeek: string;
  source: "master" | "daily" | "both";
  shifts: {
    department: string;
    shiftTime: string;
    role: string; // "regular" | "cover" | "cross cover" | "assist" | "shadow"
    pagerCode?: string;
    notes?: string;
    category: ShiftCategory | "special";
  }[];
}

export function getDoctorShifts(
  data: DayRoster[],
  doctorName: string
): DoctorShiftEntry[] {
  const entries: DoctorShiftEntry[] = [];

  for (const day of data) {
    const shifts: DoctorShiftEntry["shifts"] = [];

    // Check master daytime shifts
    for (const s of day.master.daytimeShifts) {
      if (s.doctor === doctorName) {
        shifts.push({
          department: s.department,
          shiftTime: s.shiftTime,
          role: "regular",
          category: s.category,
        });
      }
    }

    // Check rapid response
    if (day.master.rapidResponse?.doctor === doctorName) {
      shifts.push({
        department: "Rapid Medical Response",
        shiftTime: day.master.rapidResponse.shiftTime,
        role: "regular",
        category: "special",
      });
    }

    // Check ward cover
    for (const wc of day.master.wardCover) {
      if (wc.doctor === doctorName) {
        shifts.push({
          department: wc.role,
          shiftTime: wc.shiftTime,
          role: "regular",
          category: "special",
        });
      }
    }

    // Check night shift
    for (const ns of day.master.nightShift) {
      if (ns.doctor === doctorName) {
        shifts.push({
          department: ns.role,
          shiftTime: ns.shiftTime,
          role: "regular",
          category: "special",
        });
      }
    }

    // Check ICU
    if (day.master.icuRegistrar?.doctor === doctorName) {
      shifts.push({
        department: "ICU Registrar (SafeNet)",
        shiftTime: day.master.icuRegistrar.shiftTime,
        role: "regular",
        category: "special",
      });
    }

    // Check daily updates (override/supplement master)
    if (day.dailyUpdate) {
      for (const ds of day.dailyUpdate.dayShifts) {
        if (ds.doctor === doctorName) {
          for (const dept of ds.departments) {
            // Only add if not already present from master as same role
            const existingIdx = shifts.findIndex(
              (s) => s.department === dept && s.role === "regular"
            );
            if (existingIdx >= 0) {
              // Update the existing entry with daily override info
              shifts[existingIdx].role = ds.action;
              if (ds.pagerCode) shifts[existingIdx].pagerCode = ds.pagerCode;
              if (ds.notes) shifts[existingIdx].notes = ds.notes;
            } else {
              shifts.push({
                department: dept,
                shiftTime: ds.shiftTime || "",
                role: ds.action,
                pagerCode: ds.pagerCode,
                notes: ds.notes,
                category: "special",
              });
            }
          }
        }
      }

      for (const as of day.dailyUpdate.afterhoursShifts) {
        if (as.doctor === doctorName) {
          for (const dept of as.departments) {
            shifts.push({
              department: dept,
              shiftTime: as.shiftTime || "",
              role: as.action,
              pagerCode: as.pagerCode,
              notes: as.notes,
              category: "special",
            });
          }
        }
      }
    }

    if (shifts.length > 0) {
      entries.push({
        date: day.date,
        dayOfWeek: day.dayOfWeek,
        source: day.dailyUpdate
          ? shifts.some((s) => s.role !== "regular")
            ? "both"
            : "daily"
          : "master",
        shifts,
      });
    }
  }

  return entries;
}

/**
 * Get next/previous date navigation
 */
export function getAdjacentDates(
  data: DayRoster[],
  currentDate: string
): { prev: string | null; next: string | null } {
  const dates = getAllDates(data);
  const idx = dates.indexOf(currentDate);
  return {
    prev: idx > 0 ? dates[idx - 1] : null,
    next: idx < dates.length - 1 ? dates[idx + 1] : null,
  };
}
