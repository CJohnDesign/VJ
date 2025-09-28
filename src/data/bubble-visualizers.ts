// Additional bubble visualizers to add to main visualizers list

export const bubbleVisualizers = [
  {
    "id": "bubbles-03",
    "name": "Volume Bubbles",
    "shaderPath": "/shaders/bubbles-03.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "volume-reactive", "transparent"],
    "defaultSettings": { "opacity": 0.5, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "add",
    "description": "Highly volume-reactive transparent bubbles with multi-dimensional responses"
  },
  {
    "id": "bubbles-04",
    "name": "Tiny Bubbles",
    "shaderPath": "/shaders/bubbles-04.frag",
    "category": "organic",
    "style": ["fluid", "cellular", "tiny", "detailed"],
    "defaultSettings": { "opacity": 0.7, "speed": 1.0, "intensity": 1.0, "colorShift": 0.0 },
    "blendMode": "screen",
    "description": "Lots of tiny detailed bubbles with fine Worley noise patterns"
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
  }
];