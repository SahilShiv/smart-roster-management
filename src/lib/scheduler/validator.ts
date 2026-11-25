import {
  Employee,
  Pod,
  Brand,
  BrandProcessRequirement,
  ResourceAllocation,
  PublicHoliday,
  RosterEntry,
  SchedulingConflict,
} from '@/types/roster';
import {
  getDaysInMonth,
  formatDateStr,
  getDayOfWeek,
  getDayName,
  isBrandOperatingOnDate,
  DAY_NAMES,
} from './dateUtils';
import { findSuggestedBackups } from './impactAnalyzer';

export interface ValidateRosterParams {
  year: number;
  month: number;
  entries: RosterEntry[];
  employees: Employee[];
  pods: Pod[];
  brands: Brand[];
  requirements: BrandProcessRequirement[];
  allocations: ResourceAllocation[];
  holidays: PublicHoliday[];
}

export function validateRoster(params: ValidateRosterParams): SchedulingConflict[] {
  const {
    year,
    month,
    entries,
    employees,
    pods,
    brands,
    requirements,
    allocations,
    holidays,
  } = params;

  const conflicts: SchedulingConflict[] = [];
  const daysInMonth = getDaysInMonth(year, month);

  const brandMap = new Map<string, Brand>(brands.map((b) => [b.id, b]));
  const empMap = new Map<string, Employee>(employees.map((e) => [e.id, e]));

  // Index entries by `date_empId`
  const entryIndex = new Map<string, RosterEntry>();
  entries.forEach((e) => {
    entryIndex.set(`${e.date}_${e.employeeId}`, e);
  });

  // Group allocations by brand & process
  const allocsByBrandProcess = new Map<string, ResourceAllocation[]>();
  allocations.forEach((a) => {
    const key = `${a.brandId}_${a.processName}`;
    const list = allocsByBrandProcess.get(key) || [];
    list.push(a);
    allocsByBrandProcess.set(key, list);
  });

  // 1. DAY-BY-DAY BRAND PROCESS COVERAGE CHECK (Critical Coverage Gaps)
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateStr(year, month, day);
    const dayName = getDayName(dateStr);

    for (const brand of brands) {
      const brandReqs = requirements.filter((r) => r.brandId === brand.id);

      for (const req of brandReqs) {
        const { isOperating, reason } = isBrandOperatingOnDate(dateStr, brand, req, holidays);
        if (!isOperating) continue;

        // Find employees assigned to this brand and process
        const key = `${brand.id}_${req.processName}`;
        const relevantAllocs = allocsByBrandProcess.get(key) || [];
        const candidateEmpIds = Array.from(new Set(relevantAllocs.map((a) => a.employeeId)));

        // Count how many are actively WORKING today
        let workingCount = 0;
        const absentAssignedEmpNames: string[] = [];

        candidateEmpIds.forEach((empId) => {
          const entry = entryIndex.get(`${dateStr}_${empId}`);
          if (entry && entry.status === 'WORKING') {
            workingCount++;
          } else {
            const emp = empMap.get(empId);
            if (emp) {
              const statusLabel = entry ? entry.status.replace('_', ' ') : 'OFF';
              absentAssignedEmpNames.push(`${emp.name} (${statusLabel})`);
            }
          }
        });

        if (workingCount < req.minStaffRequired) {
          const gapSize = req.minStaffRequired - workingCount;
          const assignedEmp = candidateEmpIds.length === 1 ? empMap.get(candidateEmpIds[0]) : undefined;

          // Search smart backups
          const backups = findSuggestedBackups({
            date: dateStr,
            brandId: brand.id,
            processName: req.processName,
            employees,
            pods,
            entries,
            allocations,
            excludeEmployeeIds: candidateEmpIds,
          });

          let explanation = `Brand '${brand.name}' (${req.processName}) requires ${req.minStaffRequired} agent(s) on ${dayName}, ${dateStr} (${reason}), but only ${workingCount} active agent is present (Shortfall: ${gapSize}).`;
          if (absentAssignedEmpNames.length > 0) {
            explanation += ` Assigned staff unavailable: ${absentAssignedEmpNames.join(', ')}.`;
          }

          conflicts.push({
            id: `gap-${brand.id}-${req.processName}-${dateStr}`,
            date: dateStr,
            severity: 'CRITICAL_COVERAGE_GAP',
            brandId: brand.id,
            brandName: brand.name,
            processName: req.processName,
            employeeId: assignedEmp?.id,
            employeeName: assignedEmp?.name,
            explanation,
            suggestedBackups: backups,
          });
        }
      }
    }
  }

  // 2. EMPLOYEE LABOR CONSTRAINTS (Max Consecutive Working Days Rule Violations)
  for (const emp of employees) {
    let consecutiveCount = 0;
    let streakStartDateStr = '';

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDateStr(year, month, day);
      const entry = entryIndex.get(`${dateStr}_${emp.id}`);

      if (entry && entry.status === 'WORKING') {
        if (consecutiveCount === 0) streakStartDateStr = dateStr;
        consecutiveCount++;

        if (consecutiveCount > emp.maxWorkingDaysPerWeek) {
          conflicts.push({
            id: `rule-consec-${emp.id}-${dateStr}`,
            date: dateStr,
            severity: 'RULE_VIOLATION',
            employeeId: emp.id,
            employeeName: emp.name,
            explanation: `${emp.name} is scheduled to work ${consecutiveCount} consecutive days (since ${streakStartDateStr}), violating the labor policy maximum of ${emp.maxWorkingDaysPerWeek} consecutive days without a rest day.`,
            suggestedBackups: [],
          });
        }
      } else {
        consecutiveCount = 0;
      }
    }
  }

  // 3. EMPLOYEE SOFT PREFERENCE WARNINGS (Preferred Week Off Overridden)
  for (const emp of employees) {
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDateStr(year, month, day);
      const dow = getDayOfWeek(dateStr);

      if (dow === emp.preferredWeekOffDay) {
        const entry = entryIndex.get(`${dateStr}_${emp.id}`);
        if (entry && entry.status === 'WORKING') {
          // Employee worked on their preferred off-day
          const empAllocs = allocations.filter((a) => a.employeeId === emp.id);
          const brandNames = Array.from(
            new Set(empAllocs.map((a) => brandMap.get(a.brandId)?.name || 'client'))
          ).join(', ');

          conflicts.push({
            id: `pref-${emp.id}-${dateStr}`,
            date: dateStr,
            severity: 'PREFERENCE_WARNING',
            employeeId: emp.id,
            employeeName: emp.name,
            explanation: `${emp.name} requested preferred weekly-off on ${DAY_NAMES[emp.preferredWeekOffDay]}, but was scheduled to WORK on ${dateStr} to satisfy client coverage for ${brandNames || 'active operations'}.`,
            suggestedBackups: [],
          });
        }
      }
    }
  }

  // Sort: CRITICAL_COVERAGE_GAP first, then RULE_VIOLATION, then PREFERENCE_WARNING
  const severityRank = {
    CRITICAL_COVERAGE_GAP: 1,
    RULE_VIOLATION: 2,
    PREFERENCE_WARNING: 3,
  };

  return conflicts.sort((a, b) => {
    const rankDiff = severityRank[a.severity] - severityRank[b.severity];
    if (rankDiff !== 0) return rankDiff;
    return a.date.localeCompare(b.date);
  });
}
