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

      // Fade toggle with Shift
      this.bindings.set(`Shift+${i}`, {
        key: i.toString(),
        action: 'fadeLayer',
        shaderIndex: i - 1,
        modifiers: { shift: true }
      });
    }

    // Additional layer controls for 0 and -
    this.bindings.set('0', {
      key: '0',
      action: 'toggleLayer',
      shaderIndex: 9
    });
    this.bindings.set('Shift+0', {
      key: '0',
      action: 'fadeLayer',
      shaderIndex: 9,
      modifiers: { shift: true }
    });

    this.bindings.set('-', {
      key: '-',
      action: 'toggleLayer',
      shaderIndex: 10
    });
    this.bindings.set('Shift+-', {
      key: '-',
      action: 'fadeLayer',
      shaderIndex: 10,
      modifiers: { shift: true }
    });

    // Add binding for the 12th shader (clouds) on = key
    this.bindings.set('=', {
      key: '=',
      action: 'toggleLayer',
      shaderIndex: 11
    });
    this.bindings.set('Shift+=', {
      key: '=',
      action: 'fadeLayer',
      shaderIndex: 11,
      modifiers: { shift: true }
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

    // Scene presets - removed ArrowUp (buildUp) and ArrowDown (breakdown)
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

      // Use event.code to get physical key, not shifted character
      const code = event.code;
      const key = event.key;
      this.pressedKeys.add(key);

      // Check for modifier combinations
      const isShift = event.shiftKey;
      const isAlt = event.altKey;
      const isCtrl = event.ctrlKey;
      const isCmd = event.metaKey; // Command key on Mac

      let binding: KeyBinding | undefined;

      // IMPORTANT: Always allow system shortcuts with Cmd (metaKey)
      if (isCmd) {
        // Never interfere with Cmd combinations - let system handle them
        return;
      }

      // Map physical number key codes to logical keys
      const numberCodeMap: Record<string, string> = {
        'Digit1': '1', 'Digit2': '2', 'Digit3': '3', 'Digit4': '4', 'Digit5': '5',
        'Digit6': '6', 'Digit7': '7', 'Digit8': '8', 'Digit9': '9', 'Digit0': '0',
        'Minus': '-', 'Equal': '='
      };

      const mediaKeys = ['t', 'y', 'u', 'i', 'o', 'p', 'g', 'h', 'j', 'k', 'l', 'b', 'n', 'm'];
      const numberKey = numberCodeMap[code];

      // Check for Shift + number keys for shader fade
      if (isShift && numberKey) {
        binding = this.bindings.get(`Shift+${numberKey}`);
        console.log(`Checking Shift+${numberKey}:`, binding);
      } else if (isCtrl && !isCmd && mediaKeys.includes(key)) {
        // Handle fade transitions with Ctrl (not Cmd) for media keys
        binding = this.bindings.get(`Ctrl+${key}`);
        console.log(`Checking Ctrl+${key}:`, binding);
      } else if (isCtrl && !isCmd) {
        // Allow Ctrl+R for refresh and other browser shortcuts
        const allowedCtrlKeys = ['r', 'R'];
        if (allowedCtrlKeys.includes(key)) {
          return;
        }
        // For other Ctrl combinations not in our specific lists, let browser handle
        return;
      } else {
        // Regular key binding - use numberKey if available, otherwise use key
        binding = this.bindings.get(numberKey || key);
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

  clearLayerBindings(): void {
    // Remove all layer-related bindings
    const keysToRemove: string[] = [];
    this.bindings.forEach((binding, key) => {
      if (binding.action === 'toggleLayer' || binding.action === 'fadeLayer') {
        keysToRemove.push(key);
      }
    });
    keysToRemove.forEach(key => this.bindings.delete(key));
  }

  addLayerBinding(key: string, shaderIndex: number): void {
    // Add toggle binding
    this.bindings.set(key, {
      key,
      action: 'toggleLayer',
      shaderIndex
    });

    // Add fade binding with Shift
    this.bindings.set(`Shift+${key}`, {
      key,
      action: 'fadeLayer',
      shaderIndex,
      modifiers: { shift: true }
    });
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