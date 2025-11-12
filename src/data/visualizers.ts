export interface Visualizer {
  id: string;
  name: string;
  shaderPath: string;
  category: 'grid' | 'organic' | 'particle' | 'geometric' | 'glitch' | 'ambient';
  style: string[];
  defaultSettings: {
    opacity: number;
    speed: number;
    intensity: number;
    colorShift: number;
  };
  blendMode: 'normal' | 'screen' | 'add' | 'overlay' | 'multiply';
  description: string;
}

export const visualizers: Visualizer[] = [
  {
    "id": "synthwave-grid",
    "name": "Neon Grid",
    "shaderPath": "/shaders/synthwave-grid-fixed.frag",
    "category": "grid",
    "style": [
      "synthwave",
      "retro",
      "neon"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1,
      "intensity": 1.2,
      "colorShift": 0
    },
    "blendMode": "screen",
    "description": "Classic 80s-style neon grid with perspective"
  },
  {
    "id": "horizon-lines",
    "name": "Horizon Lines",
    "shaderPath": "/shaders/synthwave-horizon.frag",
    "category": "grid",
    "style": [
      "synthwave",
      "retro"
    ],
    "defaultSettings": {
      "opacity": 0.6,
      "speed": 1.2,
      "intensity": 0.8,
      "colorShift": 0
    },
    "blendMode": "screen",
    "description": "Layered horizon lines with retro aesthetics"
  },
  {
    "id": "organic-flow",
    "name": "Organic Flow",
    "shaderPath": "/shaders/organic-flow.frag",
    "category": "organic",
    "style": [
      "ambient",
      "natural",
      "flowing"
    ],
    "defaultSettings": {
      "opacity": 0.9,
      "speed": 0.6,
      "intensity": 0.8,
      "colorShift": 0
    },
    "blendMode": "normal",
    "description": "Smooth flowing organic patterns"
  },
  {
    "id": "reaction-diffusion",
    "name": "Reaction Diffusion",
    "shaderPath": "/shaders/reaction-diffusion.frag",
    "category": "organic",
    "style": [
      "complex",
      "cellular",
      "evolving"
    ],
    "defaultSettings": {
      "opacity": 1,
      "speed": 1,
      "intensity": 2,
      "colorShift": 0
    },
    "blendMode": "screen",
    "description": "Complex evolving patterns based on chemical reactions"
  },
  {
    "id": "aurora-effect",
    "name": "Aurora Effect",
    "shaderPath": "/shaders/aurora-effect.frag",
    "category": "ambient",
    "style": [
      "ambient",
      "natural",
      "ethereal"
    ],
    "defaultSettings": {
      "opacity": 0.4,
      "speed": 0.5,
      "intensity": 0.9,
      "colorShift": 0.3
    },
    "blendMode": "add",
    "description": "Northern lights inspired flowing colors"
  },
  {
    "id": "synthwave-orbs",
    "name": "Pulsing Orbs",
    "shaderPath": "/shaders/synthwave-orbs.frag",
    "category": "particle",
    "style": [
      "synthwave",
      "geometric",
      "pulsing"
    ],
    "defaultSettings": {
      "opacity": 0.7,
      "speed": 0.8,
      "intensity": 1,
      "colorShift": 0.2
    },
    "blendMode": "add",
    "description": "Animated orbs with neon glow effects"
  },
  {
    "id": "synthwave-orbs-v2",
    "name": "Crystal Lattice",
    "shaderPath": "/shaders/synthwave-orbs-v2.frag",
    "category": "particle",
    "style": [
      "synthwave",
      "geometric",
      "crystalline",
      "lattice"
    ],
    "defaultSettings": {
      "opacity": 0.7,
      "speed": 0.8,
      "intensity": 1,
      "colorShift": 0.2
    },
    "blendMode": "add",
    "description": "Hexagonal crystal lattice with stress wave deformations"
  },
  {
    "id": "synthwave-orbs-v3",
    "name": "Spiral Galaxy",
    "shaderPath": "/shaders/synthwave-orbs-v3.frag",
    "category": "particle",
    "style": [
      "cosmic",
      "spiral",
      "galaxy",
      "space"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 0.6,
      "intensity": 1.2,
      "colorShift": 0.3
    },
    "blendMode": "add",
    "description": "Rotating spiral galaxy with stellar formations and cosmic dust"
  },
  {
    "id": "synthwave-orbs-v4",
    "name": "Digital Rain",
    "shaderPath": "/shaders/synthwave-orbs-v4.frag",
    "category": "particle",
    "style": [
      "digital",
      "matrix",
      "rain",
      "code"
    ],
    "defaultSettings": {
      "opacity": 0.7,
      "speed": 1.0,
      "intensity": 1.0,
      "colorShift": 0.1
    },
    "blendMode": "screen",
    "description": "Matrix-style digital rain with cascading code streams"
  },
  {
    "id": "synthwave-orbs-v5",
    "name": "Fractal Bloom",
    "shaderPath": "/shaders/synthwave-orbs-v5.frag",
    "category": "organic",
    "style": [
      "fractal",
      "organic",
      "growth",
      "bloom"
    ],
    "defaultSettings": {
      "opacity": 0.6,
      "speed": 0.8,
      "intensity": 1.1,
      "colorShift": 0.4
    },
    "blendMode": "screen",
    "description": "Fractal branching system with organic growth patterns and flowering blooms"
  },
  {
    "id": "synthwave-orbs-v6",
    "name": "Particle Storm",
    "shaderPath": "/shaders/synthwave-orbs-v6.frag",
    "category": "particle",
    "style": [
      "chaotic",
      "storm",
      "energy",
      "turbulent"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1.2,
      "intensity": 1.3,
      "colorShift": 0.2
    },
    "blendMode": "add",
    "description": "Chaotic particle storm with turbulent motion and electric arcs"
  },
  {
    "id": "synthwave-orbs-v7",
    "name": "DNA Helix",
    "shaderPath": "/shaders/synthwave-orbs-v7.frag",
    "category": "geometric",
    "style": [
      "dna",
      "helix",
      "genetic",
      "biological"
    ],
    "defaultSettings": {
      "opacity": 0.7,
      "speed": 0.7,
      "intensity": 1.0,
      "colorShift": 0.3
    },
    "blendMode": "screen",
    "description": "Double helix DNA structure with genetic base pairs and molecular reactions"
  },
  {
    "id": "synthwave-orbs-v8",
    "name": "Liquid Mercury",
    "shaderPath": "/shaders/synthwave-orbs-v8.frag",
    "category": "organic",
    "style": [
      "liquid",
      "metallic",
      "mercury",
      "fluid"
    ],
    "defaultSettings": {
      "opacity": 0.9,
      "speed": 0.5,
      "intensity": 1.1,
      "colorShift": 0.2
    },
    "blendMode": "screen",
    "description": "Liquid mercury metaballs with metallic reflections and surface tension effects"
  },
  {
    "id": "synthwave-orbs-v10",
    "name": "Synthwave Orbs v10",
    "shaderPath": "/shaders/synthwave-orbs-v10.frag",
    "category": "organic",
    "style": [
      "synthwave",
      "orbs",
      "neon"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1,
      "intensity": 1,
      "colorShift": 0
    },
    "blendMode": "screen",
    "description": "Synthwave orbs visual effect v10"
  },
  {
    "id": "synthwave-orbs-v11",
    "name": "Synthwave Orbs v11",
    "shaderPath": "/shaders/synthwave-orbs-v11.frag",
    "category": "organic",
    "style": [
      "synthwave",
      "orbs",
      "neon"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1,
      "intensity": 1,
      "colorShift": 0
    },
    "blendMode": "screen",
    "description": "Synthwave orbs visual effect v11"
  },
  {
    "id": "synthwave-orbs-v12",
    "name": "Synthwave Orbs v12",
    "shaderPath": "/shaders/synthwave-orbs-v12.frag",
    "category": "organic",
    "style": [
      "synthwave",
      "orbs",
      "neon"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1,
      "intensity": 1,
      "colorShift": 0
    },
    "blendMode": "screen",
    "description": "Synthwave orbs visual effect v12"
  },
  {
    "id": "concentric-orbs",
    "name": "Concentric Orbs",
    "shaderPath": "/shaders/concentric-orbs.frag",
    "category": "particle",
    "style": [
      "electronic",
      "radial",
      "intense"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1.5,
      "intensity": 1.8,
      "colorShift": 0.3
    },
    "blendMode": "add",
    "description": "Concentric rings with bass reactivity"
  },
  {
    "id": "soft-particles",
    "name": "Soft Particles",
    "shaderPath": "/shaders/soft-particles.frag",
    "category": "particle",
    "style": [
      "ambient",
      "soft",
      "floating"
    ],
    "defaultSettings": {
      "opacity": 0.6,
      "speed": 0.4,
      "intensity": 0.6,
      "colorShift": 0.1
    },
    "blendMode": "screen",
    "description": "Gentle floating particles with soft glow"
  },
  {
    "id": "gentle-waves",
    "name": "Gentle Waves",
    "shaderPath": "/shaders/gentle-waves.frag",
    "category": "geometric",
    "style": [
      "ambient",
      "waves",
      "calm"
    ],
    "defaultSettings": {
      "opacity": 0.5,
      "speed": 0.8,
      "intensity": 0.7,
      "colorShift": 0.2
    },
    "blendMode": "overlay",
    "description": "Soft wave patterns with smooth transitions"
  },
  {
    "id": "bass-visualizer",
    "name": "Bass Visualizer",
    "shaderPath": "/shaders/bass-visualizer.frag",
    "category": "geometric",
    "style": [
      "bass-heavy",
      "bars",
      "reactive"
    ],
    "defaultSettings": {
      "opacity": 0.9,
      "speed": 2,
      "intensity": 2.5,
      "colorShift": 0
    },
    "blendMode": "screen",
    "description": "Bass-reactive frequency visualization"
  },
  {
    "id": "energy-waves",
    "name": "Energy Waves",
    "shaderPath": "/shaders/energy-waves.frag",
    "category": "geometric",
    "style": [
      "energetic",
      "waves",
      "intense"
    ],
    "defaultSettings": {
      "opacity": 0.7,
      "speed": 2.5,
      "intensity": 1.5,
      "colorShift": 0.8
    },
    "blendMode": "add",
    "description": "High-energy wave patterns with lightning effects"
  },
  {
    "id": "clouds",
    "name": "Clouds",
    "shaderPath": "/shaders/clouds.frag",
    "category": "ambient",
    "style": [
      "atmospheric",
      "3d",
      "cinematic"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1.0,
      "intensity": 1.0,
      "colorShift": 0.0
    },
    "blendMode": "normal",
    "description": "Realistic 3D volumetric clouds with cinematic camera movement"
  },
  {
    "id": "bubbles",
    "name": "Bubbles",
    "shaderPath": "/shaders/bubbles.frag",
    "category": "organic",
    "style": [
      "fluid",
      "cellular",
      "reactive"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1.0,
      "intensity": 1.0,
      "colorShift": 0.0
    },
    "blendMode": "screen",
    "description": "Organic bubbles with Worley noise and audio reactivity"
  },
  {
    "id": "bubbles-02",
    "name": "Bubbles 02",
    "shaderPath": "/shaders/bubbles-02.frag",
    "category": "organic",
    "style": [
      "fluid",
      "cellular",
      "calm"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 1.0,
      "intensity": 1.0,
      "colorShift": 0.0
    },
    "blendMode": "screen",
    "description": "Calm Worley bubbles with gentle movement and stable patterns"
  },
  {
    "id": "bubbles-03",
    "name": "Volume Bubbles",
    "shaderPath": "/shaders/bubbles-03.frag",
    "category": "organic",
    "style": [
      "fluid",
      "cellular",
      "volume-reactive",
      "transparent"
    ],
    "defaultSettings": {
      "opacity": 0.5,
      "speed": 1.0,
      "intensity": 1.0,
      "colorShift": 0.0
    },
    "blendMode": "add",
    "description": "Highly volume-reactive transparent bubbles with multi-dimensional responses"
  },
  {
    "id": "bubbles-04",
    "name": "Vocal Opening",
    "shaderPath": "/shaders/bubbles-04.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "vocal", "centered"],
    "defaultSettings": { "opacity": 0.7, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Vocal-focused opening effect with centered, slow bubbles responsive to mid frequencies"
  },
  {
    "id": "bubbles-05",
    "name": "Giant Bubbles",
    "shaderPath": "/shaders/bubbles-05.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "giant", "bold"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Few giant bubbles with massive Worley noise cells"
  },
  {
    "id": "bubbles-06",
    "name": "Rainbow Bubbles",
    "shaderPath": "/shaders/bubbles-06.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "rainbow", "vibrant"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Vibrant rainbow-colored bubbles that cycle through the spectrum"
  },
  {
    "id": "bubbles-07",
    "name": "Gradient Bubbles",
    "shaderPath": "/shaders/bubbles-07.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "gradient", "smooth"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Bubbles with smooth gradient coloring based on screen position"
  },
  {
    "id": "bubbles-08",
    "name": "Soft Bubbles",
    "shaderPath": "/shaders/bubbles-08.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "soft", "blurred"],
    "defaultSettings": { "opacity": 0.9, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Soft, blurred bubbles with gentle glowing edges"
  },
  {
    "id": "bubbles-09",
    "name": "Psychedelic Bubbles",
    "shaderPath": "/shaders/bubbles-09.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "psychedelic", "crazy"],
    "defaultSettings": { "opacity": 0.7, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "add",
    "description": "Wild psychedelic bubbles with extreme motion and rapidly shifting colors"
  },
  {
    "id": "fog",
    "name": "Fractal Fog",
    "shaderPath": "/shaders/fog.frag",
    "category": "ambient",
    "style": [
      "fractal",
      "fog",
      "atmospheric",
      "fbm"
    ],
    "defaultSettings": {
      "opacity": 0.6,
      "speed": 0.8,
      "intensity": 1.0,
      "colorShift": 0.2
    },
    "blendMode": "screen",
    "description": "Fractal fog patterns using FBM with audio-reactive rotation and color shifts"
  },
  {
    "id": "fog-masked",
    "name": "Masked Fog",
    "shaderPath": "/shaders/fog-masked.frag",
    "category": "ambient",
    "style": [
      "fractal",
      "fog",
      "masked",
      "atmospheric"
    ],
    "defaultSettings": {
      "opacity": 0.8,
      "speed": 0.6,
      "intensity": 1.0,
      "colorShift": 0.2
    },
    "blendMode": "screen",
    "description": "Fractal fog visible through wave pattern holes"
  },
  {
    "id": "electric-pattern",
    "name": "Electric Grid",
    "shaderPath": "/shaders/electric-pattern.frag",
    "category": "geometric",
    "style": ["electric", "grid", "circuit", "technical"],
    "defaultSettings": { "opacity": 0.9, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Animated electric circuit pattern with flowing impulses and audio-reactive nodes"
  },
  {
    "id": "frequency-archaeology",
    "name": "Frequency Archaeology",
    "shaderPath": "/shaders/frequency-archaeology.frag",
    "category": "geometric",
    "style": ["fractal", "archaeological", "complex", "iterative"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.2, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Complex fractal pattern generator with recursive transformations and archaeological layering effects"
  },
  {
    "id": "wobble-waves",
    "name": "Wobble Waves",
    "shaderPath": "/shaders/wobble-waves.frag",
    "category": "organic",
    "style": ["waves", "wobble", "radial", "pulse"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Radial wave pattern with audio-reactive pulsing and wobble effects"
  },
  {
    "id": "sparkle-waves",
    "name": "Sparkle Waves",
    "shaderPath": "/shaders/sparkle-waves.frag",
    "category": "particle",
    "style": ["sparkle", "waves", "concentric", "bass-reactive"],
    "defaultSettings": { "opacity": 0.7, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "add",
    "description": "Concentric wave machines with sparkle effects and bass-reactive wave separation"
  },
  {
    "id": "diffraction-waves",
    "name": "Diffraction Waves",
    "shaderPath": "/shaders/diffraction-waves.frag",
    "category": "organic",
    "style": ["diffraction", "waves", "optical", "layered"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Layered diffraction wave patterns with RGB color separation and audio-reactive timing"
  },
  {
    "id": "waves-with-no-ends",
    "name": "Waves With No Ends",
    "shaderPath": "/shaders/waves-with-no-ends.frag",
    "category": "organic",
    "style": ["circular", "waves", "endless", "flowing"],
    "defaultSettings": { "opacity": 0.9, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "normal",
    "description": "Endless circular wave patterns with complex layering and audio-reactive distortions"
  },
  {
    "id": "waves-inverted-reality",
    "name": "Inverted Reality",
    "shaderPath": "/shaders/waves-inverted-reality.frag",
    "category": "glitch",
    "style": ["inverted", "chaos", "backwards", "insane"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "REALITY FLIPPED! White screen, inverted XOR, backwards time, chaos harmonics!"
  },
  {
    "id": "waves-kaleidoscope",
    "name": "Kaleidoscope Madness",
    "shaderPath": "/shaders/waves-kaleidoscope.frag",
    "category": "geometric",
    "style": ["kaleidoscope", "mirror", "symmetry", "trippy"],
    "defaultSettings": { "opacity": 0.9, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "add",
    "description": "Triple kaleidoscope layers with audio-reactive mirroring and RGB color madness!"
  },
  {
    "id": "waves-quantum",
    "name": "Quantum Tunneling",
    "shaderPath": "/shaders/waves-quantum.frag",
    "category": "glitch",
    "style": ["quantum", "probability", "superposition", "uncertainty"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Quantum mechanics! Probability fields, superposition, uncertainty principle, multiple dimensions!"
  },
  {
    "id": "waves-liquid-metal",
    "name": "Liquid Metal",
    "shaderPath": "/shaders/waves-liquid-metal.frag",
    "category": "organic",
    "style": ["liquid", "metal", "chrome", "flowing"],
    "defaultSettings": { "opacity": 0.9, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Molten chrome, copper, and gold! Surface tension, viscosity, metallic reflections!"
  },
  {
    "id": "waves-fractal-explosion",
    "name": "Fractal Explosion",
    "shaderPath": "/shaders/waves-fractal-explosion.frag",
    "category": "geometric",
    "style": ["fractal", "explosion", "mandelbrot", "dimensional"],
    "defaultSettings": { "opacity": 0.8, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "add",
    "description": "5D fractal explosions! Mandelbrot iterations, dimensional bleeding, shockwaves!"
  }
];

export function getVisualizer(id: string): Visualizer | undefined {
  return visualizers.find(v => v.id === id);
}

export function getVisualizersByCategory(category: Visualizer['category']): Visualizer[] {
  return visualizers.filter(v => v.category === category);
}

export function getVisualizersByStyle(style: string): Visualizer[] {
  return visualizers.filter(v => v.style.includes(style.toLowerCase()));
}