import {
  Pod,
  Employee,
  Brand,
  BrandProcessRequirement,
  ResourceAllocation,
  LeaveOrCompOff,
  PublicHoliday,
} from '@/types/roster';

export const SEED_YEAR = 2026;
export const SEED_MONTH = 11; // November 2026

export const initialPods: Pod[] = [
  { id: 'pod-1', name: 'Pod Alpha (Beauty & Wellness)', podLeadId: 'emp-1' },
  { id: 'pod-2', name: 'Pod Beta (Health & Nutrition)', podLeadId: 'emp-9' },
  { id: 'pod-3', name: 'Pod Gamma (Food & Beverage)', podLeadId: 'emp-17' },
  { id: 'pod-4', name: 'Pod Delta (Fashion & Lifestyle)', podLeadId: 'emp-25' },
];

export const initialEmployees: Employee[] = [
  // Pod Alpha (emp-1 to emp-8)
  { id: 'emp-1', name: 'Aarav Sharma', role: 'Pod Lead', podId: 'pod-1', skills: ['CS', 'ACC', 'NDR', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-2', name: 'Ishita Sen', role: 'Agent', podId: 'pod-1', skills: ['CS', 'ACC', 'NDR'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-3', name: 'Rohan Mehra', role: 'Agent', podId: 'pod-1', skills: ['CS', 'ACC'], preferredWeekOffDay: 6, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-4', name: 'Rahul Sharma', role: 'Agent', podId: 'pod-1', skills: ['CS', 'NDR'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-5', name: 'Kavya Nair', role: 'Agent', podId: 'pod-1', skills: ['CS', 'Retention'], preferredWeekOffDay: 1, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-6', name: 'Tanvi Joshi', role: 'Agent', podId: 'pod-1', skills: ['ACC', 'CS'], preferredWeekOffDay: 2, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-7', name: 'Aditya Kulkarni', role: 'Agent', podId: 'pod-1', skills: ['NDR', 'ACC'], preferredWeekOffDay: 3, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-8', name: 'Sneha Deshmukh', role: 'Agent', podId: 'pod-1', skills: ['CS', 'ACC', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },

  // Pod Beta (emp-9 to emp-16)
  { id: 'emp-9', name: 'Neha Patel', role: 'Pod Lead', podId: 'pod-2', skills: ['CS', 'ACC', 'NDR', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-10', name: 'Devendra Gupta', role: 'Agent', podId: 'pod-2', skills: ['CS', 'ACC', 'NDR'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-11', name: 'Pooja Hegde', role: 'Agent', podId: 'pod-2', skills: ['CS', 'ACC'], preferredWeekOffDay: 6, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-12', name: 'Manish Pandey', role: 'Agent', podId: 'pod-2', skills: ['CS', 'NDR', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-13', name: 'Siddharth Roy', role: 'Agent', podId: 'pod-2', skills: ['CS', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-14', name: 'Ankita Ghosh', role: 'Agent', podId: 'pod-2', skills: ['CS', 'ACC'], preferredWeekOffDay: 1, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-15', name: 'Varun Dhawan', role: 'Agent', podId: 'pod-2', skills: ['ACC', 'NDR'], preferredWeekOffDay: 2, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-16', name: 'Kriti Verma', role: 'Agent', podId: 'pod-2', skills: ['ACC', 'Retention', 'CS'], preferredWeekOffDay: 4, maxWorkingDaysPerWeek: 6 },

  // Pod Gamma (emp-17 to emp-24)
  { id: 'emp-17', name: 'Vikramaditya Rao', role: 'Pod Lead', podId: 'pod-3', skills: ['CS', 'ACC', 'NDR', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-18', name: 'Ritu Singhal', role: 'Agent', podId: 'pod-3', skills: ['CS', 'ACC', 'NDR'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-19', name: 'Kunal Kapoor', role: 'Agent', podId: 'pod-3', skills: ['CS', 'ACC'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-20', name: 'Megha Mittal', role: 'Agent', podId: 'pod-3', skills: ['CS', 'Retention'], preferredWeekOffDay: 6, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-21', name: 'Prateek Jain', role: 'Agent', podId: 'pod-3', skills: ['CS', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-22', name: 'Shreya Ghoshal', role: 'Agent', podId: 'pod-3', skills: ['CS', 'Retention', 'ACC'], preferredWeekOffDay: 1, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-23', name: 'Gaurav Khanna', role: 'Agent', podId: 'pod-3', skills: ['NDR', 'ACC'], preferredWeekOffDay: 5, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-24', name: 'Deepika Paul', role: 'Agent', podId: 'pod-3', skills: ['NDR', 'ACC', 'CS'], preferredWeekOffDay: 3, maxWorkingDaysPerWeek: 6 },

  // Pod Delta (emp-25 to emp-32)
  { id: 'emp-25', name: 'Ananya Iyer', role: 'Pod Lead', podId: 'pod-4', skills: ['CS', 'ACC', 'NDR', 'Retention'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-26', name: 'Nikhil Chawla', role: 'Agent', podId: 'pod-4', skills: ['CS', 'NDR'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-27', name: 'Sanya Malhotra', role: 'Agent', podId: 'pod-4', skills: ['CS', 'ACC', 'NDR'], preferredWeekOffDay: 6, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-28', name: 'Tarun Mathur', role: 'Agent', podId: 'pod-4', skills: ['CS', 'ACC'], preferredWeekOffDay: 0, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-29', name: 'Pooja Bedi', role: 'Agent', podId: 'pod-4', skills: ['CS', 'Retention'], preferredWeekOffDay: 1, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-30', name: 'Akshay Sethi', role: 'Agent', podId: 'pod-4', skills: ['ACC', 'NDR'], preferredWeekOffDay: 2, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-31', name: 'Divya Dutta', role: 'Agent', podId: 'pod-4', skills: ['NDR', 'CS'], preferredWeekOffDay: 5, maxWorkingDaysPerWeek: 6 },
  { id: 'emp-32', name: 'Harsh Vardhan', role: 'Agent', podId: 'pod-4', skills: ['Retention', 'ACC', 'CS'], preferredWeekOffDay: 4, maxWorkingDaysPerWeek: 6 },
];

export const initialBrands: Brand[] = [
  // 12 Brands (80%) managed by 1 dedicated employee (Single-resource brands)
  { id: 'brand-1', name: 'ChaiCulture', podId: 'pod-1', operatingCalendarType: 'NO_SUNDAYS_AND_HOLIDAYS' },
  { id: 'brand-2', name: 'BombaySpices', podId: 'pod-1', operatingCalendarType: 'NO_PUBLIC_HOLIDAYS' },
  { id: 'brand-3', name: 'RawBeauty Botanicals', podId: 'pod-1', operatingCalendarType: '365_DAYS' },
  { id: 'brand-4', name: 'YogaBar Essentials', podId: 'pod-2', operatingCalendarType: 'NO_SUNDAYS_AND_HOLIDAYS' },
  { id: 'brand-5', name: 'AyurVeda Co', podId: 'pod-2', operatingCalendarType: '365_DAYS' },
  { id: 'brand-6', name: 'TheWholeTruth Snacks', podId: 'pod-2', operatingCalendarType: 'NO_PUBLIC_HOLIDAYS' },
  { id: 'brand-7', name: 'SleepyOwl Coffee', podId: 'pod-3', operatingCalendarType: '365_DAYS' },
  { id: 'brand-8', name: 'PahadiLocal Honey', podId: 'pod-3', operatingCalendarType: 'NO_SUNDAYS_AND_HOLIDAYS' },
  { id: 'brand-9', name: 'Snackible Treats', podId: 'pod-3', operatingCalendarType: 'NO_PUBLIC_HOLIDAYS' },
  { id: 'brand-10', name: 'Mokobara Luggage', podId: 'pod-4', operatingCalendarType: '365_DAYS' },
  { id: 'brand-11', name: 'Juicy Chemistry', podId: 'pod-4', operatingCalendarType: 'NO_PUBLIC_HOLIDAYS' },
  { id: 'brand-12', name: 'KhaadiCraft Apparel', podId: 'pod-4', operatingCalendarType: 'NO_SUNDAYS_AND_HOLIDAYS' },

  // 3 Brands (20%) managed by 2-3 employees (Multi-resource brands with special processes & overrides)
  { id: 'brand-13', name: 'GlowBotanics Skincare', podId: 'pod-1', operatingCalendarType: '365_DAYS' },
  { id: 'brand-14', name: 'FitPro Nutrition', podId: 'pod-2', operatingCalendarType: '365_DAYS' },
  { id: 'brand-15', name: 'UrbanKicks Footwear', podId: 'pod-3', operatingCalendarType: '365_DAYS' },
];

export const initialRequirements: BrandProcessRequirement[] = [
  // Brand 1: ChaiCulture - Special rule: Default is NO_SUNDAYS_AND_HOLIDAYS, but CS overrides to 365_DAYS
  { id: 'req-1-1', brandId: 'brand-1', processName: 'CS', minStaffRequired: 1, overrideCalendarType: '365_DAYS' },
  { id: 'req-1-2', brandId: 'brand-1', processName: 'ACC', minStaffRequired: 1 },
  { id: 'req-1-3', brandId: 'brand-1', processName: 'NDR', minStaffRequired: 1 },

  // Brand 2: BombaySpices - NO_PUBLIC_HOLIDAYS
  { id: 'req-2-1', brandId: 'brand-2', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-2-2', brandId: 'brand-2', processName: 'ACC', minStaffRequired: 1 },

  // Brand 3: RawBeauty - 365_DAYS
  { id: 'req-3-1', brandId: 'brand-3', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-3-2', brandId: 'brand-3', processName: 'NDR', minStaffRequired: 1 },

  // Brand 4: YogaBar - NO_SUNDAYS_AND_HOLIDAYS
  { id: 'req-4-1', brandId: 'brand-4', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-4-2', brandId: 'brand-4', processName: 'ACC', minStaffRequired: 1 },
  { id: 'req-4-3', brandId: 'brand-4', processName: 'NDR', minStaffRequired: 1 },

  // Brand 5: AyurVeda Co - 365_DAYS
  { id: 'req-5-1', brandId: 'brand-5', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-5-2', brandId: 'brand-5', processName: 'ACC', minStaffRequired: 1 },

  // Brand 6: TheWholeTruth Snacks - NO_PUBLIC_HOLIDAYS
  { id: 'req-6-1', brandId: 'brand-6', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-6-2', brandId: 'brand-6', processName: 'NDR', minStaffRequired: 1 },
  { id: 'req-6-3', brandId: 'brand-6', processName: 'Retention', minStaffRequired: 1 },

  // Brand 7: SleepyOwl Coffee - 365_DAYS
  { id: 'req-7-1', brandId: 'brand-7', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-7-2', brandId: 'brand-7', processName: 'ACC', minStaffRequired: 1 },
  { id: 'req-7-3', brandId: 'brand-7', processName: 'NDR', minStaffRequired: 1 },

  // Brand 8: PahadiLocal - NO_SUNDAYS_AND_HOLIDAYS, with CS override to NO_PUBLIC_HOLIDAYS
  { id: 'req-8-1', brandId: 'brand-8', processName: 'CS', minStaffRequired: 1, overrideCalendarType: 'NO_PUBLIC_HOLIDAYS' },
  { id: 'req-8-2', brandId: 'brand-8', processName: 'ACC', minStaffRequired: 1 },

  // Brand 9: Snackible Treats - NO_PUBLIC_HOLIDAYS
  { id: 'req-9-1', brandId: 'brand-9', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-9-2', brandId: 'brand-9', processName: 'Retention', minStaffRequired: 1 },

  // Brand 10: Mokobara - 365_DAYS
  { id: 'req-10-1', brandId: 'brand-10', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-10-2', brandId: 'brand-10', processName: 'NDR', minStaffRequired: 1 },

  // Brand 11: Juicy Chemistry - NO_PUBLIC_HOLIDAYS
  { id: 'req-11-1', brandId: 'brand-11', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-11-2', brandId: 'brand-11', processName: 'ACC', minStaffRequired: 1 },
  { id: 'req-11-3', brandId: 'brand-11', processName: 'NDR', minStaffRequired: 1 },

  // Brand 12: KhaadiCraft - NO_SUNDAYS_AND_HOLIDAYS
  { id: 'req-12-1', brandId: 'brand-12', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-12-2', brandId: 'brand-12', processName: 'ACC', minStaffRequired: 1 },

  // Multi-Resource Brand 13: GlowBotanics - 365_DAYS (3 employees handle separate processes)
  { id: 'req-13-1', brandId: 'brand-13', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-13-2', brandId: 'brand-13', processName: 'ACC', minStaffRequired: 1 },
  { id: 'req-13-3', brandId: 'brand-13', processName: 'NDR', minStaffRequired: 1 },

  // Multi-Resource Brand 14: FitPro Nutrition - 365_DAYS (Overlapping high-volume: 2 CS required daily!)
  { id: 'req-14-1', brandId: 'brand-14', processName: 'CS', minStaffRequired: 2 },
  { id: 'req-14-2', brandId: 'brand-14', processName: 'ACC', minStaffRequired: 1 },
  { id: 'req-14-3', brandId: 'brand-14', processName: 'NDR', minStaffRequired: 1 },

  // Multi-Resource Brand 15: UrbanKicks - 365_DAYS (2 employees sharing CS and Retention)
  { id: 'req-15-1', brandId: 'brand-15', processName: 'CS', minStaffRequired: 1 },
  { id: 'req-15-2', brandId: 'brand-15', processName: 'Retention', minStaffRequired: 1 },
];

export const initialAllocations: ResourceAllocation[] = [
  // 12 Dedicated Single-Resource Brands (80% rule)
  // Brand 1: Ishita Sen (emp-2) handles CS, ACC, NDR
  { id: 'alloc-1-1', employeeId: 'emp-2', brandId: 'brand-1', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-1-2', employeeId: 'emp-2', brandId: 'brand-1', processName: 'ACC', allocationPercentage: 100 },
  { id: 'alloc-1-3', employeeId: 'emp-2', brandId: 'brand-1', processName: 'NDR', allocationPercentage: 100 },

  // Brand 2: Rohan Mehra (emp-3) handles CS, ACC
  { id: 'alloc-2-1', employeeId: 'emp-3', brandId: 'brand-2', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-2-2', employeeId: 'emp-3', brandId: 'brand-2', processName: 'ACC', allocationPercentage: 100 },

  // Brand 3: Rahul Sharma (emp-4) handles CS, NDR
  { id: 'alloc-3-1', employeeId: 'emp-4', brandId: 'brand-3', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-3-2', employeeId: 'emp-4', brandId: 'brand-3', processName: 'NDR', allocationPercentage: 100 },

  // Brand 4: Devendra Gupta (emp-10) handles CS, ACC, NDR
  { id: 'alloc-4-1', employeeId: 'emp-10', brandId: 'brand-4', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-4-2', employeeId: 'emp-10', brandId: 'brand-4', processName: 'ACC', allocationPercentage: 100 },
  { id: 'alloc-4-3', employeeId: 'emp-10', brandId: 'brand-4', processName: 'NDR', allocationPercentage: 100 },

  // Brand 5: Pooja Hegde (emp-11) handles CS, ACC
  { id: 'alloc-5-1', employeeId: 'emp-11', brandId: 'brand-5', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-5-2', employeeId: 'emp-11', brandId: 'brand-5', processName: 'ACC', allocationPercentage: 100 },

  // Brand 6: Manish Pandey (emp-12) handles CS, NDR, Retention
  { id: 'alloc-6-1', employeeId: 'emp-12', brandId: 'brand-6', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-6-2', employeeId: 'emp-12', brandId: 'brand-6', processName: 'NDR', allocationPercentage: 100 },
  { id: 'alloc-6-3', employeeId: 'emp-12', brandId: 'brand-6', processName: 'Retention', allocationPercentage: 100 },

  // Brand 7: Ritu Singhal (emp-18) handles CS, ACC, NDR
  { id: 'alloc-7-1', employeeId: 'emp-18', brandId: 'brand-7', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-7-2', employeeId: 'emp-18', brandId: 'brand-7', processName: 'ACC', allocationPercentage: 100 },
  { id: 'alloc-7-3', employeeId: 'emp-18', brandId: 'brand-7', processName: 'NDR', allocationPercentage: 100 },

  // Brand 8: Kunal Kapoor (emp-19) handles CS, ACC
  { id: 'alloc-8-1', employeeId: 'emp-19', brandId: 'brand-8', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-8-2', employeeId: 'emp-19', brandId: 'brand-8', processName: 'ACC', allocationPercentage: 100 },

  // Brand 9: Megha Mittal (emp-20) handles CS, Retention
  { id: 'alloc-9-1', employeeId: 'emp-20', brandId: 'brand-9', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-9-2', employeeId: 'emp-20', brandId: 'brand-9', processName: 'Retention', allocationPercentage: 100 },

  // Brand 10: Nikhil Chawla (emp-26) handles CS, NDR
  { id: 'alloc-10-1', employeeId: 'emp-26', brandId: 'brand-10', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-10-2', employeeId: 'emp-26', brandId: 'brand-10', processName: 'NDR', allocationPercentage: 100 },

  // Brand 11: Sanya Malhotra (emp-27) handles CS, ACC, NDR
  { id: 'alloc-11-1', employeeId: 'emp-27', brandId: 'brand-11', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-11-2', employeeId: 'emp-27', brandId: 'brand-11', processName: 'ACC', allocationPercentage: 100 },
  { id: 'alloc-11-3', employeeId: 'emp-27', brandId: 'brand-11', processName: 'NDR', allocationPercentage: 100 },

  // Brand 12: Tarun Mathur (emp-28) handles CS, ACC
  { id: 'alloc-12-1', employeeId: 'emp-28', brandId: 'brand-12', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-12-2', employeeId: 'emp-28', brandId: 'brand-12', processName: 'ACC', allocationPercentage: 100 },

  // Multi-Resource Brand 13: GlowBotanics (3 separate employees handling separate processes)
  { id: 'alloc-13-1', employeeId: 'emp-5', brandId: 'brand-13', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-13-2', employeeId: 'emp-6', brandId: 'brand-13', processName: 'ACC', allocationPercentage: 100 },
  { id: 'alloc-13-3', employeeId: 'emp-7', brandId: 'brand-13', processName: 'NDR', allocationPercentage: 100 },

  // Multi-Resource Brand 14: FitPro Nutrition (Overlapping CS + ACC/NDR)
  { id: 'alloc-14-1', employeeId: 'emp-13', brandId: 'brand-14', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-14-2', employeeId: 'emp-14', brandId: 'brand-14', processName: 'CS', allocationPercentage: 100 },
  { id: 'alloc-14-3', employeeId: 'emp-15', brandId: 'brand-14', processName: 'ACC', allocationPercentage: 50 },
  { id: 'alloc-14-4', employeeId: 'emp-15', brandId: 'brand-14', processName: 'NDR', allocationPercentage: 50 },

  // Multi-Resource Brand 15: UrbanKicks (2 employees sharing CS and Retention)
  { id: 'alloc-15-1', employeeId: 'emp-21', brandId: 'brand-15', processName: 'CS', allocationPercentage: 60 },
  { id: 'alloc-15-2', employeeId: 'emp-21', brandId: 'brand-15', processName: 'Retention', allocationPercentage: 40 },
  { id: 'alloc-15-3', employeeId: 'emp-22', brandId: 'brand-15', processName: 'CS', allocationPercentage: 60 },
  { id: 'alloc-15-4', employeeId: 'emp-22', brandId: 'brand-15', processName: 'Retention', allocationPercentage: 40 },

  // Multi-Brand Edge Cases (Employees assigned across multiple brands simultaneously):
  // Sneha Deshmukh (emp-8): Split across ChaiCulture and BombaySpices
  { id: 'alloc-edge-1', employeeId: 'emp-8', brandId: 'brand-1', processName: 'Retention', allocationPercentage: 50 },
  { id: 'alloc-edge-2', employeeId: 'emp-8', brandId: 'brand-2', processName: 'CS', allocationPercentage: 50 },

  // Kriti Verma (emp-16): Split across YogaBar and TheWholeTruth
  { id: 'alloc-edge-3', employeeId: 'emp-16', brandId: 'brand-4', processName: 'Retention', allocationPercentage: 50 },
  { id: 'alloc-edge-4', employeeId: 'emp-16', brandId: 'brand-6', processName: 'ACC', allocationPercentage: 50 },

  // Deepika Paul (emp-24): Split across PahadiLocal and Snackible
  { id: 'alloc-edge-5', employeeId: 'emp-24', brandId: 'brand-8', processName: 'NDR', allocationPercentage: 50 },
  { id: 'alloc-edge-6', employeeId: 'emp-24', brandId: 'brand-9', processName: 'ACC', allocationPercentage: 50 },

  // Harsh Vardhan (emp-32): Split across Juicy Chemistry and KhaadiCraft
  { id: 'alloc-edge-7', employeeId: 'emp-32', brandId: 'brand-11', processName: 'Retention', allocationPercentage: 50 },
  { id: 'alloc-edge-8', employeeId: 'emp-32', brandId: 'brand-12', processName: 'Retention', allocationPercentage: 50 },
];

export const initialHolidays: PublicHoliday[] = [
  { id: 'hol-1', date: '2026-11-12', name: 'Diwali / Deepavali' },
  { id: 'hol-2', date: '2026-11-27', name: 'Guru Nanak Jayanti' },
];

export const initialLeaves: LeaveOrCompOff[] = [
  // 1. Rahul Sharma (emp-4): Sole agent on RawBeauty (365_DAYS brand) -> Creates critical coverage gap scenario
  { id: 'leave-1', employeeId: 'emp-4', date: '2026-11-15', type: 'PLANNED_LEAVE', status: 'APPROVED' },

  // 2. Siddharth Roy (emp-13): 1 of 2 CS agents on FitPro Nutrition -> Remaining agent covers or highlights threshold
  { id: 'leave-2', employeeId: 'emp-13', date: '2026-11-08', type: 'PLANNED_LEAVE', status: 'APPROVED' },

  // 3. Ritu Singhal (emp-18): Sole agent on SleepyOwl Coffee (365_DAYS) taking Comp-Off
  { id: 'leave-3', employeeId: 'emp-18', date: '2026-11-20', type: 'COMP_OFF', status: 'APPROVED' },

  // 4. Nikhil Chawla (emp-26): Sole agent on Mokobara Luggage (365_DAYS) taking leave across holiday
  { id: 'leave-4', employeeId: 'emp-26', date: '2026-11-12', type: 'PLANNED_LEAVE', status: 'APPROVED' },
  { id: 'leave-5', employeeId: 'emp-26', date: '2026-11-13', type: 'PLANNED_LEAVE', status: 'APPROVED' },

  // 5. Divya Dutta (emp-31): Delta agent taking sick leave
  { id: 'leave-6', employeeId: 'emp-31', date: '2026-11-04', type: 'SICK_LEAVE', status: 'APPROVED' },
];
