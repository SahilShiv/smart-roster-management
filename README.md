# Smart Roster Management System
### Constraint-Based Resource Allocation & Scheduling Engine for D2C Customer Operations

A production-ready, Vercel-deployable operations research and roster management application built with **Next.js (App Router), TypeScript, Tailwind CSS, and Lucide Icons**.

Built for the **DataStraw Tech Internship Assessment Test**, this solution is designed to solve the underlying mathematical scheduling and constraint-satisfaction problem for a high-growth customer experience and operations company managing **30+ employees across 4 operational pods, 15 D2C brands, and 4 functional processes** (Customer Support, Abandoned Cart Conversion, Non-Delivery Reports, and Retention).

---

## 🚀 Live Demo & Key Highlights
- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript 5
- **Design System:** Slate/Indigo operations dashboard with dark/light visual contrast and semantic status pills
- **Zero Cold-Start Architecture:** Deterministic Client + Server-synchronized Store (React Context + LocalStorage persistence + Seed Reset) backed by Next.js API routes (`/api/roster/...`). Guarantees instant sub-millisecond responsiveness with 0% database connection failure risk on Vercel.
- **5 Distinct Stakeholder Views:** Company-Wide Matrix, Pod-Wise View, Brand-Wise Coverage Health, Process-Wise Staffing, and Employee-Wise Scorecard.
- **Dynamic Change Simulation:** One-click "Simulate Sudden Leave" demo illustrating ripple effects and smart automated backup recommendations.
- **No-Code Configuration Manager:** Full interactive CRUD for Employees, Brands, Operating Rules, Resource Allocations, and Leaves/Holidays.
- **In-App Architecture Guide:** Comprehensive operations research and mathematical formulation walkthrough directly inspectable in the app.

---

## 📊 Core Data Models (`src/types/roster.ts`)

| Model | Key Fields | Description |
| :--- | :--- | :--- |
| **Pod** | `id`, `name`, `podLeadId` | Functional operational pod grouping 8 agents under 1 Pod Lead. |
| **Employee** | `id`, `name`, `role`, `podId`, `skills`, `preferredWeekOffDay`, `maxWorkingDaysPerWeek` | Team member with role (`Pod Lead` or `Agent`), skill tags, preferred off-day (`0=Sun`..`6=Sat`), and statutory labor limit (default 6). |
| **Brand** | `id`, `name`, `podId`, `operatingCalendarType` | Client account with operating calendar (`365_DAYS`, `NO_PUBLIC_HOLIDAYS`, `NO_SUNDAYS_AND_HOLIDAYS`). |
| **BrandProcessRequirement** | `id`, `brandId`, `processName`, `minStaffRequired`, `overrideCalendarType` | Minimum daily active staff per process, with optional process-level calendar override (e.g. CS runs 365 days while NDR takes Sundays off). |
| **ResourceAllocation** | `id`, `employeeId`, `brandId`, `processName`, `allocationPercentage` | Maps employees to brand processes (e.g. 100% dedicated, or 50/50 split across multiple brands). |
| **LeaveOrCompOff** | `id`, `employeeId`, `date`, `type`, `status` | Official absences (`PLANNED_LEAVE`, `COMP_OFF`, `SICK_LEAVE`) with status (`APPROVED`, `PENDING`). |
| **PublicHoliday** | `id`, `date`, `name` | Declared public holidays (e.g. Diwali, Guru Nanak Jayanti). |
| **RosterEntry** | `id`, `date`, `employeeId`, `status`, `assignedBrandIds`, `assignedProcesses`, `isManualOverride` | Daily shift record (`WORKING`, `WEEKLY_OFF`, `PUBLIC_HOLIDAY`, `LEAVE`, `COMP_OFF`). |
| **SchedulingConflict** | `id`, `date`, `severity`, `brandId`, `processName`, `explanation`, `suggestedBackups` | Diagnostic report (`CRITICAL_COVERAGE_GAP`, `RULE_VIOLATION`, `PREFERENCE_WARNING`) with candidate backups. |

---

## 🏢 Realistic Indian D2C Dataset (`src/data/seedData.ts`)

The system loads a realistic, pre-configured dataset modeled after high-volume Indian D2C customer operations:
- **32 Employees** evenly divided across **4 Operational Pods**:
  - **Pod Alpha (Beauty & Wellness):** Lead Aarav Sharma + 7 Agents
  - **Pod Beta (Health & Nutrition):** Lead Neha Patel + 7 Agents
  - **Pod Gamma (Food & Beverage):** Lead Vikramaditya Rao + 7 Agents
  - **Pod Delta (Fashion & Lifestyle):** Lead Ananya Iyer + 7 Agents
