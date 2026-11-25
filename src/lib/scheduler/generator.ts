import {
  Employee,
  Brand,
  BrandProcessRequirement,
  ResourceAllocation,
  LeaveOrCompOff,
  PublicHoliday,
  RosterEntry,
  RosterStatus,
  ProcessType,
} from '@/types/roster';
import {
  getDaysInMonth,
  formatDateStr,
  getDayOfWeek,
  isPublicHoliday,
  isBrandOperatingOnDate,
} from './dateUtils';

export interface GenerateRosterParams {
  year: number;
  month: number;
  employees: Employee[];
  brands: Brand[];
  requirements: BrandProcessRequirement[];
  allocations: ResourceAllocation[];
  leaves: LeaveOrCompOff[];
  holidays: PublicHoliday[];
}

export function generateMonthlyRoster(params: GenerateRosterParams): RosterEntry[] {
  const { year, month, employees, brands, requirements, allocations, leaves, holidays } = params;
  const daysInMonth = getDaysInMonth(year, month);

  // Quick lookup maps
  const brandMap = new Map<string, Brand>(brands.map((b) => [b.id, b]));
  const leaveMap = new Map<string, LeaveOrCompOff>();
  leaves.forEach((l) => {
    if (l.status === 'APPROVED') {
      leaveMap.set(`${l.employeeId}_${l.date}`, l);
    }
  });

  const empAllocationsMap = new Map<string, ResourceAllocation[]>();
  employees.forEach((emp) => {
    const allocs = allocations.filter((a) => a.employeeId === emp.id);
    empAllocationsMap.set(emp.id, allocs);
  });

  // Group requirements by brand
  const brandReqsMap = new Map<string, BrandProcessRequirement[]>();
  brands.forEach((b) => {
    brandReqsMap.set(b.id, requirements.filter((r) => r.brandId === b.id));
  });

  // Intermediate matrix: employeeId -> day (1..daysInMonth) -> RosterStatus
  const rosterGrid = new Map<string, Map<number, RosterStatus>>();
  employees.forEach((emp) => {
    rosterGrid.set(emp.id, new Map<number, RosterStatus>());
  });

  // Helper: check if any of the employee's brands/processes operate on a given date
  function doesEmployeeHaveOperatingBrand(empId: string, dateStr: string): boolean {
    const allocs = empAllocationsMap.get(empId) || [];
    for (const alloc of allocs) {
      const brand = brandMap.get(alloc.brandId);
      if (!brand) continue;
      const reqs = brandReqsMap.get(alloc.brandId) || [];
      const req = reqs.find((r) => r.processName === alloc.processName) || reqs[0];
      if (req) {
        const { isOperating } = isBrandOperatingOnDate(dateStr, brand, req, holidays);
        if (isOperating) return true;
      }
    }
    return false;
  }

  // PASS 1: Base Assignment, Leaves, Holidays, and Staggered Weekly Offs
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateStr(year, month, day);
    const dayOfWeek = getDayOfWeek(dateStr);
    const holiday = isPublicHoliday(dateStr, holidays);

    for (const emp of employees) {
      const empGrid = rosterGrid.get(emp.id)!;
      const leaveKey = `${emp.id}_${dateStr}`;
      const leave = leaveMap.get(leaveKey);

      // 1. Check Approved Leaves / Comp-Offs (Strict Hard Constraint)
      if (leave) {
        if (leave.type === 'COMP_OFF') {
          empGrid.set(day, 'COMP_OFF');
        } else {
          empGrid.set(day, 'LEAVE');
        }
        continue;
      }

      // 2. Check Public Holidays
      if (holiday) {
        // If employee has a brand that operates 365 days or doesn't close on public holidays,
        // and no staggered off is scheduled, they might be needed.
        const brandNeedsOperation = doesEmployeeHaveOperatingBrand(emp.id, dateStr);
        if (!brandNeedsOperation) {
          empGrid.set(day, 'PUBLIC_HOLIDAY');
          continue;
        }
      }

      // Default temporary status
      empGrid.set(day, 'WORKING');
    }
  }

  // PASS 1.5: Multi-employee Brand Weekly Off Staggering & Preferred Off Assignment
  // Partition days into weeks (1..7, 8..14, 15..21, 22..28, 29..end)
  const weekRanges: { start: number; end: number }[] = [
    { start: 1, end: Math.min(7, daysInMonth) },
    { start: 8, end: Math.min(14, daysInMonth) },
    { start: 15, end: Math.min(21, daysInMonth) },
    { start: 22, end: Math.min(28, daysInMonth) },
  ];
  if (daysInMonth > 28) {
    weekRanges.push({ start: 29, end: daysInMonth });
  }

  // Group employees by brand and process to stagger offs
  for (const brand of brands) {
    const reqs = brandReqsMap.get(brand.id) || [];
    for (const req of reqs) {
      // Find all employees allocated to this brand & process
      const assignedAllocs = allocations.filter(
        (a) => a.brandId === brand.id && a.processName === req.processName
      );
      const assignedEmpIds = Array.from(new Set(assignedAllocs.map((a) => a.employeeId)));

      if (assignedEmpIds.length > 1) {
        // Multi-employee process!
        // We must stagger weekly offs so that on every operating day, at least minStaffRequired agents work.
        for (const week of weekRanges) {
          // Track assigned off-days this week for this pool of employees
          const offDaysTaken = new Set<number>();

          assignedEmpIds.forEach((empId, index) => {
            const emp = employees.find((e) => e.id === empId);
            if (!emp) return;
            const empGrid = rosterGrid.get(empId)!;

            // Check if already has leave/comp-off in this week
            let alreadyHasOff = false;
            for (let d = week.start; d <= week.end; d++) {
              const status = empGrid.get(d);
              if (status === 'LEAVE' || status === 'COMP_OFF' || status === 'WEEKLY_OFF') {
                alreadyHasOff = true;
                break;
              }
            }

            if (!alreadyHasOff) {
              // Try employee's preferred day of week
              let chosenDay: number | null = null;
              for (let d = week.start; d <= week.end; d++) {
                const dateStr = formatDateStr(year, month, d);
                const dow = getDayOfWeek(dateStr);
                if (dow === emp.preferredWeekOffDay && !offDaysTaken.has(d)) {
                  chosenDay = d;
                  break;
                }
              }

              // If preferred day clashes with a co-worker or isn't available, pick another day
              if (!chosenDay) {
                // Find day where other agents are working and offDaysTaken does not have it
                for (let d = week.start; d <= week.end; d++) {
                  if (!offDaysTaken.has(d) && empGrid.get(d) === 'WORKING') {
                    chosenDay = d;
                    break;
                  }
                }
              }

              if (chosenDay) {
                empGrid.set(chosenDay, 'WEEKLY_OFF');
                offDaysTaken.add(chosenDay);
              }
            }
          });
        }
      }
    }
  }

  // Now assign weekly offs to single-brand and remaining employees
  for (const emp of employees) {
    const empGrid = rosterGrid.get(emp.id)!;

    for (const week of weekRanges) {
      let hasRestDay = false;
      for (let d = week.start; d <= week.end; d++) {
        const s = empGrid.get(d);
        if (s === 'WEEKLY_OFF' || s === 'LEAVE' || s === 'COMP_OFF' || s === 'PUBLIC_HOLIDAY') {
          hasRestDay = true;
          break;
        }
      }

      if (!hasRestDay) {
        // Find preferred day of week in this week range
        let candidateDay: number | null = null;
        for (let d = week.start; d <= week.end; d++) {
          const dateStr = formatDateStr(year, month, d);
          const dow = getDayOfWeek(dateStr);
          if (dow === emp.preferredWeekOffDay) {
            candidateDay = d;
            break;
          }
        }

        // If candidate day is valid, assign WEEKLY_OFF
        if (candidateDay && empGrid.get(candidateDay) === 'WORKING') {
          empGrid.set(candidateDay, 'WEEKLY_OFF');
        } else {
          // Fallback to Sunday or last day of range
          for (let d = week.start; d <= week.end; d++) {
            if (empGrid.get(d) === 'WORKING') {
              empGrid.set(d, 'WEEKLY_OFF');
              break;
            }
          }
        }
      }
    }
  }

  // PASS 2: Fairness, Consecutive Days Regulation (Max 6 consecutive working days)
  for (const emp of employees) {
    const empGrid = rosterGrid.get(emp.id)!;
    let consecutiveWorking = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const status = empGrid.get(day);
      if (status === 'WORKING') {
        consecutiveWorking++;
        if (consecutiveWorking > emp.maxWorkingDaysPerWeek) {
          // Check if employee can be given off today without leaving a critical gap
          // Or if this is a single agent on a 365-day brand, we still give them weekly off
          // so the operations validator can highlight the needed backup coverage!
          empGrid.set(day, 'WEEKLY_OFF');
          consecutiveWorking = 0;
        }
      } else {
        consecutiveWorking = 0;
      }
    }
  }

  // Build the final flat list of RosterEntries
  const entries: RosterEntry[] = [];
  for (const emp of employees) {
    const empGrid = rosterGrid.get(emp.id)!;
    const empAllocs = empAllocationsMap.get(emp.id) || [];
    const assignedBrandIds = Array.from(new Set(empAllocs.map((a) => a.brandId)));
    const assignedProcesses = Array.from(new Set(empAllocs.map((a) => a.processName as ProcessType)));

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDateStr(year, month, day);
      const status = empGrid.get(day) || 'WORKING';

      entries.push({
        id: `entry-${emp.id}-${dateStr}`,
        date: dateStr,
        employeeId: emp.id,
        status,
        assignedBrandIds,
        assignedProcesses,
        isManualOverride: false,
      });
    }
  }

  return entries;
}
