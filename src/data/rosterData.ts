export type ShiftCategory = 'medicine' | 'surgery' | 'haematology' | 'palliative' | 'respiratory';
export type AssignmentStatus = 'confirmed' | 'tbc';

export interface MasterShift {
  department: string;
  category: ShiftCategory;
  shiftTime: string;
  halfDay?: string;
  doctor: string;
  status: AssignmentStatus;
}

export interface SpecialAssignment {
  role: string;
  shiftTime: string;
  doctor: string;
  status: AssignmentStatus;
  pagerCode?: string;
}

export interface DailyShiftEntry {
  doctor: string;
  action: 'cover' | 'cross cover' | 'assist' | 'shadow';
  departments: string[];
  shiftTime?: string;
  pagerCode?: string;
  notes?: string;
}

export interface DailyUpdate {
  jmosDown: number;
  dayShifts: DailyShiftEntry[];
  afterhoursShifts: DailyShiftEntry[];
}

export interface DayRoster {
  date: string;
  dayOfWeek: string;
  weekNumber: number;
  master: {
    daytimeShifts: MasterShift[];
    rapidResponse: SpecialAssignment | null;
    wardCover: SpecialAssignment[];
    nightShift: SpecialAssignment[];
    icuRegistrar: SpecialAssignment | null;
  };
  dailyUpdate: DailyUpdate | null;
}

// ─── Helper to build a standard weekday daytime roster ──────────────────────
function makeDaytimeShifts(overrides: Partial<Record<string, { doctor: string; status?: AssignmentStatus; shiftTime?: string }>> = {}): MasterShift[] {
  const defaults: { department: string; category: ShiftCategory; shiftTime: string; halfDay?: string; doctor: string }[] = [
    { department: 'Respiratory', category: 'respiratory', shiftTime: '07:00-15:00', doctor: '' },
    { department: 'General Medicine 1', category: 'medicine', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'General Medicine 2', category: 'medicine', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'General Medicine 3', category: 'medicine', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'Geriatrics 1', category: 'medicine', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'Geriatrics 2', category: 'medicine', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'Haematology/Oncology 1', category: 'haematology', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'Haematology/Oncology 2', category: 'haematology', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'Haematology Oncology Reg', category: 'haematology', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'Colorectal Surgery Registrar', category: 'surgery', shiftTime: '07:00-16:00', halfDay: 'Thursday', doctor: '' },
    { department: 'Colorectal Intern', category: 'surgery', shiftTime: '07:00-16:00', halfDay: 'Monday', doctor: '' },
    { department: 'Upper GI Surgery', category: 'surgery', shiftTime: '07:00-16:00', halfDay: 'Friday', doctor: '' },
    { department: 'Urology/Vascular', category: 'surgery', shiftTime: '08:00-16:00', doctor: '' },
    { department: 'General Surgical Registrar', category: 'surgery', shiftTime: '07:00-16:00', halfDay: 'Tuesday', doctor: '' },
    { department: 'General Surgery Intern', category: 'surgery', shiftTime: '07:00-16:00', halfDay: 'Wednesday', doctor: '' },
    { department: 'Palliative Care Intern', category: 'palliative', shiftTime: '08:30-16:30', doctor: '' },
  ];

  return defaults.map((d) => {
    const override = overrides[d.department];
    return {
      department: d.department,
      category: d.category,
      shiftTime: override?.shiftTime || d.shiftTime,
      ...(d.halfDay ? { halfDay: d.halfDay } : {}),
      doctor: override?.doctor || d.doctor,
      status: (override?.status || 'confirmed') as AssignmentStatus,
    };
  });
}

// ══════════════════════════════════════════════════════════════════════════════
//  WEEK 3: May 4-10, 2026
// ══════════════════════════════════════════════════════════════════════════════

