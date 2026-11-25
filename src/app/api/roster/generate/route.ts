import { NextResponse } from 'next/server';
import { generateMonthlyRoster, GenerateRosterParams } from '@/lib/scheduler/generator';
import { validateRoster } from '@/lib/scheduler/validator';

export async function POST(req: Request) {
  try {
    const body: GenerateRosterParams & { pods: any } = await req.json();
    const { year, month, employees, brands, requirements, allocations, leaves, holidays, pods } = body;

    const entries = generateMonthlyRoster({
      year,
      month,
      employees,
      brands,
      requirements,
      allocations,
      leaves,
      holidays,
    });

    const conflicts = validateRoster({
      year,
      month,
      entries,
      employees,
      pods: pods || [],
      brands,
      requirements,
      allocations,
      holidays,
    });

    return NextResponse.json({
      success: true,
      entries,
      conflicts,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to generate roster' },
      { status: 500 }
    );
  }
}
