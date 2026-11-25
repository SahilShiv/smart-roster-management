import {
  Brand,
  BrandProcessRequirement,
  Employee,
  PublicHoliday,
  RosterEntry,
  SchedulingConflict,
  KPISummary,
} from '@/types/roster';
import { getDaysInMonth, formatDateStr, isBrandOperatingOnDate } from './dateUtils';

export function calculateKPISummary(
  year: number,
  month: number,
  employees: Employee[],
  brands: Brand[],
  requirements: BrandProcessRequirement[],
  entries: RosterEntry[],
  conflicts: SchedulingConflict[],
  holidays: PublicHoliday[]
): KPISummary {
  const daysInMonth = getDaysInMonth(year, month);
  let totalOperatingDemandSlots = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = formatDateStr(year, month, day);
    for (const brand of brands) {
      const brandReqs = requirements.filter((r) => r.brandId === brand.id);
      for (const req of brandReqs) {
        const { isOperating } = isBrandOperatingOnDate(dateStr, brand, req, holidays);
        if (isOperating) {
          totalOperatingDemandSlots += req.minStaffRequired;
        }
      }
    }
  }

  const criticalGapsCount = conflicts.filter((c) => c.severity === 'CRITICAL_COVERAGE_GAP').length;
  const ruleViolationsCount = conflicts.filter((c) => c.severity === 'RULE_VIOLATION').length;
  const preferenceWarningsCount = conflicts.filter((c) => c.severity === 'PREFERENCE_WARNING').length;

  const totalWorkingShifts = entries.filter((e) => e.status === 'WORKING').length;
  const totalLeavesCount = entries.filter((e) => e.status === 'LEAVE' || e.status === 'COMP_OFF').length;

  // Coverage health: 100 - (critical gaps / total demand slots * 100)
  const healthRatio = totalOperatingDemandSlots > 0
    ? Math.max(0, Math.min(100, Math.round(((totalOperatingDemandSlots - criticalGapsCount) / totalOperatingDemandSlots) * 100)))
    : 100;

  return {
    totalEmployees: employees.length,
    totalBrands: brands.length,
    coverageHealthPercent: healthRatio,
    criticalGapsCount,
    ruleViolationsCount,
    preferenceWarningsCount,
    totalWorkingShifts,
    totalLeavesCount,
  };
}