const week3Doctors = {
  'Respiratory': { doctor: 'Navraj Singh' },
  'General Medicine 1': { doctor: 'Aarthi Srikanth' },
  'General Medicine 2': { doctor: 'Emma Wardle' },
  'General Medicine 3': { doctor: 'Rijas Keethadath' },
  'Geriatrics 1': { doctor: 'Zarni Phyoe' },
  'Geriatrics 2': { doctor: 'Suraj Babu' },
  'Haematology/Oncology 1': { doctor: 'Quincy Kusnady' },
  'Haematology/Oncology 2': { doctor: 'Claudia Harmawan' },
  'Haematology Oncology Reg': { doctor: 'Kristina Galindez' },
  'Colorectal Surgery Registrar': { doctor: 'Jack Ayscough' },
  'Colorectal Intern': { doctor: 'Charlotte Massey' },
  'Upper GI Surgery': { doctor: 'Nicholas Clausen' },
  'Urology/Vascular': { doctor: 'Pamudi Jayaweera' },
  'General Surgical Registrar': { doctor: 'Annabel Hylands' },
  'General Surgery Intern': { doctor: 'Nicholas Kok' },
  'Palliative Care Intern': { doctor: 'Adelaide Strahan' },
};

// ══════════════════════════════════════════════════════════════════════════════
//  WEEK 4: May 11-17, 2026
// ══════════════════════════════════════════════════════════════════════════════

const week4Doctors = { ...week3Doctors };

// ══════════════════════════════════════════════════════════════════════════════
//  WEEK 5: May 18-24, 2026
// ══════════════════════════════════════════════════════════════════════════════

const week5Doctors = {
  ...week3Doctors,
  'Respiratory': { doctor: 'Lu Chen' },
};

// ══════════════════════════════════════════════════════════════════════════════
//  FULL ROSTER DATA
// ══════════════════════════════════════════════════════════════════════════════

