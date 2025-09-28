import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile } from 'fs/promises';
import { join } from 'path';

export async function DELETE(request: NextRequest) {
  try {
    const { performanceId } = await request.json();

    if (!performanceId) {
      return NextResponse.json(
        { error: 'Performance ID is required' },
        { status: 400 }
      );
    }

    // Read and update performances.ts
    const performancesPath = join(process.cwd(), 'src', 'data', 'performances.ts');
    let performancesContent = await readFile(performancesPath, 'utf8');

    // Check if performance exists
    if (!performancesContent.includes(`id: '${performanceId}'`)) {
      return NextResponse.json(
        { error: 'Performance not found' },
        { status: 404 }
      );
    }

    // Find and remove the performance object
    // Match the entire performance object from { id: 'performanceId' to the closing }
    const performancePattern = new RegExp(
      `\\s*,?\\s*\\{[^{}]*id:\\s*'${performanceId}'[^}]*(?:\\{[^}]*\\}[^}]*)*\\}`,
      'gs'
    );

    performancesContent = performancesContent.replace(performancePattern, '');

    // Clean up any double commas that might result
    performancesContent = performancesContent.replace(/,\s*,/g, ',');

    // Clean up any trailing comma before the closing bracket
    performancesContent = performancesContent.replace(/,\s*\]/g, ']');

    await writeFile(performancesPath, performancesContent);

    // Read and update songs.ts to remove the associated song
    const songsPath = join(process.cwd(), 'src', 'data', 'songs.ts');
    let songsContent = await readFile(songsPath, 'utf8');

    const songId = `${performanceId}-audio`;

    // Remove the song if it exists
    if (songsContent.includes(`"id": "${songId}"`)) {
      const songPattern = new RegExp(
        `\\s*,?\\s*\\{[^{}]*"id":\\s*"${songId}"[^}]*(?:\\{[^}]*\\}[^}]*)*\\}`,
        'gs'
      );

      songsContent = songsContent.replace(songPattern, '');
      songsContent = songsContent.replace(/,\s*,/g, ',');
      songsContent = songsContent.replace(/,\s*\]/g, ']');

      await writeFile(songsPath, songsContent);
    }

    return NextResponse.json({
      success: true,
      message: `Performance "${performanceId}" deleted successfully`
    });

  } catch (error) {
    console.error('Delete performance error:', error);
    return NextResponse.json(
      { error: 'Failed to delete performance: ' + error.message },
      { status: 500 }
    );
  }
}