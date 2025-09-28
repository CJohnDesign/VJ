export interface KeyBinding {
  key: string;
  action: string;
  shaderIndex?: number;
  videoIndex?: number;
  modifiers?: {
    shift?: boolean;
    alt?: boolean;
    ctrl?: boolean;
  };
}

export class KeyboardController {
  private bindings = new Map<string, KeyBinding>();
  private pressedKeys = new Set<string>();
  private onKeyAction?: (action: string, params?: {
    shaderIndex?: number;
    videoIndex?: number;
    transition?: 'instant' | 'fade';
  }) => void;

  constructor() {
    this.setupDefaultBindings();
    this.bindEventListeners();
  }

  private setupDefaultBindings(): void {
    // Layer controls (1-9) - Shader activation
    for (let i = 1; i <= 9; i++) {
      // Instant toggle
      this.bindings.set(i.toString(), {
        key: i.toString(),
        action: 'toggleLayer',
        shaderIndex: i - 1
      });

      // Fade toggle with Ctrl
      this.bindings.set(`Ctrl+${i}`, {
        key: i.toString(),
        action: 'fadeLayer',
        shaderIndex: i - 1,
        modifiers: { ctrl: true }
      });
    }

    // Additional layer controls for 0 and -
    this.bindings.set('0', {
      key: '0',
      action: 'toggleLayer',
      shaderIndex: 9
    });
    this.bindings.set('Ctrl+0', {
      key: '0',
      action: 'fadeLayer',
      shaderIndex: 9,
      modifiers: { ctrl: true }
    });

    this.bindings.set('-', {
      key: '-',
      action: 'toggleLayer',
      shaderIndex: 10
    });
    this.bindings.set('Ctrl+-', {
      key: '-',
      action: 'fadeLayer',
      shaderIndex: 10,
      modifiers: { ctrl: true }
    });

    // Add binding for the 12th shader (clouds) on = key
    this.bindings.set('=', {
      key: '=',
      action: 'toggleLayer',
      shaderIndex: 11
    });
    this.bindings.set('Ctrl+=', {
      key: '=',
      action: 'fadeLayer',
      shaderIndex: 11,
      modifiers: { ctrl: true }
    });

    // Video/Image switching keys in order: t,y,u,i,o,p,g,h,j,k,l,b,n,m
    const mediaKeys = ['t', 'y', 'u', 'i', 'o', 'p', 'g', 'h', 'j', 'k', 'l', 'b', 'n', 'm'];

    // Clear any existing conflicting bindings first
    mediaKeys.forEach(key => {
      this.bindings.delete(key);
      this.bindings.delete(`Ctrl+${key}`);
    });

    mediaKeys.forEach((key, index) => {
      // Instant cut
      this.bindings.set(key, {
        key: key,
        action: 'switchVideo',
        videoIndex: index
      });

      // Fade transition with Ctrl
      this.bindings.set(`Ctrl+${key}`, {
        key: key,
        action: 'switchVideo',
        videoIndex: index,
        modifiers: { ctrl: true }
      });

      console.log(`Added media bindings for ${key}: instant cut and Ctrl+${key}: fade`);
    });

    // Global controls (excluding media keys)
    this.bindings.set('q', { key: 'q', action: 'fadeAll' });
    this.bindings.set('w', { key: 'w', action: 'flashWhite' });
    this.bindings.set('e', { key: 'e', action: 'strobeMode' });
    this.bindings.set('r', { key: 'r', action: 'reverseColors' });
    // Removed 't' binding since it's now a media key

    // Transition controls (excluding media keys)
    this.bindings.set('a', { key: 'a', action: 'crossfade' });
    this.bindings.set('s', { key: 's', action: 'slideTransition' });
    this.bindings.set('d', { key: 'd', action: 'dropTransition' });
    this.bindings.set('f', { key: 'f', action: 'fadeTransition' });

    // Effect modifiers (excluding media keys)
    this.bindings.set('z', { key: 'z', action: 'increaseBass' });
    this.bindings.set('x', { key: 'x', action: 'increaseSpeed' });
    this.bindings.set('c', { key: 'c', action: 'colorShift' });
    this.bindings.set('v', { key: 'v', action: 'visualizer' });
    // Removed: y, u, i, o, p, g, h, j, k, l, b, n, m (now media keys)

    // Scene presets
    this.bindings.set('ArrowUp', { key: 'ArrowUp', action: 'buildUp' });
    this.bindings.set('ArrowDown', { key: 'ArrowDown', action: 'breakdown' });
    this.bindings.set('ArrowLeft', { key: 'ArrowLeft', action: 'previousScene' });
    this.bindings.set('ArrowRight', { key: 'ArrowRight', action: 'nextScene' });

    // Background controls
    this.bindings.set('.', { key: '.', action: 'hideBackground' });

    // Emergency controls
    this.bindings.set(' ', { key: ' ', action: 'playPause' });
    this.bindings.set('Escape', { key: 'Escape', action: 'resetAll' });
  }

