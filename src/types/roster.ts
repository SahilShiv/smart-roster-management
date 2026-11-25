export type ProcessType = 'CS' | 'ACC' | 'NDR' | 'Retention';

export type OperatingCalendarType = 
  | '365_DAYS' 
  | 'NO_PUBLIC_HOLIDAYS' 
  | 'NO_SUNDAYS_AND_HOLIDAYS';

export type EmployeeRole = 'Pod Lead' | 'Agent';

export type LeaveType = 'PLANNED_LEAVE' | 'COMP_OFF' | 'SICK_LEAVE';
export type LeaveStatus = 'APPROVED' | 'PENDING';

export type RosterStatus = 
  | 'WORKING' 
  | 'WEEKLY_OFF' 
  | 'PUBLIC_HOLIDAY' 
  | 'LEAVE' 
  | 'COMP_OFF';

export type ConflictSeverity = 
  | 'CRITICAL_COVERAGE_GAP' 
  | 'RULE_VIOLATION' 
  | 'PREFERENCE_WARNING';

export interface Pod {
  id: string;
  name: string;
  podLeadId: string;
}

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  podId: string;
  skills: ProcessType[];
  preferredWeekOffDay: number; // 0-6 (0=Sunday, 1=Monday, ..., 6=Saturday)
  maxWorkingDaysPerWeek: number; // default 6
}

export interface Brand {
  id: string;
  name: string;
  podId: string;
  operatingCalendarType: OperatingCalendarType;
}

export interface BrandProcessRequirement {
  id: string;
  brandId: string;
  processName: ProcessType;
  minStaffRequired: number; // e.g. 1 or 2
  overrideCalendarType?: OperatingCalendarType;
}

export interface ResourceAllocation {
  id: string;
  employeeId: string;
  brandId: string;
  processName: ProcessType;
  allocationPercentage: number; // e.g. 100, 50
}

export interface LeaveOrCompOff {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  type: LeaveType;
  status: LeaveStatus;
}

export interface PublicHoliday {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
}

export interface RosterEntry {
  id: string;
  date: string; // YYYY-MM-DD
  employeeId: string;
  status: RosterStatus;
  assignedBrandIds: string[];
  assignedProcesses: ProcessType[];
  isManualOverride: boolean;
  notes?: string;
}

export interface SuggestedBackup {
  employeeId: string;
  employeeName: string;
  podName: string;
  reason: string;
  matchScore: number; // 1-100 score based on same pod, process skill match, availability
}

export interface SchedulingConflict {
  id: string;
  date: string; // YYYY-MM-DD
  severity: ConflictSeverity;
  brandId?: string;
  brandName?: string;
  processName?: ProcessType;
  employeeId?: string;
  employeeName?: string;
  explanation: string;
  suggestedBackups: SuggestedBackup[];
}

export interface MonthRosterState {
  year: number;
  month: number; // 1-12
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  requirements: BrandProcessRequirement[];
  allocations: ResourceAllocation[];
  leaves: LeaveOrCompOff[];
  holidays: PublicHoliday[];
  entries: RosterEntry[];
  conflicts: SchedulingConflict[];
  generatedAt?: string;
}

export interface KPISummary {
  totalEmployees: number;
  totalBrands: number;
  coverageHealthPercent: number;
  criticalGapsCount: number;
  ruleViolationsCount: number;
  preferenceWarningsCount: number;
  totalWorkingShifts: number;
  totalLeavesCount: number;
}