- **15 D2C Brands** implementing the strict **80/20 Staffing Rule**:
  - **12 Brands (80%):** Single dedicated employee handling all brand processes (e.g. *RawBeauty Botanicals*, *BombaySpices*, *SleepyOwl Coffee*, *Mokobara Luggage*).
  - **3 Brands (20%):** Multi-resource teams:
    - *GlowBotanics Skincare (365_DAYS):* 3 separate agents handling separate processes (Agent 1 on CS, Agent 2 on ACC, Agent 3 on NDR).
    - *FitPro Nutrition (365_DAYS):* Overlapping high-volume process requiring 2 agents daily on CS (`minStaffRequired: 2`) + 1 agent on ACC/NDR.
    - *UrbanKicks Footwear (365_DAYS):* 2 agents sharing CS and Retention.
- **Multi-Brand Edge Cases:** 4 employees (`Sneha Deshmukh`, `Kriti Verma`, `Deepika Paul`, `Harsh Vardhan`) allocated across multiple smaller brands simultaneously at 50% split. Disruptions to these employees ripple across multiple client accounts.
- **Process-Level Calendar Overrides:**
  - *ChaiCulture:* Brand calendar is `NO_SUNDAYS_AND_HOLIDAYS`, but CS has `overrideCalendarType: '365_DAYS'` (Customer Support operates 7 days a week, while ACC & NDR have Sundays off).
  - *PahadiLocal Honey:* Brand calendar is `NO_SUNDAYS_AND_HOLIDAYS`, with CS overriding to `NO_PUBLIC_HOLIDAYS`.
- **Holidays & Pre-Configured Scenarios:**
  - Public Holidays: Diwali (Nov 12) & Guru Nanak Jayanti (Nov 27).
  - Pre-configured leaves: Rahul Sharma (`emp-4`) taking leave on Nov 15 on a 365-day single-agent brand, instantly triggering a realistic critical coverage gap and backup recommendations.

---

## ⚙️ Core Scheduling & Validation Architecture (`src/lib/scheduler/`)

The core engine is partitioned into three independent, testable modules:

```
src/lib/scheduler/
├── dateUtils.ts          # Calendar calculations & Brand Calendar vs Employee Schedule evaluator
├── generator.ts          # Two-Pass Constraint Solver
├── validator.ts          # Conflict & Gap Detection Engine
├── impactAnalyzer.ts     # Dynamic Ripple Effect & Smart Backup Recommender
└── kpi.ts                # Real-time SLA & Coverage Health calculator
```

### 1. Two-Pass Constraint Solver (`generator.ts`)
- **Calendar vs Schedule Separation:** The solver evaluates `isBrandOperatingOnDate` for each brand and process before enforcing staffing rules. A brand may operate 365 days a year, but an individual employee cannot work 365 days.
- **Pass 1 (Hard Constraints & Coverage Protection):**
  - Injects approved leaves, comp-offs, and public holidays.
  - Multi-employee brand staggering: for brands with $\ge 2$ agents, partitions the month into weekly buckets and staggers weekly off days across different days of the week so `minStaffRequired` is never breached.
  - Prioritizes client coverage over employee preferred weekly-off days.
- **Pass 2 (Fairness & Soft Constraints):**
  - Balances total working days across the team (~25-26 working days in a 30-day month).
  - Enforces the statutory limit: no employee works $>6$ consecutive days without a rest day.
  - Honors `preferredWeekOffDay` whenever doing so does not create a coverage breach.

### 2. Conflict & Gap Detection Engine (`validator.ts`)
Scans the monthly matrix day-by-day and classifies issues by severity:
1. `CRITICAL_COVERAGE_GAP`: Active working staff for a process on an operating day is less than `minStaffRequired`. Generates human-readable diagnostic messages and invokes `findSuggestedBackups`.
2. `RULE_VIOLATION`: Employee scheduled for $>6$ consecutive working days without a mandatory rest day.
3. `PREFERENCE_WARNING`: Employee requested a preferred week off day (e.g. Sunday), but was scheduled to work because client coverage took precedence.

### 3. Dynamic Ripple Effect & Smart Backup Recommender (`impactAnalyzer.ts`)
When an Operations Manager marks an employee on sudden sick leave or alters a shift:
1. Identifies all brands and processes mapped to that employee.
2. Checks whether other assigned co-workers can absorb the workload.
3. If a shortfall occurs, ranks backup candidates using the following heuristic scoring formula:
   $$\text{Score} = \text{SkillMatch}(40) + \text{SamePod}(25) + \text{OnWeeklyOff}(30) + \text{PodLead}(5)$$
   - **95% Match:** Same Pod + Qualified Skill + Currently on Weekly Off (ideal for shift swap / comp-off cover).
   - **80–85% Match:** Same Pod Lead or Agent with $<100\%$ current daily allocation.
   - **70–75% Match:** Cross-Pod qualified agent on weekly off.

---

## 🖥️ The 5 Required Stakeholder Views

