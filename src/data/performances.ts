export interface PerformanceSetup {
  id: string;
  name: string;
  description: string;
  style: string;
  previewImage: string;
  songs: string[]; // Song IDs that work well with this performance
  visualizerLayers: VisualizerLayerConfig[];
  colorPalette: string[];
  transitionPresets: TransitionPreset[];
  backgroundMedia?: {
    videos: string[];
    images: string[];
  };
}

export interface VisualizerLayerConfig {
  visualizerId: string; // Reference to visualizer
  keyBinding: string;
  defaultActive: boolean;
  customSettings?: Partial<{
    opacity: number;
    speed: number;
    intensity: number;
    colorShift: number;
  }>;
}

export interface TransitionPreset {
  name: string;
  keyBinding: string;
  duration: number;
  type: 'fade' | 'crossfade' | 'slide' | 'flash' | 'buildup' | 'breakdown';
  targetLayers: string[];
}

export const performanceSetups: PerformanceSetup[] = [
  {
    id: 'retro-synthwave',
    name: 'Retro Synthwave',
    description: 'Classic 80s synthwave vibes with neon grids and pulsing orbs',
    style: 'Synthwave / Retro',
    previewImage: '/images/previews/retro-synthwave.jpg',
    songs: ['strides'], // Can work with synthwave songs
    visualizerLayers: [
      {
        visualizerId: 'synthwave-grid',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { intensity: 1.2 }
      },
      {
        visualizerId: 'synthwave-orbs',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { colorShift: 0.2 }
      },
      {
        visualizerId: 'horizon-lines',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { speed: 1.2, intensity: 0.8 }
      },
      {
        visualizerId: 'energy-waves',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.3, speed: 2.0, intensity: 1.5, colorShift: 0.5 }
      }
    ],
    colorPalette: ['#ff0080', '#00ff80', '#8000ff', '#ff8000', '#0080ff'],
    transitionPresets: [
      {
        name: 'Build Up',
        keyBinding: 'ArrowUp',
        duration: 3000,
        type: 'buildup',
        targetLayers: ['1', '2', '3']
      },
      {
        name: 'Drop',
        keyBinding: 'ArrowDown',
        duration: 1500,
        type: 'breakdown',
        targetLayers: ['1', '2', '3', '4']
      }
    ]
  },
  {
    id: 'bass-drop-zone',
    name: 'Bass Drop Zone',
    description: 'Heavy bass-reactive visuals with reaction-diffusion and intense effects',
    style: 'Electronic / Bass Heavy',
    previewImage: '/images/previews/bass-drop-zone.jpg',
    songs: ['bass-heavy-demo'], // Works with high-energy electronic
    visualizerLayers: [
      {
        visualizerId: 'reaction-diffusion',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { intensity: 2.0 }
      },
      {
        visualizerId: 'concentric-orbs',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { speed: 1.5, intensity: 1.8, colorShift: 0.3 }
      },
      {
        visualizerId: 'bass-visualizer',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.9, speed: 2.0, intensity: 2.5 }
      },
      {
        visualizerId: 'reaction-diffusion',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.6, speed: 3.0, intensity: 2.0, colorShift: 1.0 }
      },
      {
        visualizerId: 'energy-waves',
        keyBinding: '5',
        defaultActive: false,
        customSettings: { opacity: 0.7, speed: 2.5, intensity: 1.5, colorShift: 0.8 }
      }
    ],
    colorPalette: ['#ff0040', '#ff4000', '#ffff00', '#40ff00', '#0040ff'],
    transitionPresets: [
      {
        name: 'Bass Build',
        keyBinding: 'ArrowUp',
        duration: 4000,
        type: 'buildup',
        targetLayers: ['1', '2', '3']
      },
      {
        name: 'Drop Explosion',
        keyBinding: 'ArrowDown',
        duration: 500,
        type: 'flash',
        targetLayers: ['1', '2', '3', '4', '5']
      }
    ]
  },
  {
    id: 'chill-ambient',
    name: 'Chill Ambient',
    description: 'Smooth organic patterns with gentle transitions and soft colors',
    style: 'Ambient / Chill',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ['strides'], // Perfect match for the uploaded track
    visualizerLayers: [
      {
        visualizerId: 'organic-flow',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { opacity: 0.9, speed: 0.6, intensity: 0.8 }
      },
      {
        visualizerId: 'soft-particles',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { opacity: 0.6, speed: 0.4, intensity: 0.6, colorShift: 0.1 }
      },
      {
        visualizerId: 'gentle-waves',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.5, speed: 0.8, intensity: 0.7, colorShift: 0.2 }
      },
      {
        visualizerId: 'aurora-effect',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.4, speed: 0.5, intensity: 0.9, colorShift: 0.3 }
      }
    ],
    colorPalette: ['#4080ff', '#80ff80', '#ff8080', '#8080ff', '#ffff80'],
    transitionPresets: [
      {
        name: 'Gentle Rise',
        keyBinding: 'ArrowUp',
        duration: 6000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      },
      {
        name: 'Soft Fade',
        keyBinding: 'ArrowDown',
        duration: 4000,
        type: 'fade',
        targetLayers: ['1', '2', '3', '4']
      }
    ]
  },
  {
    id: 'sum',
    name: 'Sum',
    description: 'Custom performance with uploaded audio and media',
    style: 'Custom',
    previewImage: '/performances/sum/image-1.webp',
    songs: ['sum-audio'],
    visualizerLayers: generateCompleteVisualizerLayers(),
    colorPalette: ['#ff0040', '#0040ff', '#40ff00', '#ff4000', '#8040ff'],
    transitionPresets: [
      {
        name: 'Smooth Fade',
        keyBinding: 'ArrowUp',
        duration: 3000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      }
    ],
    backgroundMedia: {
      videos: ['/performances/sum/video-1.mp4'],
      images: ['/performances/sum/image-1.webp', '/performances/sum/image-2.webp', '/performances/sum/image-3.webp']
    }
  },
  {
    id: 'fez-midnight-caravan',
    name: 'Fez Midnight Caravan',
    description: 'Custom performance with 10 background videos and diverse visual layers',
    style: 'Custom / Cinematic',
    previewImage: '/performances/fez-midnight-caravan/video-1.mp4',
    songs: ['fez-midnight-caravan-audio'],
    visualizerLayers: generateCompleteVisualizerLayers(),
    colorPalette: ['#ff0040', '#0040ff', '#40ff00', '#ff4000', '#8040ff'],
    transitionPresets: [
      {
        name: 'Cinematic Fade',
        keyBinding: 'ArrowUp',
        duration: 4000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      },
      {
        name: 'Dramatic Sweep',
        keyBinding: 'ArrowDown',
        duration: 2000,
        type: 'breakdown',
        targetLayers: ['1', '2', '3', '4', '5']
      }
    ],
    backgroundMedia: {
      videos: [
        '/performances/fez-midnight-caravan/video-1.mp4',
        '/performances/fez-midnight-caravan/video-2.mp4',
        '/performances/fez-midnight-caravan/video-3.mp4',
        '/performances/fez-midnight-caravan/video-4.mp4',
        '/performances/fez-midnight-caravan/video-5.mp4',
        '/performances/fez-midnight-caravan/video-6.mp4',
        '/performances/fez-midnight-caravan/video-7.mp4',
        '/performances/fez-midnight-caravan/video-8.mp4',
        '/performances/fez-midnight-caravan/video-9.mp4',
        '/performances/fez-midnight-caravan/video-10.mp4'
      ],
      images: []
    }
  },
  {
    id: 'summer-cruise',
    name: 'Summer Cruise',
    description: 'Audio-only performance with visual shaders - add videos/images later',
    style: 'Custom / Audio Only',
    previewImage: '/images/previews/chill-ambient.jpg', // Using placeholder until media is added
    songs: ['summer-cruise-audio'],
    visualizerLayers: generateCompleteVisualizerLayers(),
    colorPalette: ['#00ff80', '#0080ff', '#ff8000', '#ff0080', '#8040ff'],
    transitionPresets: [
      {
        name: 'Smooth Build',
        keyBinding: 'ArrowUp',
        duration: 3000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      },
      {
        name: 'Gentle Fade',
        keyBinding: 'ArrowDown',
        duration: 2000,
        type: 'fade',
        targetLayers: ['1', '2', '3', '4', '5']
      }
    ]
    // No backgroundMedia since there are no videos/images yet
  },
  {
    id: 'signal-drift',
    name: 'Signal Drift',
    description: 'Custom performance with uploaded audio and media',
    style: 'Custom',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ['signal-drift-audio'],
    visualizerLayers: generateCompleteVisualizerLayers(),
    colorPalette: ['#ff0040', '#0040ff', '#40ff00', '#ff4000', '#8040ff'],
    transitionPresets: [
      {
        name: 'Smooth Build',
        keyBinding: 'ArrowUp',
        duration: 3000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      }
    ]
  },
  {
    id: 'b',
    name: 'Bubble Rhythm',
    description: 'Audio-reactive bubble performance with Worley noise effects',
    style: 'Custom / Bubble',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ['b-audio'],
    visualizerLayers: [
      {
        visualizerId: 'bubbles',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { opacity: 0.9, speed: 1.0, intensity: 1.2, colorShift: 0.0 }
      },
      {
        visualizerId: 'bubbles-02',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'bubbles-03',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.4, speed: 1.0, intensity: 1.0, colorShift: 0.2 }
      },
      {
        visualizerId: 'bubbles-04',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.7, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'bubbles-05',
        keyBinding: '5',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'bubbles-06',
        keyBinding: '6',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'bubbles-07',
        keyBinding: '7',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'bubbles-08',
        keyBinding: '8',
        defaultActive: false,
        customSettings: { opacity: 0.9, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'bubbles-09',
        keyBinding: '9',
        defaultActive: false,
        customSettings: { opacity: 0.7, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      }
    ],
    colorPalette: ['#00ffff', '#ff00ff', '#00ff80', '#ffff00', '#8080ff'],
    transitionPresets: [
      {
        name: 'Bubble Float',
        keyBinding: 'ArrowUp',
        duration: 3000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      },
      {
        name: 'Bubble Pop',
        keyBinding: 'ArrowDown',
        duration: 800,
        type: 'flash',
        targetLayers: ['1', '2', '3']
      }
    ]
  },
  {
    id: 'B',
    name: 'Performance B',
    description: 'Dynamic performance with comprehensive shader collection',
    style: 'Custom / Experimental',
    previewImage: '/images/previews/bass-drop-zone.jpg',
    songs: ['strides'],
    visualizerLayers: generateCompleteVisualizerLayers(),
    colorPalette: ['#ff0080', '#00ffff', '#ffff00', '#ff00ff', '#00ff00'],
    transitionPresets: [
      {
        name: 'Smooth Transition',
        keyBinding: 'ArrowUp',
        duration: 2500,
        type: 'crossfade',
        targetLayers: ['1', '2', '3', '4']
      },
      {
        name: 'Flash Drop',
        keyBinding: 'ArrowDown',
        duration: 500,
        type: 'flash',
        targetLayers: ['1', '2', '3', '4', '5', '6']
      }
    ]
  },
  {
    id: 'solar-compass',
    name: 'Solar Compass',
    description: 'Custom performance with uploaded audio and media',
    style: 'Custom',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ['solar-compass-audio'],
    visualizerLayers: generateCompleteVisualizerLayers(),
    colorPalette: ['#ff0040', '#0040ff', '#40ff00', '#ff4000', '#8040ff'],
    transitionPresets: [
      {
        name: 'Smooth Build',
        keyBinding: 'ArrowUp',
        duration: 3000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      }
    ]
  }
];

export function getPerformanceSetup(id: string): PerformanceSetup | undefined {
  return performanceSetups.find(setup => setup.id === id);
}

export function getAllPerformanceSetups(): PerformanceSetup[] {
  return performanceSetups;
}

// Helper function to generate complete visualizer layer configurations
export function generateCompleteVisualizerLayers(): VisualizerLayerConfig[] {
  // Only include electric-pattern with key '1'
  return [
    {
      visualizerId: 'electric-pattern',
      keyBinding: '1',
      defaultActive: true,
      customSettings: { opacity: 0.9, speed: 1.0, intensity: 1.0 }
    }
  ];
}