export const rosterData: DayRoster[] = [
  // ─── May 4 (Monday) ─────────────────────────────────────────────────────
  {
    date: '2026-05-04',
    dayOfWeek: 'Monday',
    weekNumber: 3,
    master: {
      daytimeShifts: makeDaytimeShifts({
        ...week3Doctors,
        'Urology/Vascular': { doctor: 'TBC', status: 'tbc' },
        'General Surgical Registrar': { doctor: 'TBC', status: 'tbc' },
      }),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Jack Ayscough', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Theviyaah Thiagarajan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Brooke Murphy', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 2,
      dayShifts: [
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Aarthi Srikanth', action: 'assist', departments: ['Gen Med 1', 'Gen Med 2'], pagerCode: 'P163' },
        { doctor: 'Jack Ayscough', action: 'cover', departments: ['Colorectal', 'Gen Surg Registrar'], pagerCode: 'P156' },
        { doctor: 'Nicholas Clausen', action: 'cross cover', departments: ['Upper GI', 'Vascular/Urology'], pagerCode: 'P1005' },
      ],
      afterhoursShifts: [
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Jennifer Meehan', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Theviyaah Thiagarajan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Brooke Murphy', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 5 (Tuesday) ────────────────────────────────────────────────────
  {
    date: '2026-05-05',
    dayOfWeek: 'Tuesday',
    weekNumber: 3,
    master: {
      daytimeShifts: makeDaytimeShifts(week3Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Rijas Keethadath', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Theviyaah Thiagarajan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Ben Roestenburg', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Gen Med 1'], pagerCode: 'P163', notes: 'cross cover Gen Med 2 from 13:00-16:00' },
        { doctor: 'Emma Wardle', action: 'cover', departments: ['Gen Med 2'], pagerCode: 'P1006', notes: '08:00-13:00' },
      ],
      afterhoursShifts: [
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Jennifer Meehan', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Theviyaah Thiagarajan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Ben Roestenburg', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 6 (Wednesday) ──────────────────────────────────────────────────
  {
    date: '2026-05-06',
    dayOfWeek: 'Wednesday',
    weekNumber: 3,
    master: {
      daytimeShifts: makeDaytimeShifts(week3Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Zarni Phyoe', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '16:30-23:00', doctor: 'Navraj Singh', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Theviyaah Thiagarajan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'James Ridgley', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Emma Wardle', action: 'cover', departments: ['Gen Med 2'], pagerCode: 'P1006' },
        { doctor: 'Rijas Keethadath', action: 'cover', departments: ['Gen Med 3'], pagerCode: 'P1304' },
      ],
      afterhoursShifts: [
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Navraj Singh', action: 'cover', departments: ['Afterhours'], shiftTime: '16:30-18:00', pagerCode: 'P1003' },
        { doctor: 'Ellen Casey', action: 'cover', departments: ['Afterhours'], shiftTime: '18:00-23:00', pagerCode: 'P1003' },
        { doctor: 'Theviyaah Thiagarajan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'James Ridgley', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 7 (Thursday) ───────────────────────────────────────────────────
  {
    date: '2026-05-07',
    dayOfWeek: 'Thursday',
    weekNumber: 3,
    master: {
      daytimeShifts: makeDaytimeShifts({
        ...week3Doctors,
        'Geriatrics 2': { doctor: 'TBC', status: 'tbc' },
      }),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Aarthi Srikanth', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '16:30-21:30', doctor: 'Navraj Singh', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Anthony Osbrough', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 1,
      dayShifts: [
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Geris 2'], pagerCode: 'P1015' },
        { doctor: 'Emma Wardle', action: 'cover', departments: ['Gen Med 2'], pagerCode: 'P1006', notes: 'cross cover Gen Med 1' },
        { doctor: 'Rijas Keethadath', action: 'cover', departments: ['Gen Med 3'], pagerCode: 'P1304' },
      ],
      afterhoursShifts: [
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Navraj Singh', action: 'cover', departments: ['Afterhours'], shiftTime: '16:30-20:00', pagerCode: 'P1003' },
        { doctor: 'Jessie Yang', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '20:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Anthony Osbrough', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 8 (Friday) ─────────────────────────────────────────────────────
  {
    date: '2026-05-08',
    dayOfWeek: 'Friday',
    weekNumber: 3,
    master: {
      daytimeShifts: makeDaytimeShifts({
        ...week3Doctors,
        'Geriatrics 1': { doctor: 'TBC', status: 'tbc' },
        'Geriatrics 2': { doctor: 'Katie Tew', shiftTime: '12:00-16:00' },
      }),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Kristina Galindez', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Namirah Hashmi', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Hakeem Mohamad', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 3,
      dayShifts: [
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404', notes: 'until 11:00' },
        { doctor: 'Emma Wardle', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404', notes: 'from 11:00' },
        { doctor: 'Emma Wardle', action: 'cross cover', departments: ['Gen Med 2', 'Gen Med 1'], pagerCode: 'P1006' },
        { doctor: 'Aarthi Srikanth', action: 'cross cover', departments: ['Geris 2', 'Geris 1'], pagerCode: 'P1015' },
        { doctor: 'Rijas Keethadath', action: 'cover', departments: ['Gen Med 3'], pagerCode: 'P1304', notes: 'assist in Geris 1' },
      ],
      afterhoursShifts: [
        { doctor: 'Namirah Hashmi', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Jennifer Meehan', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Jessie Yang', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Hakeem Mohamad', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 9 (Saturday) ───────────────────────────────────────────────────
  {
    date: '2026-05-09',
    dayOfWeek: 'Saturday',
    weekNumber: 3,
    master: {
      daytimeShifts: [],
      rapidResponse: null,
      wardCover: [
        { role: 'Ward Cover Weekends (Early)', shiftTime: '08:00-20:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
        { role: 'Ward Cover Weekends (Late)', shiftTime: '09:00-21:30', doctor: 'Zarni Phyoe', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Hakeem Mohamad', status: 'confirmed' },
    },
    dailyUpdate: null,
  },

  // ─── May 10 (Sunday) ────────────────────────────────────────────────────
  {
    date: '2026-05-10',
    dayOfWeek: 'Sunday',
    weekNumber: 3,
    master: {
      daytimeShifts: [],
      rapidResponse: null,
      wardCover: [
        { role: 'Ward Cover Weekends (Early)', shiftTime: '08:00-20:30', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Weekends (Late)', shiftTime: '09:00-21:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Theviyaah Thiagarajan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Hakeem Mohamad', status: 'confirmed' },
    },
    dailyUpdate: null,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // WEEK 4: May 11-17
  // ═══════════════════════════════════════════════════════════════════════════

  // ─── May 11 (Monday) — no daily email ───────────────────────────────────
  {
    date: '2026-05-11',
    dayOfWeek: 'Monday',
    weekNumber: 4,
    master: {
      daytimeShifts: makeDaytimeShifts({
        ...week4Doctors,
        'General Medicine 2': { doctor: 'Emma Wardle', shiftTime: '08:00-12:00' },
      }),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Zarni Phyoe', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Namirah Hashmi', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Theviyaah Thiagarajan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Hakeem Mohamad', status: 'confirmed' },
    },
    dailyUpdate: null,
  },

  // ─── May 12 (Tuesday) ──────────────────────────────────────────────────
  {
    date: '2026-05-12',
    dayOfWeek: 'Tuesday',
    weekNumber: 4,
    master: {
      daytimeShifts: makeDaytimeShifts({
        ...week4Doctors,
        'General Medicine 2': { doctor: 'Emma Wardle', shiftTime: '13:30-16:00' },
      }),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Quincy Kusnady', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Namirah Hashmi', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Theviyaah Thiagarajan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Ben Roestenburg', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 1,
      dayShifts: [
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Aarthi Srikanth', action: 'cross cover', departments: ['Gen Med 2', 'Gen Med 1'], pagerCode: 'P1006' },
        { doctor: 'Andrea Lee', action: 'shadow', departments: ['Geris 1'] },
      ],
      afterhoursShifts: [
        { doctor: 'Namirah Hashmi', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Theviyaah Thiagarajan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Ben Roestenburg', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 13 (Wednesday) ─────────────────────────────────────────────────
  {
    date: '2026-05-13',
    dayOfWeek: 'Wednesday',
    weekNumber: 4,
    master: {
      daytimeShifts: makeDaytimeShifts(week4Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Nicholas Clausen', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Theviyaah Thiagarajan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Kush Goyal', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 2,
      dayShifts: [
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Emma Wardle', action: 'cross cover', departments: ['Gen Med 2', 'Gen Med 1'], pagerCode: 'P1006' },
        { doctor: 'Annabel Hylands', action: 'cross cover', departments: ['Gen Surg', 'Vascular/Urology'], pagerCode: 'P91' },
      ],
      afterhoursShifts: [
        { doctor: 'Quincy Kusnady', action: 'cover', departments: ['Afterhours'], shiftTime: '16:30-21:30', pagerCode: 'P1003' },
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Andrea Lee', action: 'shadow', departments: ['Afterhours'], notes: 'with Quincy 16:30-21:30, Fortunate 21:30-23:00' },
        { doctor: 'Theviyaah Thiagarajan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Kush Goyal', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 14 (Thursday) ──────────────────────────────────────────────────
  {
    date: '2026-05-14',
    dayOfWeek: 'Thursday',
    weekNumber: 4,
    master: {
      daytimeShifts: makeDaytimeShifts(week4Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Pamudi Jayaweera', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Namirah Hashmi', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Isabel Thiel', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Lu Chen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Gen Med 1'], pagerCode: 'P163', notes: 'assist in Gen Med 3' },
        { doctor: 'Lu Chen', action: 'assist', departments: ['Geris 1', 'Geris 2'], notes: 'as required' },
      ],
      afterhoursShifts: [
        { doctor: 'Namirah Hashmi', action: 'cover', departments: ['Afterhours'], shiftTime: '16:30-21:30', pagerCode: 'P1003' },
        { doctor: 'Jessie Yang', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Andrea Lee', action: 'shadow', departments: ['Afterhours'], notes: 'with Jessie Yang 15:30-23:00' },
        { doctor: 'Jennifer Meehan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Isabel Thiel', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 15 (Friday) — no daily email ──────────────────────────────────
  {
    date: '2026-05-15',
    dayOfWeek: 'Friday',
    weekNumber: 4,
    master: {
      daytimeShifts: makeDaytimeShifts(week4Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Annabel Hylands', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Jessie Yang', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Andrea Lee', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Brooke Murphy', status: 'confirmed' },
    },
    dailyUpdate: null,
  },

  // ─── May 16 (Saturday) ──────────────────────────────────────────────────
  {
    date: '2026-05-16',
    dayOfWeek: 'Saturday',
    weekNumber: 4,
    master: {
      daytimeShifts: [],
      rapidResponse: null,
      wardCover: [
        { role: 'Ward Cover Weekends (Early)', shiftTime: '08:00-20:30', doctor: 'Jessie Yang', status: 'confirmed' },
        { role: 'Ward Cover Weekends (Late)', shiftTime: '09:00-21:30', doctor: 'Lu Chen', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'TBC', status: 'tbc' },
    },
    dailyUpdate: null,
  },

  // ─── May 17 (Sunday) ────────────────────────────────────────────────────
  {
    date: '2026-05-17',
    dayOfWeek: 'Sunday',
    weekNumber: 4,
    master: {
      daytimeShifts: [],
      rapidResponse: null,
      wardCover: [
        { role: 'Ward Cover Weekends (Early)', shiftTime: '08:00-20:30', doctor: 'Jessie Yang', status: 'confirmed' },
        { role: 'Ward Cover Weekends (Late)', shiftTime: '09:00-21:30', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Kush Goyal', status: 'confirmed' },
    },
    dailyUpdate: null,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // WEEK 5: May 18-22 (Mon-Fri only for data range)
  // ═══════════════════════════════════════════════════════════════════════════

  // ─── May 18 (Monday) ────────────────────────────────────────────────────
  {
    date: '2026-05-18',
    dayOfWeek: 'Monday',
    weekNumber: 5,
    master: {
      daytimeShifts: makeDaytimeShifts(week5Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Emma Wardle', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'TBC', status: 'tbc' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Andrea Lee', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Brooke Murphy', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Lu Chen', action: 'cover', departments: ['Respiratory'], pagerCode: 'P1004' },
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Gen Med 1'], pagerCode: 'P163', notes: 'assist in Gen Med 2' },
      ],
      afterhoursShifts: [
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Stephanie Greenan', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Andrea Lee', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Brooke Murphy', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 19 (Tuesday) ──────────────────────────────────────────────────
  {
    date: '2026-05-19',
    dayOfWeek: 'Tuesday',
    weekNumber: 5,
    master: {
      daytimeShifts: makeDaytimeShifts(week5Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Suraj Babu', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'TBC', status: 'tbc' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Andrea Lee', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Ben Roestenburg', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Suraj Babu', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Lu Chen', action: 'cover', departments: ['Respiratory'], pagerCode: 'P1004' },
        { doctor: 'Aarthi Srikanth', action: 'cross cover', departments: ['Gen Med 1', 'Gen Med 2'], pagerCode: 'P163' },
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Upper GI'], pagerCode: 'P1005', notes: 'cross cover Gen Med 2 08:30-16:00' },
        { doctor: 'Pamudi Jayaweera', action: 'cover', departments: ['Vascular/Urology'], pagerCode: 'P1012', notes: 'cross cover Upper GI 08:30-16:00' },
      ],
      afterhoursShifts: [
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Afterhours'], shiftTime: '16:30-21:30', pagerCode: 'P1003' },
        { doctor: 'Stephanie Greenan', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Andrea Lee', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Ben Roestenburg', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 20 (Wednesday) ─────────────────────────────────────────────────
  {
    date: '2026-05-20',
    dayOfWeek: 'Wednesday',
    weekNumber: 5,
    master: {
      daytimeShifts: makeDaytimeShifts(week5Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Claudia Harmawan', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Andrea Lee', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'James Ridgley', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Lu Chen', action: 'cover', departments: ['Respiratory'], pagerCode: 'P1004' },
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Gen Med 1'], pagerCode: 'P163', notes: 'assist in Gen Med 2' },
        { doctor: 'Chijioke Ani', action: 'cover', departments: ['Gen Med 2'], pagerCode: 'P1006' },
        { doctor: 'Jessie Yang', action: 'cover', departments: ['Geris 1'], pagerCode: 'P220' },
      ],
      afterhoursShifts: [
        { doctor: 'Jessie Yang', action: 'cover', departments: ['Afterhours'], shiftTime: '16:30-21:30', pagerCode: 'P1003' },
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Andrea Lee', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'James Ridgley', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 21 (Thursday) ──────────────────────────────────────────────────
  {
    date: '2026-05-21',
    dayOfWeek: 'Thursday',
    weekNumber: 5,
    master: {
      daytimeShifts: makeDaytimeShifts(week5Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Nicholas Clausen', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Anthony Osborough', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Nicholas Clausen', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Lu Chen', action: 'cover', departments: ['Respiratory'], pagerCode: 'P1004' },
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Gen Med 1'], pagerCode: 'P163', notes: 'assist in Gen Med 3' },
        { doctor: 'Chijioke Ani', action: 'cover', departments: ['Gen Med 2'], pagerCode: 'P1006' },
      ],
      afterhoursShifts: [
        { doctor: 'Jessie Yang', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Jennifer Meehan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Anthony Osbrough', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },

  // ─── May 22 (Friday) ────────────────────────────────────────────────────
  {
    date: '2026-05-22',
    dayOfWeek: 'Friday',
    weekNumber: 5,
    master: {
      daytimeShifts: makeDaytimeShifts(week5Doctors),
      rapidResponse: { role: 'Rapid Medical Response', shiftTime: '08:00-15:30', doctor: 'Aarthi Srikanth', status: 'confirmed' },
      wardCover: [
        { role: 'Ward Cover Days (Slot 1)', shiftTime: '15:30-23:00', doctor: 'Fortunate Mavhondo', status: 'confirmed' },
        { role: 'Ward Cover Days (Slot 2)', shiftTime: '15:30-23:00', doctor: 'Jessie Yang', status: 'confirmed' },
      ],
      nightShift: [
        { role: 'Ward Cover Nights', shiftTime: '21:00-08:30', doctor: 'Jennifer Meehan', status: 'confirmed' },
      ],
      icuRegistrar: { role: 'ICU Registrar (SafeNet)', shiftTime: '22:00-07:00', doctor: 'Kush Goyal', status: 'confirmed' },
    },
    dailyUpdate: {
      jmosDown: 0,
      dayShifts: [
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Rapid Response'], pagerCode: 'P404' },
        { doctor: 'Lu Chen', action: 'cover', departments: ['Respiratory'], pagerCode: 'P1004' },
        { doctor: 'Aarthi Srikanth', action: 'cover', departments: ['Gen Med 1'], pagerCode: 'P163', notes: 'assist in Gen Med 3' },
        { doctor: 'Chijioke Ani', action: 'cover', departments: ['Gen Med 2'], pagerCode: 'P1006' },
      ],
      afterhoursShifts: [
        { doctor: 'Jessie Yang', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Fortunate Mavhondo', action: 'cover', departments: ['Afterhours'], shiftTime: '15:30-23:00', pagerCode: 'P1003' },
        { doctor: 'Jennifer Meehan', action: 'cover', departments: ['RMO Nightshift'], shiftTime: '21:00-08:30', pagerCode: 'P1003' },
        { doctor: 'Kush Goyal', action: 'cover', departments: ['ICU Registrar (SafeNet)'], shiftTime: '22:00-07:00' },
      ],
    },
  },
];
