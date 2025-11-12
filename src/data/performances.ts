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
    blendMode: string;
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
    id: 'sum',
    name: 'Sum',
    description: 'Custom performance with uploaded audio and media',
    style: 'Custom',
    previewImage: '/performances/sum/image-1.webp',
    songs: ['sum-audio'],
    visualizerLayers: [
      {
        visualizerId: 'electric-pattern',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { opacity: 0.9, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'organic-flow',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { opacity: 0.9, speed: 0.6, intensity: 0.8, colorShift: 0.0 }
      },
      {
        visualizerId: 'soft-particles',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.6, speed: 0.4, intensity: 0.6, colorShift: 0.1 }
      },
      {
        visualizerId: 'gentle-waves',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.5, speed: 0.8, intensity: 0.7, colorShift: 0.2 }
      }
    ],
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
    songs: ["fez-midnight-caravan-audio"],
    visualizerLayers: [
        {
            'visualizerId': 'aurora-effect',
            'keyBinding': '2',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.4,
                'speed': 0.5,
                'intensity': 0.9,
                'colorShift': 0.3
            }
        },
        {
            'visualizerId': 'soft-particles',
            'keyBinding': '1',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v8',
            'keyBinding': '4',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'reaction-diffusion',
            'keyBinding': '6',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'fog',
            'keyBinding': '3',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'diffraction-waves',
            'keyBinding': '5',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'waves-quantum',
            'keyBinding': '7',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        }
    ],
    colorPalette: ["#ff0040","#0040ff","#40ff00","#ff4000","#8040ff"],
    transitionPresets: [
        {
            'name': 'Cinematic Fade',
            'keyBinding': 'ArrowUp',
            'duration': 4000,
            'type': 'fade',
            'targetLayers': [
                '1',
                '2',
                '3'
            ]
        },
        {
            'name': 'Dramatic Sweep',
            'keyBinding': 'ArrowDown',
            'duration': 2000,
            'type': 'breakdown',
            'targetLayers': [
                '1',
                '2',
                '3',
                '4',
                '5'
            ]
        }
    ],
    backgroundMedia: {
      videos: ['/performances/fez-midnight-caravan/video-1.mp4', '/performances/fez-midnight-caravan/video-2.mp4', '/performances/fez-midnight-caravan/video-3.mp4', '/performances/fez-midnight-caravan/video-4.mp4', '/performances/fez-midnight-caravan/video-5.mp4', '/performances/fez-midnight-caravan/video-6.mp4', '/performances/fez-midnight-caravan/video-7.mp4', '/performances/fez-midnight-caravan/video-8.mp4', '/performances/fez-midnight-caravan/video-9.mp4', '/performances/fez-midnight-caravan/video-10.mp4'],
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
    visualizerLayers: [
      {
        visualizerId: 'gentle-waves',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { opacity: 0.5, speed: 0.8, intensity: 0.7, colorShift: 0.2 }
      },
      {
        visualizerId: 'soft-particles',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { opacity: 0.6, speed: 0.4, intensity: 0.6, colorShift: 0.1 }
      },
      {
        visualizerId: 'organic-flow',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.9, speed: 0.6, intensity: 0.8, colorShift: 0.0 }
      },
      {
        visualizerId: 'aurora-effect',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.4, speed: 0.5, intensity: 0.9, colorShift: 0.3 }
      },
      {
        visualizerId: 'synthwave-orbs',
        keyBinding: '5',
        defaultActive: false,
        customSettings: { opacity: 0.7, speed: 0.8, intensity: 1.0, colorShift: 0.2 }
      }
    ],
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
    visualizerLayers: [
      {
        visualizerId: 'electric-pattern',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { opacity: 0.9, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'reaction-diffusion',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { opacity: 1.0, speed: 1.0, intensity: 2.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'synthwave-grid',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.2, colorShift: 0.0 }
      },
      {
        visualizerId: 'energy-waves',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.7, speed: 2.5, intensity: 1.5, colorShift: 0.8 }
      }
    ],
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
    visualizerLayers: [
      {
        visualizerId: 'electric-pattern',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { opacity: 0.9, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'reaction-diffusion',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { opacity: 1.0, speed: 1.0, intensity: 2.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'concentric-orbs',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.5, intensity: 1.8, colorShift: 0.3 }
      },
      {
        visualizerId: 'bass-visualizer',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.9, speed: 2.0, intensity: 2.5, colorShift: 0.0 }
      },
      {
        visualizerId: 'energy-waves',
        keyBinding: '5',
        defaultActive: false,
        customSettings: { opacity: 0.7, speed: 2.5, intensity: 1.5, colorShift: 0.8 }
      },
      {
        visualizerId: 'synthwave-grid',
        keyBinding: '6',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.2, colorShift: 0.0 }
      }
    ],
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
    visualizerLayers: [
      {
        visualizerId: 'electric-pattern',
        keyBinding: '1',
        defaultActive: true,
        customSettings: { opacity: 0.9, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      },
      {
        visualizerId: 'synthwave-grid',
        keyBinding: '2',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.2, colorShift: 0.0 }
      },
      {
        visualizerId: 'energy-waves',
        keyBinding: '3',
        defaultActive: false,
        customSettings: { opacity: 0.7, speed: 2.5, intensity: 1.5, colorShift: 0.8 }
      },
      {
        visualizerId: 'aurora-effect',
        keyBinding: '4',
        defaultActive: false,
        customSettings: { opacity: 0.4, speed: 0.5, intensity: 0.9, colorShift: 0.3 }
      },
      {
        visualizerId: 'organic-flow',
        keyBinding: '5',
        defaultActive: false,
        customSettings: { opacity: 0.9, speed: 0.6, intensity: 0.8, colorShift: 0.0 }
      },
      {
        visualizerId: 'clouds',
        keyBinding: '6',
        defaultActive: false,
        customSettings: { opacity: 0.8, speed: 1.0, intensity: 1.0, colorShift: 0.0 }
      }
    ],
    colorPalette: ['#ff0040', '#0040ff', '#40ff00', '#ff4000', '#8040ff'],
    transitionPresets: [
      {
        name: 'Smooth Build',
        keyBinding: '9',
        duration: 3000,
        type: 'fade',
        targetLayers: ['1', '2', '3']
      }
    ]
  }
