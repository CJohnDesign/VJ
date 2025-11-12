import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile } from 'fs/promises';
import { join } from 'path';

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      performanceId,
      performanceName,
      description,
      style,
      visualizerLayers,
      songs,
      videos,
      images,
      colorPalette,
      transitionPresets
    } = body;

    if (!performanceId) {
      return NextResponse.json(
        { error: 'Performance ID is required' },
        { status: 400 }
      );
    }

    // Read current performances.ts
    const performancesPath = join(process.cwd(), 'src', 'data', 'performances.ts');
    let performancesContent = await readFile(performancesPath, 'utf8');

    // Check if performance exists
    if (!performancesContent.includes(`id: '${performanceId}'`)) {
      return NextResponse.json(
        { error: 'Performance not found' },
        { status: 404 }
      );
    }

    // Create the updated performance object
    const updatedPerformance = `  {
    id: '${performanceId}',
    name: '${performanceName}',
    description: '${description}',
    style: '${style}',
    previewImage: '${videos?.[0] || images?.[0] || '/images/previews/chill-ambient.jpg'}',
    songs: ${JSON.stringify(songs)},
    visualizerLayers: ${JSON.stringify(visualizerLayers, null, 4).replace(/"/g, "'").replace(/\n/g, '\n    ')},
    colorPalette: ${JSON.stringify(colorPalette)},
    transitionPresets: ${JSON.stringify(transitionPresets, null, 4).replace(/"/g, "'").replace(/\n/g, '\n    ')}${videos?.length > 0 || images?.length > 0 ? `,
    backgroundMedia: {
      videos: [${videos?.map((v: string) => `'${v}'`).join(', ') || ''}],
      images: [${images?.map((i: string) => `'${i}'`).join(', ') || ''}]
    }` : ''}
  }`;

    // Replace the old performance with the updated one
    // Find the performance by id and replace the entire object, handling nested arrays and objects
    const startMarker = `id: '${performanceId}'`;
    const startIndex = performancesContent.indexOf(startMarker);

    if (startIndex === -1) {
      return NextResponse.json(
        { error: 'Performance not found in file' },
        { status: 404 }
      );
    }

    // Find the start of the performance object (go backward to find the opening brace)
    let objectStart = startIndex;
    while (objectStart > 0 && performancesContent[objectStart] !== '{') {
      objectStart--;
    }

    // Find the end of the performance object by counting braces
    let braceCount = 0;
    let objectEnd = objectStart;
    let inString = false;
    let escapeNext = false;

    for (let i = objectStart; i < performancesContent.length; i++) {
      const char = performancesContent[i];

      if (escapeNext) {
        escapeNext = false;
        continue;
      }

      if (char === '\\') {
        escapeNext = true;
        continue;
      }

      if (char === '"' || char === "'") {
        inString = !inString;
        continue;
      }

      if (!inString) {
        if (char === '{') {
          braceCount++;
        } else if (char === '}') {
          braceCount--;
          if (braceCount === 0) {
            objectEnd = i + 1;
            break;
          }
        }
      }
    }

    // Replace the performance object
    const beforePerformance = performancesContent.substring(0, objectStart);
    const afterPerformance = performancesContent.substring(objectEnd);
    performancesContent = beforePerformance + updatedPerformance + afterPerformance;

    await writeFile(performancesPath, performancesContent);

    // Update songs.ts if the song list changed
    const songsPath = join(process.cwd(), 'src', 'data', 'songs.ts');
    let songsContent = await readFile(songsPath, 'utf8');

    // For each song in the performance, ensure it exists in songs.ts
    for (const songId of songs) {
      if (!songsContent.includes(`"id": "${songId}"`)) {
        // Add a placeholder song entry if it doesn't exist
        const newSong = `  {
    "id": "${songId}",
    "title": "${songId}",
    "artist": "Unknown Artist",
    "filePath": "/audio/${songId}.mp3",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": ["custom"],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  }`;

        const lastBracketIndex = songsContent.lastIndexOf('];');
        if (lastBracketIndex !== -1) {
          const beforeBracket = songsContent.substring(0, lastBracketIndex);
          const afterBracket = songsContent.substring(lastBracketIndex);
          const needsComma = beforeBracket.trim().slice(-1) === '}' ? ',' : '';
          songsContent = beforeBracket + needsComma + '\n' + newSong + '\n' + afterBracket;
        }
      }
    }

    await writeFile(songsPath, songsContent);

    return NextResponse.json({
      success: true,
      message: `Performance "${performanceName}" updated successfully`
    });

  } catch (error) {
    console.error('Edit performance error:', error);
    return NextResponse.json(
      { error: 'Failed to edit performance: ' + error.message },
      { status: 500 }
    );
  }
}