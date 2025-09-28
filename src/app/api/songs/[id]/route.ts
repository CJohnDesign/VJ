import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, writeFileSync, unlinkSync } from 'fs';
import { join } from 'path';

// GET - Read specific song
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error('Error reading song:', error);
    return NextResponse.json({ error: 'Failed to read song' }, { status: 500 });
  }
}

// PUT - Update song
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    // TODO: Implement song update logic
    return NextResponse.json({
      success: true,
      message: `Song ${id} updated successfully`,
      song: body
    });
  } catch (error) {
    console.error('Error updating song:', error);
    return NextResponse.json({ error: 'Failed to update song' }, { status: 500 });
  }
}

// DELETE - Delete song
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Import the current songs data
    const { songs } = await import('@/data/songs');

    // Check if song exists
    const songExists = songs.find(s => s.id === id);
    if (!songExists) {
      return NextResponse.json({ error: `Song ${id} not found` }, { status: 404 });
    }

    // Filter out the song to delete
    const updatedSongs = songs.filter(s => s.id !== id);

    // Read the current file content
    const songsPath = join(process.cwd(), 'src', 'data', 'songs.ts');
    let content = readFileSync(songsPath, 'utf8');

    // Replace the songs array with the updated one
    const songsArrayMatch = content.match(/export const songs: Song\[\] = (\[[\s\S]*?\]);/);
    if (songsArrayMatch) {
      const newSongsArray = `export const songs: Song[] = ${JSON.stringify(updatedSongs, null, 2)};`;
      content = content.replace(songsArrayMatch[0], newSongsArray);
      writeFileSync(songsPath, content, 'utf8');
    } else {
      throw new Error('Could not find songs array in file');
    }

    return NextResponse.json({
      success: true,
      message: `Song ${id} deleted successfully`
    });
  } catch (error) {
    console.error('Error deleting song:', error);
    return NextResponse.json({ error: 'Failed to delete song' }, { status: 500 });
  }
}