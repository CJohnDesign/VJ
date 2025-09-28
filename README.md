# VJ Performance Tool

A real-time visual performance application built with Next.js, featuring multi-layer shader mixing, audio reactivity, and live keyboard controls for VJ performances.

## 🎨 Features

- **Multi-Layer Shader System**: Mix 3-9 shader layers per performance setup
- **Real-Time Audio Analysis**: Reactive visuals that respond to microphone input
- **Live Keyboard Controls**: Instant mixing and effects with keyboard shortcuts
- **Performance Presets**: Pre-configured setups for different musical styles
- **WebGL Shaders**: High-performance GLSL fragment shaders
- **Responsive Design**: Works on various screen sizes and devices

## 🚀 Performance Setups

### 1. Retro Synthwave
- **Style**: Synthwave / Retro
- **Shaders**: Neon Grid, Pulsing Orbs, Horizon Lines, Glitch Effect
- **Perfect for**: 80s synthwave, retrowave, outrun music

### 2. Bass Drop Zone
- **Style**: Electronic / Bass Heavy
- **Shaders**: Reaction Diffusion, Concentric Orbs, Bass Visualizer, Intense Glitch, Energy Waves
- **Perfect for**: Dubstep, drum & bass, trap music

### 3. Chill Ambient
- **Style**: Ambient / Chill
- **Shaders**: Organic Flow, Soft Particles, Gentle Waves, Aurora Effect
- **Perfect for**: Ambient, chillout, downtempo music

## 🎹 Keyboard Controls

### Layer Controls (1-5)
- **1-5**: Toggle individual shader layers on/off

### Global Effects
- **Q**: Fade all layers
- **W**: Flash white effect
- **E**: Strobe mode toggle
- **R**: Reverse colors
- **T**: Time warp effect

### Transitions
- **A**: Crossfade between layers
- **S**: Slide transition
- **D**: Drop transition
- **F**: Fade transition

### Scene Controls
- **↑ (Up Arrow)**: Build-up scene
- **↓ (Down Arrow)**: Breakdown scene
- **← (Left Arrow)**: Previous scene
- **→ (Right Arrow)**: Next scene

### Effect Modifiers
- **Z**: Increase bass response
- **X**: Increase speed
- **C**: Color shift
- **V**: Visualizer mode

### Emergency Controls
- **Space**: Blackout (hide all visuals)
- **Escape**: Reset all settings

## 🛠 Getting Started

### Prerequisites
- Node.js 18+
- Modern browser with WebGL support
- Microphone access for audio reactivity

### Installation

1. Clone or download the project
2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

5. **Grant microphone permission** when prompted for audio reactivity

## 🎵 Audio Setup

The application uses your device's microphone to analyze audio in real-time. For best results:

1. **Grant microphone access** when prompted
2. **Position microphone** near speakers or audio source
3. **Adjust audio levels** - the app works best with moderate to loud audio
4. **Test reactivity** by playing music and watching the visuals respond

## 🏗 Architecture

### Core Components

- **PerformanceEngine**: Manages multiple shader layers and orchestrates the performance
- **ShaderEngine**: Handles individual WebGL shader rendering
- **AudioAnalyzer**: Real-time audio frequency analysis
- **KeyboardController**: Live performance keyboard controls

### File Structure
```
src/
├── app/
│   ├── page.tsx                    # Homepage gallery
│   └── performance/[setup-id]/     # Individual performance pages
├── lib/
│   ├── PerformanceEngine.ts        # Main performance orchestrator
│   ├── ShaderEngine.ts             # WebGL shader rendering
│   ├── AudioAnalyzer.ts            # Audio analysis
│   └── KeyboardController.ts       # Keyboard controls
├── data/
│   └── performances.ts             # Performance configurations
└── components/
    └── PerformanceControls.tsx     # UI controls component

public/shaders/
├── synthwave-grid.frag             # Neon grid shader
├── synthwave-orbs.frag             # Pulsing orbs shader
├── reaction-diffusion.frag         # Complex pattern shader
├── organic-flow.frag               # Smooth organic patterns
└── [additional shaders...]         # More visual effects
```

## 🎨 Creating Custom Shaders

Add new `.frag` files to `public/shaders/` with these uniforms available:

```glsl
uniform float u_time;          // Animation time
uniform vec2 u_resolution;     // Screen resolution
uniform float u_volume;        // Overall audio volume
uniform float u_bass;          // Bass frequency (0-1)
uniform float u_mid;           // Mid frequency (0-1)
uniform float u_treble;        // Treble frequency (0-1)
uniform float u_opacity;       // Layer opacity
uniform float u_speed;         // Animation speed multiplier
uniform float u_intensity;     // Effect intensity
uniform float u_colorShift;    // Color phase shift
```

## 🎯 Performance Tips

- **Use Chrome or Firefox** for best WebGL performance
- **Close other browser tabs** to free up GPU resources
- **Lower screen resolution** if experiencing frame drops
- **Use dedicated GPU** if available on laptops
- **Enable hardware acceleration** in browser settings

## 🔧 Customization

### Adding New Performance Setups

Edit `src/data/performances.ts` to add new setups:

```typescript
{
  id: 'my-custom-setup',
  name: 'My Custom Performance',
  description: 'Description of the visual style',
  style: 'Musical Genre',
  shaderLayers: [
    {
      shaderPath: '/shaders/my-shader.frag',
      name: 'My Effect',
      defaultActive: true,
      keyBinding: '1',
      blendMode: 'screen',
      defaultSettings: {
        opacity: 0.8,
        speed: 1.0,
        intensity: 1.2,
        colorShift: 0.0
      }
    }
    // Add more layers...
  ],
  // Configure audio and transitions...
}
```

### Modifying Audio Analysis

Adjust audio sensitivity in `src/lib/AudioAnalyzer.ts`:

```typescript
// Change FFT size for frequency resolution
this.analyser.fftSize = 512; // Higher = more detailed

// Modify frequency ranges
const bass = this.calculateFrequencyRange(0, 16);   // Extend bass range
const mid = this.calculateFrequencyRange(16, 64);   // Adjust mid range
const treble = this.calculateFrequencyRange(64, 256); // Extend treble range
```

## 🐛 Troubleshooting

### No Audio Reactivity
- Check microphone permissions in browser settings
- Ensure microphone is not muted
- Try refreshing the page and granting permission again
- Test with different audio sources

### Poor Performance
- Close other applications using GPU
- Try a different browser (Chrome recommended)
- Lower browser zoom level
- Reduce number of active shader layers

### Shaders Not Loading
- Check browser console for WebGL errors
- Ensure shader files exist in `public/shaders/`
- Verify shader syntax with WebGL validator
- Try disabling browser extensions

### Keyboard Controls Not Working
- Click on the performance area to focus
- Check if other applications are capturing keyboard
- Try different keys if specific ones don't work
- Refresh the page if controls become unresponsive

## 📝 License

This project is open source. Feel free to modify and use for your VJ performances!

## 🤝 Contributing

Contributions welcome! Areas for improvement:
- New shader effects
- Additional performance presets
- UI enhancements
- Performance optimizations
- Mobile support improvements

Built with ❤️ for the VJ community