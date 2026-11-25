import {
  Employee,
  Pod,
  RosterEntry,
  ResourceAllocation,
  ProcessType,
  SuggestedBackup,
  Brand,
  BrandProcessRequirement,
  PublicHoliday,
} from '@/types/roster';
import { isBrandOperatingOnDate } from './dateUtils';

export interface RecommendBackupParams {
  date: string;
  brandId: string;
  processName: ProcessType;
  employees: Employee[];
  pods: Pod[];
  entries: RosterEntry[];
  allocations: ResourceAllocation[];
  excludeEmployeeIds?: string[];
}

export function findSuggestedBackups(params: RecommendBackupParams): SuggestedBackup[] {
  const {
    date,
    brandId,
    processName,
    employees,
    pods,
    entries,
    allocations,
    excludeEmployeeIds = [],
  } = params;

  const podMap = new Map<string, Pod>(pods.map((p) => [p.id, p]));
  const targetBrand = allocations.find((a) => a.brandId === brandId);
  const targetEmployee = targetBrand ? employees.find((e) => e.id === targetBrand.employeeId) : undefined;
  const targetPodId = targetEmployee ? targetEmployee.podId : undefined;

  // Filter out excluded employees (e.g. the one on leave)
  const candidates: {
    employee: Employee;
    podName: string;
    reason: string;
    matchScore: number;
  }[] = [];

  for (const emp of employees) {
    if (excludeEmployeeIds.includes(emp.id)) continue;

    // Must have the required skill
    const hasSkill = emp.skills.includes(processName);
    if (!hasSkill) continue;

    const pod = podMap.get(emp.podId);
    const podName = pod ? pod.name : 'Unknown Pod';
    const isSamePod = targetPodId ? emp.podId === targetPodId : false;

    // Find employee's roster entry on this date
    const entry = entries.find((e) => e.employeeId === emp.id && e.date === date);
    const status = entry ? entry.status : 'WORKING';

    let matchScore = 0;
    let reason = '';

    if (status === 'WEEKLY_OFF') {
      if (isSamePod) {
        matchScore = 95;
        reason = `Same Pod (${podName}), skilled in ${processName}, currently on Weekly Off (ideal for shift-swap or overtime).`;
      } else {
        matchScore = 75;
        reason = `Cross-pod (${podName}), skilled in ${processName}, currently on Weekly Off.`;
      }
    } else if (status === 'WORKING') {
      // Check current workload / allocation
      const currentAllocs = allocations.filter((a) => a.employeeId === emp.id);
      const totalAlloc = currentAllocs.reduce((sum, a) => sum + (a.allocationPercentage || 100), 0);

      if (totalAlloc < 100) {
        matchScore = isSamePod ? 85 : 65;
        reason = `Skilled in ${processName}, working with ${100 - totalAlloc}% spare capacity today.`;
      } else if (emp.role === 'Pod Lead' && isSamePod) {
        matchScore = 80;
        reason = `Pod Lead (${emp.name}) with multi-process expertise, available to provide supervisory bridge coverage.`;
      } else if (isSamePod) {
        matchScore = 60;
        reason = `Same Pod (${podName}), skilled in ${processName}, but already fully allocated (requires workload re-balancing).`;
      } else {
        matchScore = 40;
        reason = `Cross-pod agent with ${processName} skill, fully occupied with their primary brand.`;
      }
    } else {
      // On LEAVE, COMP_OFF, or PUBLIC_HOLIDAY
      continue;
    }

    candidates.push({
      employee: emp,
      podName,
      reason,
      matchScore,
    });
  }

  // Sort descending by matchScore
  candidates.sort((a, b) => b.matchScore - a.matchScore);

  return candidates.slice(0, 3).map((c) => ({
    employeeId: c.employee.id,
    employeeName: c.employee.name,
    podName: c.podName,
    reason: c.reason,
    matchScore: c.matchScore,
  }));
}

export interface ImpactAnalysisResult {
  date: string;
  affectedEmployee: Employee;
  affectedBrands: {
    brand: Brand;
    processes: ProcessType[];
    hasCoverageGap: boolean;
    requiredStaff: number;
    availableStaff: number;
    suggestedBackups: SuggestedBackup[];
  }[];
  summarySentence: string;
}

export function analyzeLeaveImpact(
  employeeId: string,
  dateStr: string,
  employees: Employee[],
  pods: Pod[],
  brands: Brand[],
  requirements: BrandProcessRequirement[],
  allocations: ResourceAllocation[],
  currentEntries: RosterEntry[],
  holidays: PublicHoliday[]
): ImpactAnalysisResult | null {
  const employee = employees.find((e) => e.id === employeeId);
  if (!employee) return null;

  const empAllocs = allocations.filter((a) => a.employeeId === employeeId);
  const affectedBrandIds = Array.from(new Set(empAllocs.map((a) => a.brandId)));

  const affectedBrandsDetails: ImpactAnalysisResult['affectedBrands'] = [];
  let totalGapsCount = 0;

  for (const brandId of affectedBrandIds) {
    const brand = brands.find((b) => b.id === brandId);
    if (!brand) continue;

    const brandReqs = requirements.filter((r) => r.brandId === brandId);
    const empBrandProcesses = empAllocs.filter((a) => a.brandId === brandId).map((a) => a.processName);

    for (const processName of empBrandProcesses) {
      const req = brandReqs.find((r) => r.processName === processName) || {
        id: `virtual-${brandId}-${processName}`,
        brandId,
        processName,
        minStaffRequired: 1,
      };

      const { isOperating } = isBrandOperatingOnDate(dateStr, brand, req, holidays);
      if (!isOperating) continue;

      // Count other employees working on this brand & process on this date
      const otherAllocs = allocations.filter(
        (a) => a.brandId === brandId && a.processName === processName && a.employeeId !== employeeId
      );

      let availableStaff = 0;
      otherAllocs.forEach((oa) => {
        const otherEntry = currentEntries.find((e) => e.employeeId === oa.employeeId && e.date === dateStr);
        if (otherEntry && otherEntry.status === 'WORKING') {
          availableStaff++;
        }
      });

      const hasCoverageGap = availableStaff < req.minStaffRequired;
      if (hasCoverageGap) totalGapsCount++;

      const backups = hasCoverageGap
        ? findSuggestedBackups({
            date: dateStr,
            brandId: brand.id,
            processName,
            employees,
            pods,
            entries: currentEntries,
            allocations,
            excludeEmployeeIds: [employeeId],
          })
        : [];

      affectedBrandsDetails.push({
        brand,
        processes: [processName],
        hasCoverageGap,
        requiredStaff: req.minStaffRequired,
        availableStaff,
        suggestedBackups: backups,
      });
    }
  }

  const summarySentence =
    totalGapsCount > 0
      ? `Removing ${employee.name} on ${dateStr} causes ${totalGapsCount} critical coverage gap(s) across ${affectedBrandIds.length} brand(s). Backup allocation recommended.`
      : `${employee.name} can be released on ${dateStr} without causing a coverage gap; remaining co-workers cover required minimum staffing.`;

  return {
    date: dateStr,
    affectedEmployee: employee,
    affectedBrands: affectedBrandsDetails,
    summarySentence,
  };
}
