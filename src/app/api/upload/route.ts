import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const performanceName = formData.get('performanceName') as string;

    if (!performanceName) {
      return NextResponse.json({ error: 'Performance name is required' }, { status: 400 });
    }

    // Sanitize performance name for directory
    const sanitizedName = performanceName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');

    // Create performance directory
    const performanceDir = join(process.cwd(), 'public', 'performances', sanitizedName);

    if (!existsSync(performanceDir)) {
      await mkdir(performanceDir, { recursive: true });
    }

    const uploadedFiles = {
      audio: null as string | null,
      videos: [] as string[],
      images: [] as string[]
    };

    // Process all files
    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        const file = value as File;
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        let fileName: string;
        let filePath: string;
        let relativePath: string;

        if (key === 'audio') {
          // Audio file
          const extension = file.name.split('.').pop();
          fileName = `audio.${extension}`;
          filePath = join(performanceDir, fileName);
          relativePath = `/performances/${sanitizedName}/${fileName}`;

          await writeFile(filePath, buffer);
          uploadedFiles.audio = relativePath;

        } else if (key.startsWith('video-')) {
          // Video file
          const videoIndex = uploadedFiles.videos.length + 1;
          const extension = file.name.split('.').pop();
          fileName = `video-${videoIndex}.${extension}`;
          filePath = join(performanceDir, fileName);
          relativePath = `/performances/${sanitizedName}/${fileName}`;

          await writeFile(filePath, buffer);
          uploadedFiles.videos.push(relativePath);

        } else if (key.startsWith('image-')) {
          // Image file
          const imageIndex = uploadedFiles.images.length + 1;
          const extension = file.name.split('.').pop();
          fileName = `image-${imageIndex}.${extension}`;
          filePath = join(performanceDir, fileName);
          relativePath = `/performances/${sanitizedName}/${fileName}`;

          await writeFile(filePath, buffer);
          uploadedFiles.images.push(relativePath);
        }
      }
    }

    return NextResponse.json({
      success: true,
      performanceId: sanitizedName,
      files: uploadedFiles
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    );
  }
}