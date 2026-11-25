import { NextResponse } from 'next/server';
import { validateRoster, ValidateRosterParams } from '@/lib/scheduler/validator';

export async function POST(req: Request) {
  try {
    const body: ValidateRosterParams = await req.json();
    const conflicts = validateRoster(body);

    return NextResponse.json({
      success: true,
      conflicts,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to validate roster' },
      { status: 500 }
    );
  }
}