,                  {
    id: '-m-m-ri-li-k-',
    name: '(/mɛməri/) (/liːk/)',
    description: 'Empty performance - add your own visual layers and effects',
    style: 'Custom',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ["-m-m-ri-li-k--audio"],
    visualizerLayers: [
        {
            'visualizerId': 'synthwave-orbs-v11',
            'keyBinding': '6',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.125,
                'speed': 1,
                'intensity': 0.5,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v12',
            'keyBinding': '1',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'gentle-waves',
            'keyBinding': '3',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v4',
            'keyBinding': '2',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'bubbles-09',
            'keyBinding': '4',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v5',
            'keyBinding': '5',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.1,
                'speed': 0.7,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v3',
            'keyBinding': '7',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.4,
                'speed': 0.7,
                'intensity': 0.5,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'reaction-diffusion',
            'keyBinding': '8',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.3,
                'speed': 0.5,
                'intensity': 0.7,
                'colorShift': 0
            }
        }
    ],
    colorPalette: ["#ffffff","#000000"],
    transitionPresets: []
  }
,
    {
    id: 'entropy-gradient',
    name: 'ENTROPY GRADIENT',
    description: 'Empty performance - add your own visual layers and effects',
    style: 'Custom',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ["entropy-gradient-audio"],
    visualizerLayers: [
        {
            'visualizerId': 'synthwave-orbs',
            'keyBinding': '1',
            'defaultActive': true,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v2',
            'keyBinding': '2',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v3',
            'keyBinding': '3',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v4',
            'keyBinding': '4',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v5',
            'keyBinding': '5',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v6',
            'keyBinding': '6',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v7',
            'keyBinding': '7',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'synthwave-orbs-v8',
            'keyBinding': '8',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        }
    ],
    colorPalette: ["#ffffff","#000000"],
    transitionPresets: []
  }
,
  {
    id: '-frequency-archaeology-',
    name: '⟲⟳⟲⟳ FREQUENCY ARCHAEOLOGY ⟳⟲⟳⟲',
    description: 'Complex fractal pattern excavation with recursive transformations and archaeological time layers',
    style: 'Fractal Archaeological',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ['-frequency-archaeology--audio'],
    visualizerLayers: [
      {
        'visualizerId': 'frequency-archaeology',
        'keyBinding': '1',
        'defaultActive': true,
        'customSettings': {
          'opacity': 0.9,
          'speed': 1.0,
          'intensity': 1.3,
          'colorShift': 0.0
        }
      }
    ],
    colorPalette: ['#ff6b35', '#f7931e', '#ffd23f', '#06ffa5', '#118ab2', '#073b4c'], // Archaeological color palette
    transitionPresets: [
      {
        name: 'Excavation Fade',
        keyBinding: 'a',
        duration: 4000,
        type: 'fade',
        targetLayers: ['1']
      },
      {
        name: 'Time Layer Reveal',
        keyBinding: 's',
        duration: 6000,
        type: 'fade',
        targetLayers: ['1']
      }
    ]
  }
,
        {
    id: 'waves-align',
    name: 'Waves Align',
    description: 'Empty performance - add your own visual layers and effects',
    style: 'Custom',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ["waves-align-audio"],
    visualizerLayers: [
        {
            'visualizerId': 'wobble-waves',
            'keyBinding': '1',
            'defaultActive': true,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'sparkle-waves',
            'keyBinding': '2',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'diffraction-waves',
            'keyBinding': '3',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        }
    ],
    colorPalette: ["#ffffff","#000000"],
    transitionPresets: []
  }
,
                                        {
    id: 'server-crash',
    name: 'Server Crash',
    description: 'Empty performance - add your own visual layers and effects',
    style: 'Custom',
    previewImage: '/images/previews/chill-ambient.jpg',
    songs: ["server-crash-audio"],
    visualizerLayers: [
        {
            'visualizerId': 'waves-with-no-ends',
            'keyBinding': '1',
            'defaultActive': true,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'waves-inverted-reality',
            'keyBinding': '2',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0
            }
        },
        {
            'visualizerId': 'waves-fractal-explosion',
            'keyBinding': '3',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.2,
                'speed': 1,
                'intensity': 1,
                'colorShift': 0,
                'blendMode': 'exclusion'
            }
        },
        {
            'visualizerId': 'fog',
            'keyBinding': '4',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.5,
                'speed': 0.5,
                'intensity': 1,
                'colorShift': 0.3
            }
        },
        {
            'visualizerId': 'fog-masked',
            'keyBinding': '5',
            'defaultActive': false,
            'customSettings': {
                'opacity': 0.8,
                'speed': 0.6,
                'intensity': 1,
                'colorShift': 0.2
            }
        }
    ],
    colorPalette: ["#ffffff","#000000"],
    transitionPresets: []
  }
];

export function getPerformanceSetup(id: string): PerformanceSetup | undefined {
  return performanceSetups.find(setup => setup.id === id);
}

export function getAllPerformanceSetups(): PerformanceSetup[] {
  return performanceSetups;
}

// Helper function to generate empty visualizer layer configurations for new projects
export function generateEmptyVisualizerLayers(): VisualizerLayerConfig[] {
  // Return empty array for fresh start - used only by new project creation API
  return [];
}