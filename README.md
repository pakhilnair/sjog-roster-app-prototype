# SJOG Roster App

A Next.js prototype designed to transform hospital roster data (from PDF master rosters and daily email updates) into a clean, easy-to-read web interface for doctors at SJOG Hospital.

## 🚀 Problem & Solution

Hospital rosters are traditionally sent out as large master PDFs for the week, followed by daily text-based email updates containing adjustments (JMOs down, shift covers, pager handovers). This makes it extremely difficult for doctors to quickly see who is on duty, track changes, or find their own schedule.

**SJOG Roster App** solves this by:
1. Parsing the master roster and daily updates.
2. Presenting the data in three responsive views:
   - **Weekly Overview:** A grid showing departments and shifts by day, with change indicators and after-hours coverage.
   - **Daily Detail:** A detailed timeline for a single day, highlighting JMO status, after-hours shifts, and visual diffs of roster modifications.
   - **My Roster:** A personal portal where doctors can search for their name, view their shifts, track cumulative hours, and see their weekly timeline.

---

## 🛠️ Key Features

- 🌓 **Premium Dark Mode:** Modern dark theme styling using Tailwind CSS.
- 🟡 **Visual Diffs:** Real-time adjustments from daily emails are highlighted (e.g., ~~Original Doctor~~ ➔ **New Cover** in yellow).
- 📟 **Pager Code Badges:** Easily readable color-coded badges for pagers (e.g., `P404`, `P1006`).
- ⚠️ **TBC Status:** Clear amber warnings for shifts marked as "To Be Confirmed."
- 🔍 **Interactive Filters:** Week selectors, search-as-you-type doctor portals, and single-day navigation.

---

## 📂 Project Structure

```text
sjog-roster-app/
├── data/                  # Raw source files (PDF & DOCX)
├── public/                # Static assets
└── src/
    ├── app/               # Next.js Pages & Layouts
    │   ├── day/           # Daily View
    │   ├── doctor/        # My Roster View
    │   └── page.tsx       # Weekly Overview (Main page)
    ├── components/        # Reusable UI Components
    │   ├── AfterhoursSection.tsx
    │   ├── Navigation.tsx
    │   ├── RosterGrid.tsx
    │   ├── ShiftBadge.tsx
    │   └── WeekSelector.tsx
    ├── data/              # Hardcoded parsed mock data
    └── lib/               # Utility functions for diffs & parsing
```

---

## 🏃 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### Building for Production

To create a production build:
```bash
npm run build
npm run start
```

---

## 🔒 Security Note

This repository contains prototype data derived from actual roster sheets. **If you plan to make this repository public on GitHub, ensure you do one of the following:**
- Add `/data/` to `.gitignore` to avoid uploading raw PDF/DOCX schedules.
- Anonymize the mock data stored in `src/data/rosterData.ts` and `src/data/doctors.ts`.
