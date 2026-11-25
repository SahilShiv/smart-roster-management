'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Pod,
  Employee,
  Brand,
  BrandProcessRequirement,
  ResourceAllocation,
  LeaveOrCompOff,
  PublicHoliday,
  RosterEntry,
  SchedulingConflict,
  KPISummary,
  RosterStatus,
} from '@/types/roster';
import {
  initialPods,
  initialEmployees,
  initialBrands,
  initialRequirements,
  initialAllocations,
  initialLeaves,
  initialHolidays,
  SEED_YEAR,
  SEED_MONTH,
} from '@/data/seedData';
import { generateMonthlyRoster } from '@/lib/scheduler/generator';
import { validateRoster } from '@/lib/scheduler/validator';
import { calculateKPISummary } from '@/lib/scheduler/kpi';
import { analyzeLeaveImpact, ImpactAnalysisResult } from '@/lib/scheduler/impactAnalyzer';
import ToastContainer, { ToastMessage } from '@/components/Toast';

export type TabView =
  | 'company'
  | 'pod'
  | 'brand'
  | 'process'
  | 'employee'
  | 'config';

export type QuickFilterType = 'all' | 'gaps' | 'leaves' | 'leads';

interface RosterContextType {
  // State
  year: number;
  month: number;
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  requirements: BrandProcessRequirement[];
  allocations: ResourceAllocation[];
  leaves: LeaveOrCompOff[];
  holidays: PublicHoliday[];
  entries: RosterEntry[];
  conflicts: SchedulingConflict[];
  kpis: KPISummary;
  isGenerating: boolean;
  isHydrated: boolean;

  // View & Filter State
  activeTab: TabView;
  filterPodId: string;
  filterSeverity: string;
  searchQuery: string;
  quickFilter: QuickFilterType;
  selectedDate: string | null;
  selectedEmployeeId: string | null;
  activeConflictDrawer: SchedulingConflict | null;
  impactModalData: ImpactAnalysisResult | null;
  editingEntry: RosterEntry | null;
  docsModalOpen: boolean;

  // Setters
  setActiveTab: (tab: TabView) => void;
  setFilterPodId: (id: string) => void;
  setFilterSeverity: (sev: string) => void;
  setSearchQuery: (query: string) => void;
  setQuickFilter: (qf: QuickFilterType) => void;
  setSelectedDate: (d: string | null) => void;
  setSelectedEmployeeId: (id: string | null) => void;
  setActiveConflictDrawer: (conflict: SchedulingConflict | null) => void;
  setImpactModalData: (data: ImpactAnalysisResult | null) => void;
  setEditingEntry: (entry: RosterEntry | null) => void;
  setDocsModalOpen: (open: boolean) => void;

  // Actions
  setYearAndMonth: (year: number, month: number) => void;
  generateRosterAction: (targetYear?: number, targetMonth?: number) => void;
  updateEntryStatus: (entryId: string, newStatus: RosterStatus, notes?: string) => void;
  assignBackup: (conflictId: string, backupEmployeeId: string) => void;
  simulateSuddenLeave: (targetEmpId?: string, targetDate?: string) => void;
  resetToSeed: () => void;
  notify: (title: string, message?: string, type?: ToastMessage['type']) => void;

  // CRUD for Configuration Manager
  addEmployee: (emp: Employee) => void;
  updateEmployee: (emp: Employee) => void;
  deleteEmployee: (id: string) => void;

  addBrand: (brand: Brand) => void;
  updateBrand: (brand: Brand) => void;
  deleteBrand: (id: string) => void;

  addRequirement: (req: BrandProcessRequirement) => void;
  updateRequirement: (req: BrandProcessRequirement) => void;
  deleteRequirement: (id: string) => void;

  addAllocation: (alloc: ResourceAllocation) => void;
  updateAllocation: (alloc: ResourceAllocation) => void;
  deleteAllocation: (id: string) => void;

  addLeave: (leave: LeaveOrCompOff) => void;
  deleteLeave: (id: string) => void;

