import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile } from 'fs/promises';
import { join } from 'path';
import { generateCompleteVisualizerLayers } from '@/data/performances';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      performanceId,
      performanceName,
      selectedShaders,
      files
    } = body;

    // Create song ID for the performance
    const songId = `${performanceId}-audio`;

    // Use either selected shaders or all shaders if none selected
    const visualizerLayers = selectedShaders && selectedShaders.length > 0
      ? selectedShaders.map((shaderId: string, index: number) => {
          const keyBindings = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
          return {
            visualizerId: shaderId,
            keyBinding: keyBindings[index] || `${index + 1}`,
            defaultActive: index === 0,
            customSettings: { intensity: 1.0, opacity: 0.8, speed: 1.0, colorShift: 0.0 }
          };
        })
      : 'generateCompleteVisualizerLayers()'; // Call the function in the generated code

    // Prepare new performance entry
    const newPerformance = `  {
    id: '${performanceId}',
    name: '${performanceName}',
    description: 'Custom performance with uploaded audio and media',
    style: 'Custom',
    previewImage: '${files.videos?.[0] || files.images?.[0] || '/images/previews/chill-ambient.jpg'}',
    songs: ['${songId}'],
    visualizerLayers: ${typeof visualizerLayers === 'string' ? visualizerLayers : JSON.stringify(visualizerLayers, null, 4).replace(/"/g, "'").replace(/\n/g, '\n    ')},
    colorPalette: ['#ff0040', '#0040ff', '#40ff00', '#ff4000', '#8040ff'],
    transitionPresets: [
      {
        name: 'Smooth Build',
        keyBinding: 'ArrowUp',
        duration: 3000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      }
    ]${files.videos?.length > 0 || files.images?.length > 0 ? `,
    backgroundMedia: {
      videos: [${files.videos?.map((v: string) => `'${v}'`).join(', ') || ''}],
      images: [${files.images?.map((i: string) => `'${i}'`).join(', ') || ''}]
    }` : ''}
  }`;

    // Prepare new song entry
    const newSong = `  {
    "id": "${songId}",
    "title": "${performanceName}",
    "artist": "Unknown Artist",
    "filePath": "${files.audio}",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  }`;

    // Read and update performances.ts
    const performancesPath = join(process.cwd(), 'src', 'data', 'performances.ts');
    let performancesContent = await readFile(performancesPath, 'utf8');

    // Check if performance already exists
    if (performancesContent.includes(`id: '${performanceId}'`)) {
      console.log(`Performance ${performanceId} already exists, skipping performances.ts update`);
    } else {
      // Find the last closing bracket of the array
      const lastBracketIndex = performancesContent.lastIndexOf('];');
      if (lastBracketIndex === -1) {
        throw new Error('Could not find performances array closing bracket');
      }

      // Insert the new performance before the closing bracket
      const beforeBracket = performancesContent.substring(0, lastBracketIndex);
      const afterBracket = performancesContent.substring(lastBracketIndex);

      // Add comma if needed
      const needsComma = beforeBracket.trim().slice(-1) === '}' ? ',' : '';

      const updatedPerformances = beforeBracket + needsComma + '\n' + newPerformance + '\n' + afterBracket;

      await writeFile(performancesPath, updatedPerformances);
      console.log(`Added performance ${performanceId} to performances.ts`);
    }

    // Read and update songs.ts
    const songsPath = join(process.cwd(), 'src', 'data', 'songs.ts');
    let songsContent = await readFile(songsPath, 'utf8');

    // Check if song already exists
    if (songsContent.includes(`"id": "${songId}"`)) {
      console.log(`Song ${songId} already exists, skipping songs.ts update`);
    } else {
      // Find the last closing bracket of the array
      const lastBracketIndex = songsContent.lastIndexOf('];');
      if (lastBracketIndex === -1) {
        throw new Error('Could not find songs array closing bracket');
      }

      // Insert the new song before the closing bracket
      const beforeBracket = songsContent.substring(0, lastBracketIndex);
      const afterBracket = songsContent.substring(lastBracketIndex);

      // Add comma if needed
      const needsComma = beforeBracket.trim().slice(-1) === '}' ? ',' : '';

      const updatedSongs = beforeBracket + needsComma + '\n' + newSong + '\n' + afterBracket;

      await writeFile(songsPath, updatedSongs);
      console.log(`Added song ${songId} to songs.ts`);
    }

    return NextResponse.json({
      success: true,
      performanceId,
      message: 'Performance created successfully and added to the system!',
      redirectUrl: `/performance/${performanceId}`
    });

  } catch (error) {
    console.error('Create performance error:', error);
    return NextResponse.json(
      { error: 'Failed to create performance: ' + error.message },
      { status: 500 }
    );
  }
}