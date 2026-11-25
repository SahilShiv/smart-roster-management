import { NextResponse } from 'next/server';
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

export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      year: SEED_YEAR,
      month: SEED_MONTH,
      pods: initialPods,
      employees: initialEmployees,
      brands: initialBrands,
      requirements: initialRequirements,
      allocations: initialAllocations,
      leaves: initialLeaves,
      holidays: initialHolidays,
    },
  });
}
