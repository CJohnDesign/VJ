import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';

// GET - Read specific visualizer
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Error reading visualizer:', error);
    return NextResponse.json({ error: 'Failed to read visualizer' }, { status: 500 });
  }
}

// PUT - Update visualizer
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // TODO: Implement visualizer update logic
    return NextResponse.json({
      success: true,
      message: `Visualizer ${id} updated successfully`,
      visualizer: body
    });
  } catch (error) {
    console.error('Error updating visualizer:', error);
    return NextResponse.json({ error: 'Failed to update visualizer' }, { status: 500 });
  }
}

// DELETE - Delete visualizer
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Import the current visualizers data
    const { visualizers } = await import('@/data/visualizers');

    // Check if visualizer exists
    const visualizerExists = visualizers.find(v => v.id === id);
    if (!visualizerExists) {
      return NextResponse.json({ error: `Visualizer ${id} not found` }, { status: 404 });
    }

    // Filter out the visualizer to delete
    const updatedVisualizers = visualizers.filter(v => v.id !== id);

    // Read the current file content
    const visualizersPath = join(process.cwd(), 'src', 'data', 'visualizers.ts');
    let content = readFileSync(visualizersPath, 'utf8');

    // Replace the visualizers array with the updated one
    const visualizersArrayMatch = content.match(/export const visualizers: Visualizer\[\] = (\[[\s\S]*?\]);/);
    if (visualizersArrayMatch) {
      const newVisualizersArray = `export const visualizers: Visualizer[] = ${JSON.stringify(updatedVisualizers, null, 2)};`;
      content = content.replace(visualizersArrayMatch[0], newVisualizersArray);
      writeFileSync(visualizersPath, content, 'utf8');
    } else {
      throw new Error('Could not find visualizers array in file');
    }

    return NextResponse.json({
      success: true,
      message: `Visualizer ${id} deleted successfully`
    });
  } catch (error) {
    console.error('Error deleting visualizer:', error);
    return NextResponse.json({ error: 'Failed to delete visualizer' }, { status: 500 });
  }
}