  private bindEventListeners(): void {
    document.addEventListener('keydown', (event) => {
      if (event.repeat) return;

      const key = event.key;
      this.pressedKeys.add(key);

      // Check for modifier combinations
      const isShift = event.shiftKey;
      const isAlt = event.altKey;
      const isCtrl = event.ctrlKey;

      let bindingKey = key;
      let binding: KeyBinding | undefined;

      // Check for Ctrl + media keys for fade transitions
      const mediaKeys = ['t', 'y', 'u', 'i', 'o', 'p', 'g', 'h', 'j', 'k', 'l', 'b', 'n', 'm'];
      const numberKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];

      if (isCtrl && (mediaKeys.includes(key) || numberKeys.includes(key))) {
        // Handle media keys
        if (mediaKeys.includes(key)) {
          // Allow browser shortcuts for common keys, but override for media keys
          const commonBrowserKeys = ['t', 'n', 'w', 'l', 'd', 'f', 's', 'p'];

          if (commonBrowserKeys.includes(key.toLowerCase())) {
            // For browser shortcut keys, only override if it's a media key we specifically want
            // Let r (refresh) always work
            if (key === 'r' || key === 'R') {
              return;
            }
            // For other browser keys, we'll take control for fade transitions
          }
        }

        bindingKey = `Ctrl+${key}`;
        binding = this.bindings.get(bindingKey);
        console.log(`Checking Ctrl+${key}:`, binding);
      } else if (isCtrl) {
        // Allow other Ctrl combinations to work normally
        if (key === 'r' || key === 'R') {
          return; // Allow refresh
        }
        // For other Ctrl combinations not in our media keys or number keys, let browser handle
        return;
      } else {
        // Regular key binding
        binding = this.bindings.get(key);
        if (key === ' ') {
          console.log('Space key pressed:', binding);
        } else if (mediaKeys.includes(key)) {
          console.log(`Checking media key ${key}:`, binding);
        }
      }

      if (binding && this.onKeyAction) {
        event.preventDefault();
        console.log(`Executing action: ${binding.action}`, binding);

        // Determine transition type for video switching
        const transition = binding.modifiers?.ctrl ? 'fade' : 'instant';

        this.onKeyAction(binding.action, {
          shaderIndex: binding.shaderIndex,
          videoIndex: binding.videoIndex,
          transition: binding.action === 'switchVideo' ? transition : undefined
        });
      }
    });

    document.addEventListener('keyup', (event) => {
      const key = event.key;
      this.pressedKeys.delete(key);
    });
  }

  setKeyActionHandler(handler: (action: string, params?: {
    shaderIndex?: number;
    videoIndex?: number;
    transition?: 'instant' | 'fade';
  }) => void): void {
    this.onKeyAction = handler;
  }

  addBinding(key: string, action: string, shaderIndex?: number): void {
    this.bindings.set(key, { key, action, shaderIndex });
  }

  removeBinding(key: string): void {
    this.bindings.delete(key);
  }

  isKeyPressed(key: string): boolean {
    return this.pressedKeys.has(key);
  }

  getBindings(): KeyBinding[] {
    return Array.from(this.bindings.values());
  }

  dispose(): void {
    document.removeEventListener('keydown', () => {});
    document.removeEventListener('keyup', () => {});
    this.pressedKeys.clear();
  }
}