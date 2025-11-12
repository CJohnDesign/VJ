import { ShaderEngine } from './ShaderEngine';
import { AudioAnalyzer, AudioData } from './AudioAnalyzer';
import { KeyboardController } from './KeyboardController';
import { VideoBackgroundLayer, BackgroundMedia } from './VideoBackgroundLayer';
import { Visualizer, getVisualizer } from '@/data/visualizers';

export interface ShaderLayer {
  engine: ShaderEngine;
  isActive: boolean;
  canvas: HTMLCanvasElement;
  visualizer: Visualizer;
  keyBinding: string;
  customSettings?: {
    opacity: number;
    speed: number;
    intensity: number;
    colorShift: number;
  };
}

export class PerformanceEngine {
  private container: HTMLElement;
  private layers: ShaderLayer[] = [];
  private audioAnalyzer: AudioAnalyzer;
  private keyboardController: KeyboardController;
  private videoBackgroundLayer?: VideoBackgroundLayer;
  private isRunning = false;
  private animationFrame?: number;

  // Performance state
  private blackoutActive = false;
  private strobeActive = false;
  private crossfadeActive = false;
  private flashActive = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.audioAnalyzer = new AudioAnalyzer();
    this.keyboardController = new KeyboardController();
    this.setupKeyboardHandlers();
  }

  async initialize(): Promise<void> {
    await this.audioAnalyzer.initialize();
    this.setupContainer();
    this.videoBackgroundLayer = new VideoBackgroundLayer(this.container);
  }

  private setupContainer(): void {
    this.container.style.position = 'relative';
    this.container.style.width = '100%';
    this.container.style.height = '100vh';
    this.container.style.overflow = 'hidden';
    this.container.style.background = '#000';
    this.container.style.display = 'flex';
    this.container.style.justifyContent = 'center';
    this.container.style.alignItems = 'center';
  }

  async addVisualizerLayer(
    visualizerId: string,
    keyBinding: string,
    customSettings?: Partial<{ opacity: number; speed: number; intensity: number; colorShift: number; blendMode: string }>,
    index?: number
  ): Promise<number> {
    const visualizer = getVisualizer(visualizerId);
    if (!visualizer) {
      throw new Error(`Visualizer not found: ${visualizerId}`);
    }
    const canvas = document.createElement('canvas');
    const rect = this.container.getBoundingClientRect();

    // Calculate 9:16 aspect ratio with 100% height and slight width bleed (9.25:16)
    const containerHeight = rect.height;
    const aspectRatio = 9.25 / 16; // Slightly wider for bleed
    const canvasWidth = Math.floor(containerHeight * aspectRatio);
    const canvasHeight = containerHeight;

    // Set canvas resolution
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Style the canvas
    canvas.style.position = 'absolute';
    canvas.style.top = '50%';
    canvas.style.left = '50%';
    canvas.style.transform = 'translate(-50%, -50%)';
    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;
    canvas.style.pointerEvents = 'none';

    const engine = new ShaderEngine(canvas);
    await engine.loadShader(visualizer.shaderPath);

    // Apply custom settings or defaults
    const settings = {
      ...visualizer.defaultSettings,
      ...customSettings,
      blendMode: customSettings?.blendMode || visualizer.blendMode
    };
    engine.setOpacity(settings.opacity);
    engine.setSpeed(settings.speed);
    engine.setIntensity(settings.intensity);
    engine.setColorShift(settings.colorShift);

    // Set blend mode and z-index
    canvas.style.zIndex = '10'; // Above background layer
    canvas.style.mixBlendMode = settings.blendMode as any;

    const layer: ShaderLayer = {
      engine,
      isActive: false,
      canvas,
      visualizer,
      keyBinding,
      customSettings: settings
    };

    if (index !== undefined && index < this.layers.length) {
      this.layers.splice(index, 0, layer);
      this.container.insertBefore(canvas, this.container.children[index]);
    } else {
      this.layers.push(layer);
      this.container.appendChild(canvas);
    }

    return this.layers.indexOf(layer);
  }

  // Legacy method for backwards compatibility
  async addShaderLayer(shaderPath: string, index?: number): Promise<number> {
    const canvas = document.createElement('canvas');
    const rect = this.container.getBoundingClientRect();

    // Calculate 9:16 aspect ratio with 100% height and slight width bleed (9.25:16)
    const containerHeight = rect.height;
    const aspectRatio = 9.25 / 16;
    const canvasWidth = Math.floor(containerHeight * aspectRatio);
    const canvasHeight = containerHeight;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    canvas.style.position = 'absolute';
    canvas.style.top = '50%';
    canvas.style.left = '50%';
    canvas.style.transform = 'translate(-50%, -50%)';
    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '10'; // Above background layer
    canvas.style.mixBlendMode = 'screen';

    const engine = new ShaderEngine(canvas);
    await engine.loadShader(shaderPath);

    const tempVisualizer: Visualizer = {
      id: 'temp-' + Date.now(),
      name: 'Custom Shader',
      shaderPath,
      category: 'geometric',
      style: ['custom'],
      defaultSettings: { opacity: 1.0, speed: 1.0, intensity: 1.0, colorShift: 0.0 },
      blendMode: 'screen',
      description: 'Custom shader layer'
    };

    const layer: ShaderLayer = {
      engine,
      isActive: false,
      canvas,
      visualizer: tempVisualizer,
      keyBinding: '1'
    };

    if (index !== undefined && index < this.layers.length) {
      this.layers.splice(index, 0, layer);
      this.container.insertBefore(canvas, this.container.children[index]);
    } else {
      this.layers.push(layer);
      this.container.appendChild(canvas);
    }

    return this.layers.indexOf(layer);
  }

  private setupKeyboardHandlers(): void {
    this.keyboardController.setKeyActionHandler((action, params) => {
      switch (action) {
        case 'toggleLayer':
          if (params?.shaderIndex !== undefined) {
            this.toggleLayer(params.shaderIndex);
          }
          break;
        case 'fadeLayer':
          if (params?.shaderIndex !== undefined) {
            this.fadeLayer(params.shaderIndex);
          }
          break;
        case 'switchVideo':
          if (params?.videoIndex !== undefined) {
            this.showBackground(); // Always show background when switching media
            this.switchVideo(params.videoIndex, params.transition || 'instant');
          }
          break;
        case 'blackout':
          this.toggleBlackout();
          break;
        case 'flashWhite':
          this.flashWhite();
          break;
        case 'strobeMode':
          this.toggleStrobe();
          break;
        case 'fadeAll':
          this.fadeAllLayers();
          break;
        case 'crossfade':
          this.crossfadeLayers();
          break;
        case 'resetAll':
          this.resetAll();
          break;
        case 'increaseBass':
          this.modifyAllLayers('intensity', 0.1);
          break;
        case 'increaseSpeed':
          this.modifyAllLayers('speed', 0.2);
          break;
        case 'colorShift':
          this.modifyAllLayers('colorShift', 0.5);
          break;
        case 'buildUp':
          this.buildUpScene();
          break;
        case 'breakdown':
          this.breakdownScene();
          break;
        case 'playPause':
          this.toggleAudioPlayback();
          break;
        case 'hideBackground':
          this.hideBackground();
          break;
      }
    });
  }

  toggleLayer(index: number): void {
    if (index >= 0 && index < this.layers.length) {
      const layer = this.layers[index];
      layer.isActive = !layer.isActive;

      // Remove any existing transition
      layer.canvas.style.transition = 'none';

      // Hard toggle opacity
      layer.canvas.style.opacity = layer.isActive ? '1' : '0';
    }
  }

  fadeLayer(index: number): void {
    if (index >= 0 && index < this.layers.length) {
      const layer = this.layers[index];

      // Simple 1 second fade
      const fadeDuration = 1000;

      // Determine target opacity based on current opacity
      const currentOpacity = parseFloat(layer.canvas.style.opacity || '0');
      const targetOpacity = currentOpacity > 0 ? 0 : 1;

      // If fading in, set isActive immediately
      // If fading out, keep isActive true until fade completes
      if (targetOpacity > 0) {
        layer.isActive = true;
      }

      // Set up CSS transition
      layer.canvas.style.transition = `opacity ${fadeDuration}ms ease-in-out`;

      // Start the fade
      layer.canvas.style.opacity = targetOpacity.toString();

      // Only turn off isActive after fade out completes
      if (targetOpacity === 0) {
        setTimeout(() => {
          layer.isActive = false;
        }, fadeDuration);
      }

      console.log(`Fading layer ${index + 1} ${targetOpacity > 0 ? 'in' : 'out'} over ${fadeDuration}ms`);
    }
  }

  toggleBlackout(): void {
    this.blackoutActive = !this.blackoutActive;
    this.container.style.opacity = this.blackoutActive ? '0' : '1';
  }

  flashWhite(): void {
    if (this.flashActive) return;

    this.flashActive = true;
    const overlay = document.createElement('div');
    overlay.style.position = 'absolute';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100%';
    overlay.style.height = '100%';
    overlay.style.background = 'white';
    overlay.style.zIndex = '1000';
    overlay.style.opacity = '1';
    overlay.style.transition = 'opacity 0.1s ease-out';

    this.container.appendChild(overlay);

    setTimeout(() => {
      overlay.style.opacity = '0';
      setTimeout(() => {
        this.container.removeChild(overlay);
        this.flashActive = false;
      }, 100);
    }, 50);
  }

  toggleStrobe(): void {
    this.strobeActive = !this.strobeActive;
  }

  fadeAllLayers(): void {
    this.layers.forEach(layer => {
      if (layer.isActive) {
        const currentOpacity = layer.engine.opacity;
        layer.engine.setOpacity(Math.max(0, currentOpacity - 0.1));
      }
    });
  }

  crossfadeLayers(): void {
    if (this.crossfadeActive) return;

    this.crossfadeActive = true;
    const activeLayers = this.layers.filter(layer => layer.isActive);

    if (activeLayers.length >= 2) {
      const layer1 = activeLayers[0];
      const layer2 = activeLayers[1];

      const duration = 2000;
      const startTime = Date.now();

      const fade = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        layer1.engine.setOpacity(1 - progress);
        layer2.engine.setOpacity(progress);

        if (progress < 1) {
          requestAnimationFrame(fade);
        } else {
          this.crossfadeActive = false;
        }
      };

      requestAnimationFrame(fade);
    }
  }

  resetAll(): void {
    this.blackoutActive = false;
    this.strobeActive = false;
    this.crossfadeActive = false;

    this.container.style.opacity = '1';

    this.layers.forEach(layer => {
      layer.isActive = false;
      layer.canvas.style.opacity = '0';
      layer.engine.setOpacity(1);
      layer.engine.setSpeed(1);
      layer.engine.setColorShift(0);
      layer.engine.setIntensity(1);
    });
  }

  private modifyAllLayers(property: 'speed' | 'colorShift' | 'intensity', delta: number): void {
    this.layers.forEach(layer => {
      if (layer.isActive) {
        switch (property) {
          case 'speed':
            layer.engine.setSpeed(layer.engine.speed + delta);
            break;
          case 'colorShift':
            layer.engine.setColorShift(layer.engine.colorShift + delta);
            break;
          case 'intensity':
            layer.engine.setIntensity(layer.engine.intensity + delta);
            break;
        }
      }
    });
  }

  private buildUpScene(): void {
    this.layers.forEach((layer, index) => {
      setTimeout(() => {
        layer.isActive = true;
        layer.canvas.style.opacity = '1';
        layer.engine.setIntensity(1.5);
        layer.engine.setSpeed(1.2);
      }, index * 200);
    });
  }

  private breakdownScene(): void {
    this.layers.slice().reverse().forEach((layer, index) => {
      setTimeout(() => {
        layer.isActive = false;
        layer.canvas.style.opacity = '0';
      }, index * 150);
    });
  }

  start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    const render = () => {
      if (!this.isRunning) return;

      const audioData = this.audioAnalyzer.getAudioData();

      if (this.strobeActive && Math.random() > 0.7) {
        this.container.style.opacity = Math.random() > 0.5 ? '1' : '0.3';
      }

      this.layers.forEach(layer => {
        // Always render if opacity > 0, regardless of isActive state
        // This ensures animations continue during fade transitions
        const opacity = parseFloat(layer.canvas.style.opacity || '0');
        if ((layer.isActive || opacity > 0) && !this.blackoutActive) {
          layer.engine.render(audioData);
        }
      });

      this.animationFrame = requestAnimationFrame(render);
    };

    render();
  }

  stop(): void {
    this.isRunning = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  }

  // Video background controls
  loadBackgroundMedia(backgroundMedia: { videos: string[]; images: string[] }): void {
    const mediaList: BackgroundMedia[] = [];

    // Add videos
    backgroundMedia.videos.forEach((src, index) => {
      mediaList.push({
        type: 'video',
        src,
        name: `Video ${index + 1}`
      });
    });

    // Add images
    backgroundMedia.images.forEach((src, index) => {
      mediaList.push({
        type: 'image',
        src,
        name: `Image ${index + 1}`
      });
    });

    if (this.videoBackgroundLayer) {
      this.videoBackgroundLayer.loadMediaList(mediaList);
    }
  }

  private async switchVideo(index: number, transition: 'instant' | 'fade'): Promise<void> {
    if (!this.videoBackgroundLayer) {
      console.warn('Video background layer not initialized');
      return;
    }

    try {
      // Get BPM from current song for fade timing
      let bpm;
      if (transition === 'fade') {
        const currentSongId = this.audioAnalyzer.currentSongId;
        if (currentSongId) {
          // Import getSong function to get BPM
          const { getSong } = await import('@/data/songs');
          const song = getSong(currentSongId);
          bpm = song?.bpm || 120; // Default to 120 BPM if not found
        } else {
          bpm = 120; // Default BPM
        }
      }

      await this.videoBackgroundLayer.switchTo(index, transition, bpm);
      console.log(`Switched to video/image ${index + 1} with ${transition} transition${bpm ? ` (${bpm} BPM)` : ''}`);
    } catch (error) {
      console.error('Failed to switch video:', error);
    }
  }

  getAudioAnalyzer(): AudioAnalyzer {
    return this.audioAnalyzer;
  }

  private toggleAudioPlayback(): void {
    this.audioAnalyzer.togglePlayback();
  }

  private hideBackground(): void {
    const backgroundLayer = document.getElementById('video-background-layer');
    if (backgroundLayer) {
      backgroundLayer.style.opacity = '0';
      console.log('Background hidden');
    }
  }

  private showBackground(): void {
    const backgroundLayer = document.getElementById('video-background-layer');
    if (backgroundLayer) {
      backgroundLayer.style.opacity = '1';
      console.log('Background shown');
    }
  }

  dispose(): void {
    this.stop();
    this.layers.forEach(layer => {
      layer.engine.dispose();
      if (layer.canvas.parentNode) {
        layer.canvas.parentNode.removeChild(layer.canvas);
      }
    });
    this.layers = [];
    this.audioAnalyzer.dispose();
    this.keyboardController.dispose();

    if (this.videoBackgroundLayer) {
      this.videoBackgroundLayer.dispose();
    }
  }

  getKeyBindings() {
    return this.keyboardController.getBindings();
  }

  getLayerStates(): boolean[] {
    return this.layers.map(layer => layer.isActive);
  }

  getCurrentMediaIndex(): number {
    return this.videoBackgroundLayer?.getCurrentIndex() ?? -1;
  }

  clearAllLayers(): void {
    this.layers.forEach(layer => {
      layer.engine.dispose();
      if (layer.canvas.parentNode) {
        layer.canvas.parentNode.removeChild(layer.canvas);
      }
    });
    this.layers = [];
    // Clear keyboard bindings for layers
    this.keyboardController.clearLayerBindings();
  }

  rebuildKeyboardBindings(): void {
    // Clear existing layer bindings
    this.keyboardController.clearLayerBindings();

    // Add bindings for current layers
    this.layers.forEach((layer, index) => {
      this.keyboardController.addLayerBinding(layer.keyBinding, index);
    });
  }

  getLayers(): ShaderLayer[] {
    return [...this.layers];
  }

  updateLayerSettings(
    index: number,
    settings: Partial<{ opacity: number; speed: number; intensity: number; colorShift: number; blendMode: string }>
  ): void {
    if (index >= 0 && index < this.layers.length) {
      const layer = this.layers[index];

      if (settings.opacity !== undefined) {
        layer.engine.setOpacity(settings.opacity);
        if (layer.customSettings) {
          layer.customSettings.opacity = settings.opacity;
        }
      }

      if (settings.speed !== undefined) {
        layer.engine.setSpeed(settings.speed);
        if (layer.customSettings) {
          layer.customSettings.speed = settings.speed;
        }
      }

      if (settings.intensity !== undefined) {
        layer.engine.setIntensity(settings.intensity);
        if (layer.customSettings) {
          layer.customSettings.intensity = settings.intensity;
        }
      }

      if (settings.colorShift !== undefined) {
        layer.engine.setColorShift(settings.colorShift);
        if (layer.customSettings) {
          layer.customSettings.colorShift = settings.colorShift;
        }
      }

      if (settings.blendMode !== undefined) {
        layer.canvas.style.mixBlendMode = settings.blendMode as any;
        if (layer.customSettings) {
          layer.customSettings.blendMode = settings.blendMode;
        }
      }
    }
  }
}