  addHoliday: (holiday: PublicHoliday) => void;
  deleteHoliday: (id: string) => void;
}

const RosterContext = createContext<RosterContextType | undefined>(undefined);

const STORAGE_KEY = 'smart_roster_system_state_v2';

export function RosterProvider({ children }: { children: React.ReactNode }) {
  const [year, setYear] = useState<number>(SEED_YEAR);
  const [month, setMonth] = useState<number>(SEED_MONTH);

  const [pods, setPods] = useState<Pod[]>(initialPods);
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [brands, setBrands] = useState<Brand[]>(initialBrands);
  const [requirements, setRequirements] = useState<BrandProcessRequirement[]>(initialRequirements);
  const [allocations, setAllocations] = useState<ResourceAllocation[]>(initialAllocations);
  const [leaves, setLeaves] = useState<LeaveOrCompOff[]>(initialLeaves);
  const [holidays, setHolidays] = useState<PublicHoliday[]>(initialHolidays);

  const [entries, setEntries] = useState<RosterEntry[]>([]);
  const [conflicts, setConflicts] = useState<SchedulingConflict[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  // Filters & navigation
  const [activeTab, setActiveTab] = useState<TabView>('company');
  const [filterPodId, setFilterPodId] = useState<string>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickFilter, setQuickFilter] = useState<QuickFilterType>('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [activeConflictDrawer, setActiveConflictDrawer] = useState<SchedulingConflict | null>(null);
  const [impactModalData, setImpactModalData] = useState<ImpactAnalysisResult | null>(null);
  const [editingEntry, setEditingEntry] = useState<RosterEntry | null>(null);
  const [docsModalOpen, setDocsModalOpen] = useState<boolean>(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((title: string, message?: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Recalculate conflicts and KPIs from current state
  const recomputeValidation = useCallback(
    (
      currentEntries: RosterEntry[],
      curYear = year,
      curMonth = month,
      curEmps = employees,
      curPods = pods,
      curBrands = brands,
      curReqs = requirements,
      curAllocs = allocations,
      curHols = holidays
    ) => {
      const detectedConflicts = validateRoster({
        year: curYear,
        month: curMonth,
        entries: currentEntries,
        employees: curEmps,
        pods: curPods,
        brands: curBrands,
        requirements: curReqs,
        allocations: curAllocs,
        holidays: curHols,
      });
      setConflicts(detectedConflicts);
      return detectedConflicts;
    },
    [year, month, employees, pods, brands, requirements, allocations, holidays]
  );

  // Generate complete roster
  const generateRosterAction = useCallback(
    (targetYear = year, targetMonth = month) => {
      setIsGenerating(true);
      try {
        const generated = generateMonthlyRoster({
          year: targetYear,
          month: targetMonth,
          employees,
          brands,
          requirements,
          allocations,
          leaves,
          holidays,
        });
        setEntries(generated);
        recomputeValidation(generated, targetYear, targetMonth);
        notify('Roster Recalculated', `All ${employees.length} employee shifts aligned to brand coverage rules.`, 'success');
      } finally {
        setIsGenerating(false);
      }
    },
    [year, month, employees, brands, requirements, allocations, leaves, holidays, recomputeValidation, notify]
  );

  // Hydrate from localStorage or initialize with seed
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.entries && parsed.entries.length > 0) {
          setYear(parsed.year || SEED_YEAR);
          setMonth(parsed.month || SEED_MONTH);
          setPods(parsed.pods || initialPods);
          setEmployees(parsed.employees || initialEmployees);
          setBrands(parsed.brands || initialBrands);
          setRequirements(parsed.requirements || initialRequirements);
          setAllocations(parsed.allocations || initialAllocations);
          setLeaves(parsed.leaves || initialLeaves);
          setHolidays(parsed.holidays || initialHolidays);
          setEntries(parsed.entries);
          setConflicts(parsed.conflicts || []);
          setIsHydrated(true);
          return;
        }
      }
    } catch {
      // LocalStorage not available or parse failed
    }

    // Default initialization
    const generated = generateMonthlyRoster({
      year: SEED_YEAR,
      month: SEED_MONTH,
      employees: initialEmployees,
      brands: initialBrands,
      requirements: initialRequirements,
      allocations: initialAllocations,
      leaves: initialLeaves,
      holidays: initialHolidays,
    });
    const initConflicts = validateRoster({
      year: SEED_YEAR,
      month: SEED_MONTH,
      entries: generated,
      employees: initialEmployees,
      pods: initialPods,
      brands: initialBrands,
      requirements: initialRequirements,
      allocations: initialAllocations,
      holidays: initialHolidays,
    });
    setEntries(generated);
    setConflicts(initConflicts);
    setIsHydrated(true);
  }, []);

  // Persist state to localStorage on changes
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          year,
          month,
          pods,
          employees,
          brands,
          requirements,
          allocations,
          leaves,
          holidays,
          entries,
          conflicts,
        })
      );
    } catch {
      // LocalStorage write failed or exceeded quota
    }
  }, [
    isHydrated,
    year,
    month,
    pods,
    employees,
    brands,
    requirements,
    allocations,
    leaves,
    holidays,
    entries,
    conflicts,
  ]);

  // Compute live KPIs
  const kpis: KPISummary = useMemo(() => {
    return calculateKPISummary(
      year,
      month,
      employees,
      brands,
      requirements,
      entries,
      conflicts,
      holidays
    );
  }, [year, month, employees, brands, requirements, entries, conflicts, holidays]);

  // Actions
  const setYearAndMonth = (y: number, m: number) => {
    setYear(y);
    setMonth(m);
    generateRosterAction(y, m);
  };

  const updateEntryStatus = useCallback(
    (entryId: string, newStatus: RosterStatus, notes?: string) => {
      setEntries((prev) => {
        const next = prev.map((entry) => {
          if (entry.id === entryId) {
            return {
              ...entry,
              status: newStatus,
              isManualOverride: true,
              notes: notes || entry.notes,
            };
          }
          return entry;
        });
        recomputeValidation(next);
        return next;
      });
      setEditingEntry(null);
      notify('Shift Status Updated', `Shift set to ${newStatus.replace('_', ' ')}. Roster re-validated.`, 'info');
    },
    [recomputeValidation, notify]
  );

  const assignBackup = useCallback(
    (conflictId: string, backupEmployeeId: string) => {
      const conflict = conflicts.find((c) => c.id === conflictId);
      if (!conflict) return;

      const { date, brandId, processName } = conflict;
      const backupEmp = employees.find((e) => e.id === backupEmployeeId);

      setEntries((prev) => {
        const next = prev.map((entry) => {
          if (entry.employeeId === backupEmployeeId && entry.date === date) {
            const currentBrands = new Set(entry.assignedBrandIds);
            const currentProcesses = new Set(entry.assignedProcesses);
            if (brandId) currentBrands.add(brandId);
            if (processName) currentProcesses.add(processName);

            return {
              ...entry,
              status: 'WORKING' as RosterStatus,
              isManualOverride: true,
              assignedBrandIds: Array.from(currentBrands),
              assignedProcesses: Array.from(currentProcesses),
              notes: `Assigned as emergency backup for ${conflict.brandName || 'brand'} (${processName})`,
            };
          }
          return entry;
        });

        recomputeValidation(next);
        return next;
      });

      // Close drawers
      setActiveConflictDrawer(null);
      notify(
        'Backup Assigned',
        `${backupEmp?.name || 'Staff'} assigned to ${conflict.brandName || 'brand'} (${processName}). Coverage restored.`,
        'success'
      );
    },
    [conflicts, employees, recomputeValidation, notify]
  );

  const simulateSuddenLeave = useCallback(
    (targetEmpId = 'emp-4', targetDate = `${year}-${String(month).padStart(2, '0')}-15`) => {
      const employee = employees.find((e) => e.id === targetEmpId) || employees[0];

      // Mark on sudden leave in roster entries
      const nextEntries = entries.map((entry) => {
        if (entry.employeeId === employee.id && entry.date === targetDate) {
          return {
            ...entry,
            status: 'LEAVE' as RosterStatus,
            isManualOverride: true,
            notes: 'Sudden Emergency Medical Leave (Simulation)',
          };
        }
        return entry;
      });

      // Also add to leaves array
      const newLeave: LeaveOrCompOff = {
        id: `leave-sim-${Date.now()}`,
        employeeId: employee.id,
        date: targetDate,
        type: 'SICK_LEAVE',
        status: 'APPROVED',
      };
      setLeaves((prev) => [...prev.filter((l) => !(l.employeeId === employee.id && l.date === targetDate)), newLeave]);

      setEntries(nextEntries);
      const nextConflicts = recomputeValidation(nextEntries);

      // Perform Impact Analysis
      const impact = analyzeLeaveImpact(
        employee.id,
        targetDate,
        employees,
        pods,
        brands,
        requirements,
        allocations,
        nextEntries,
        holidays
      );

      if (impact) {
        setImpactModalData(impact);
      }

      const matchingGap = nextConflicts.find(
        (c) => c.date === targetDate && c.severity === 'CRITICAL_COVERAGE_GAP'
      );
      if (matchingGap) {
        setActiveConflictDrawer(matchingGap);
      }

      notify(
        'Sudden Leave Simulated',
        `${employee.name} placed on emergency leave on ${targetDate}. Impact calculated.`,
        'warning'
      );
    },
    [year, month, employees, entries, pods, brands, requirements, allocations, holidays, recomputeValidation, notify]
  );

  const resetToSeed = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}

    setYear(SEED_YEAR);
    setMonth(SEED_MONTH);
    setPods(initialPods);
    setEmployees(initialEmployees);
    setBrands(initialBrands);
    setRequirements(initialRequirements);
    setAllocations(initialAllocations);
    setLeaves(initialLeaves);
    setHolidays(initialHolidays);

    const generated = generateMonthlyRoster({
      year: SEED_YEAR,
      month: SEED_MONTH,
      employees: initialEmployees,
      brands: initialBrands,
      requirements: initialRequirements,
      allocations: initialAllocations,
      leaves: initialLeaves,
      holidays: initialHolidays,
    });
    const initConflicts = validateRoster({
      year: SEED_YEAR,
      month: SEED_MONTH,
      entries: generated,
      employees: initialEmployees,
      pods: initialPods,
      brands: initialBrands,
      requirements: initialRequirements,
      allocations: initialAllocations,
      holidays: initialHolidays,
    });

    setEntries(generated);
    setConflicts(initConflicts);
    setActiveConflictDrawer(null);
    setImpactModalData(null);
    setEditingEntry(null);
    notify('Reset Complete', 'Restored to clean Indian D2C sample dataset.', 'info');
  }, [notify]);

  // CRUD for Configuration Manager
  const addEmployee = (emp: Employee) => {
    setEmployees((prev) => [...prev, emp]);
    generateRosterAction();
    notify('Employee Added', `${emp.name} added to ${pods.find((p) => p.id === emp.podId)?.name || 'Pod'}`, 'success');
  };
  const updateEmployee = (emp: Employee) => {
    setEmployees((prev) => prev.map((e) => (e.id === emp.id ? emp : e)));
    generateRosterAction();
  };
  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
    generateRosterAction();
    notify('Employee Removed', 'Employee removed and shifts cleared.', 'info');
  };

  const addBrand = (brand: Brand) => {
    setBrands((prev) => [...prev, brand]);
    generateRosterAction();
    notify('Brand Created', `${brand.name} added with ${brand.operatingCalendarType} calendar.`, 'success');
  };
  const updateBrand = (brand: Brand) => {
    setBrands((prev) => prev.map((b) => (b.id === brand.id ? brand : b)));
    generateRosterAction();
  };
  const deleteBrand = (id: string) => {
    setBrands((prev) => prev.filter((b) => b.id !== id));
    generateRosterAction();
  };

  const addRequirement = (req: BrandProcessRequirement) => {
    setRequirements((prev) => [...prev, req]);
    recomputeValidation(entries);
    notify('Process Rule Added', `Minimum ${req.minStaffRequired} staff required for ${req.processName}.`, 'success');
  };
  const updateRequirement = (req: BrandProcessRequirement) => {
    setRequirements((prev) => prev.map((r) => (r.id === req.id ? req : r)));
    recomputeValidation(entries);
  };
  const deleteRequirement = (id: string) => {
    setRequirements((prev) => prev.filter((r) => r.id !== id));
    recomputeValidation(entries);
  };

  const addAllocation = (alloc: ResourceAllocation) => {
    setAllocations((prev) => [...prev, alloc]);
    recomputeValidation(entries);
    notify('Allocation Saved', 'Resource mapping updated.', 'success');
  };
  const updateAllocation = (alloc: ResourceAllocation) => {
    setAllocations((prev) => prev.map((a) => (a.id === alloc.id ? alloc : a)));
    recomputeValidation(entries);
  };
  const deleteAllocation = (id: string) => {
    setAllocations((prev) => prev.filter((a) => a.id !== id));
    recomputeValidation(entries);
  };

  const addLeave = (leave: LeaveOrCompOff) => {
    setLeaves((prev) => [...prev, leave]);
    setEntries((prev) => {
      const next = prev.map((entry) => {
        if (entry.employeeId === leave.employeeId && entry.date === leave.date) {
          return {
            ...entry,
            status: (leave.type === 'COMP_OFF' ? 'COMP_OFF' : 'LEAVE') as RosterStatus,
            isManualOverride: true,
          };
        }
        return entry;
      });
      recomputeValidation(next);
      return next;
    });
    notify('Leave Logged', `Approved ${leave.type.replace('_', ' ')} on ${leave.date}.`, 'info');
  };
  const deleteLeave = (id: string) => {
    setLeaves((prev) => prev.filter((l) => l.id !== id));
    generateRosterAction();
  };

  const addHoliday = (holiday: PublicHoliday) => {
    setHolidays((prev) => [...prev, holiday]);
    generateRosterAction();
    notify('Public Holiday Declared', `${holiday.name} on ${holiday.date}`, 'info');
  };
  const deleteHoliday = (id: string) => {
    setHolidays((prev) => prev.filter((h) => h.id !== id));
    generateRosterAction();
  };

  return (
    <RosterContext.Provider
      value={{
        year,
        month,
        pods,
        employees,
        brands,
        requirements,
        allocations,
        leaves,
        holidays,
        entries,
        conflicts,
        kpis,
        isGenerating,
        isHydrated,

        activeTab,
        filterPodId,
        filterSeverity,
        searchQuery,
        quickFilter,
        selectedDate,
        selectedEmployeeId,
        activeConflictDrawer,
        impactModalData,
        editingEntry,
        docsModalOpen,

        setActiveTab,
        setFilterPodId,
        setFilterSeverity,
        setSearchQuery,
        setQuickFilter,
        setSelectedDate,
        setSelectedEmployeeId,
        setActiveConflictDrawer,
        setImpactModalData,
        setEditingEntry,
        setDocsModalOpen,

        setYearAndMonth,
        generateRosterAction,
        updateEntryStatus,
        assignBackup,
        simulateSuddenLeave,
        resetToSeed,
        notify,

        addEmployee,
        updateEmployee,
        deleteEmployee,
        addBrand,
        updateBrand,
        deleteBrand,
        addRequirement,
        updateRequirement,
        deleteRequirement,
        addAllocation,
        updateAllocation,
        deleteAllocation,
        addLeave,
        deleteLeave,
        addHoliday,
        deleteHoliday,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </RosterContext.Provider>
  );
}

export function useRoster() {
  const context = useContext(RosterContext);
  if (!context) {
    throw new Error('useRoster must be used within a RosterProvider');
  }
  return context;
}