1. **Company-Wide Matrix:** Full monthly grid across all 32 employees with day-by-day status badges (Green = Working, Blue = Weekly Off, Purple = Public Holiday, Amber = Leave). Clicking any cell opens the inline `CellEditModal` to update shifts live.
2. **Pod-Wise View:** Grouped accordion cards by Pod and Pod Lead. Shows pod-level headcount, active working shifts, total leaves, and internal backup capacity (agents currently on weekly off available for coverage).
3. **Brand-Wise View:** Cards for all 15 partner brands showing operating calendar types, process requirements, assigned agents, and a 30-day coverage health indicator row (Green checkmark vs Red gap alert). Clicking any red gap opens the Conflict Drawer with one-click backup assignment.
4. **Process-Wise View:** Cross-brand daily staffing matrix grouped by CS, ACC, NDR, and Retention to spot capacity bottlenecks.
5. **Employee-Wise View:** Detailed individual employee scorecard showing profile, skills, allocated brands with percentage breakdown, monthly shift counts, and a **Soft Preference Satisfaction Audit** (e.g. *"Honored 4 of 5 preferred Sundays (80% satisfaction; 1 Sunday overridden for client SLA)"*), accompanied by a 7-column monthly calendar.

---

## 🧪 Edge Case Verification & Demonstration

| Scenario | System Behavior |
| :--- | :--- |
| **Single-Resource Brand Agent on Leave** | Rahul Sharma (`emp-4`) takes leave on Nov 15 on 365-day brand *RawBeauty*. System flags `CRITICAL_COVERAGE_GAP`, leaves reason in diagnostic drawer, and suggests top 3 backup candidates from Pod Alpha (`emp-2`, `emp-3`, `emp-1`). Clicking **"Assign"** immediately fills the gap and clears the conflict. |
| **3-Employee Brand with 1 Agent on Leave** | Siddharth Roy (`emp-13`) takes leave on Nov 08 on *FitPro Nutrition*. Because FitPro CS requires 2 agents daily, system identifies that only Ankita Ghosh (`emp-14`) is available, flags a shortfall of 1 agent, and suggests qualified CS backups. In contrast, on *GlowBotanics* where 3 agents handle separate processes, when the ACC agent is off, only ACC is flagged while CS and NDR remain unaffected. |
| **365-Day vs Sunday-Off Brand Concurrency** | *ChaiCulture* takes Sundays off for ACC and NDR, but keeps CS open 7 days a week (`overrideCalendarType: '365_DAYS'`). Simultaneously, *RawBeauty* operates 365 days, and *YogaBar* is completely closed on Sundays. The engine correctly assigns Sunday shifts for CS without generating false alarms for closed processes. |
| **Multi-Brand Ripple Disruption** | Sneha Deshmukh (`emp-8`) is allocated 50% to *ChaiCulture* and 50% to *BombaySpices*. Marking her on leave immediately triggers ripple impact across both brand accounts simultaneously. |

---

## 🛠️ Local Development & Build Instructions

### Prerequisites
- Node.js 18+ or 20+ (Node.js 24 supported)
- npm 9+

### Installation & Execution
```bash
# Clone the repository
git clone https://github.com/your-username/smart-roster-management.git
cd smart-roster-management

# Install dependencies
npm install

# Run development server
npm run dev
# Open http://localhost:3000

# Run production build and verify TypeScript
npm run build
npm run start
```

### Verification
```bash
# Full Next.js production build with Turbopack and TypeScript verification
npm run build
```
Builds with **0 TypeScript and 0 ESLint errors**.

---

## 🌐 How to Push to GitHub & Deploy to Vercel

### Step 1: Push to GitHub
1. Create a new empty repository on [GitHub](https://github.com/new) (e.g. `smart-roster-management`). Do **not** initialize with README or license.
2. In your terminal inside this project directory, run:
```bash
# Add your GitHub repository as remote origin (replace with your repo URL)
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>.git

# Push code to main branch
git branch -M main
git push -u origin main
```

---

### Step 2: Deploy to Vercel

#### Option A: Via Vercel Web Dashboard (Recommended - 1 Click)
1. Go to [vercel.com](https://vercel.com) and log in.
2. Click **"Add New..."** &rarr; **"Project"**.
3. Select your GitHub repository (`smart-roster-management`) and click **"Import"**.
4. Vercel automatically detects Next.js:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
5. Click **"Deploy"**.
6. In ~45 seconds, your production URL will be live!

#### Option B: Via Vercel CLI
```bash
# Install Vercel CLI if not already installed
npm i -g vercel

# Deploy directly from terminal
vercel

# Deploy to production
vercel --prod
```

> **Zero Configuration Guarantee:** No database provisioning, connection strings, or environment variables are needed. The system is 100% self-contained and ready to run immediately.

---

## 📈 Future Operations Research Roadmap
- **Integer Linear Programming (ILP) Solver:** Connect `generator.ts` to a WebAssembly-compiled solver (e.g. HiGHS or GLPK) for optimal $O(1)$ Pareto-frontier scheduling across 1,000+ employees.
- **Automated Fair Rotation:** Track historical weekend allocations over a rolling 12-month window to guarantee equal weekend shift distribution.
- **Bi-Directional Slack / WhatsApp Bot:** Enable agents to request shift swaps via WhatsApp, auto-running `impactAnalyzer.ts` before notifying Pod Leads for approval.
