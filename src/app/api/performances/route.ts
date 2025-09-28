import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

// GET - Read all performances
export async function GET() {
  try {
    const performancesPath = join(process.cwd(), 'src', 'data', 'performances.ts');
    const content = readFileSync(performancesPath, 'utf8');

    // Extract performances data (simplified approach)
    const match = content.match(/export const performanceSetups: PerformanceSetup\[\] = (\[[\s\S]*?\]);/);

    if (!match) {
      return NextResponse.json({ error: 'Could not parse performances data' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error reading performances:', error);
    return NextResponse.json({ error: 'Failed to read performances' }, { status: 500 });
  }
}

// POST - Create new performance (handled by existing create-performance API)
export async function POST(request: NextRequest) {
  return NextResponse.json({ message: 'Use /api/create-performance endpoint' }, { status: 200 });
}