import { NextResponse } from 'next/server';
import { analyzeLeaveImpact } from '@/lib/scheduler/impactAnalyzer';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      employeeId,
      date,
      employees,
      pods,
      brands,
      requirements,
      allocations,
      currentEntries,
      holidays,
    } = body;

    const impact = analyzeLeaveImpact(
      employeeId,
      date,
      employees,
      pods,
      brands,
      requirements,
      allocations,
      currentEntries,
      holidays
    );

    return NextResponse.json({
      success: true,
      impact,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to analyze impact' },
      { status: 500 }
    );
  }
}
