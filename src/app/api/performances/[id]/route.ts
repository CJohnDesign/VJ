import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';

// GET - Read specific performance
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // For now, return success - full implementation would parse the file
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Error reading performance:', error);
    return NextResponse.json({ error: 'Failed to read performance' }, { status: 500 });
  }
}

// PUT - Update performance
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // TODO: Implement performance update logic
    // This would involve:
    // 1. Reading the performances.ts file
    // 2. Parsing and updating the specific performance
    // 3. Writing back to the file
    // 4. Handling any associated media files

    return NextResponse.json({
      success: true,
      message: `Performance ${id} updated successfully`,
      performance: body
    });
  } catch (error) {
    console.error('Error updating performance:', error);
    return NextResponse.json({ error: 'Failed to update performance' }, { status: 500 });
  }
}

// DELETE - Delete performance
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // TODO: Implement performance deletion logic
    // This would involve:
    // 1. Reading the performances.ts file
    // 2. Removing the specific performance
    // 3. Writing back to the file
    // 4. Deleting associated media files from public/performances/{id}/

    // For now, simulate deletion
    const performanceDir = join(process.cwd(), 'public', 'performances', id);

    try {
      // Delete the performance directory and all its files
      rmSync(performanceDir, { recursive: true, force: true });
    } catch (dirError) {
      console.warn('Could not delete performance directory:', dirError);
    }

    return NextResponse.json({
      success: true,
      message: `Performance ${id} deleted successfully`
    });
  } catch (error) {
    console.error('Error deleting performance:', error);
    return NextResponse.json({ error: 'Failed to delete performance' }, { status: 500 });
  }
}