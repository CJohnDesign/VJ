import { AudioData } from './AudioAnalyzer';

export interface ShaderUniforms {
  time: number;
  resolution: [number, number];
  mouse: [number, number];
  volume: number;
  bass: number;
  mid: number;
  treble: number;
  opacity: number;
  speed: number;
  colorShift: number;
  intensity: number;
}

export class ShaderEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private program?: WebGLProgram;
  private vertexBuffer?: WebGLBuffer;
  private uniforms: { [key: string]: WebGLUniformLocation | null } = {};
  private startTime = Date.now();
  private mousePos = [0, 0];
  private shaderSource = '';

  public opacity = 1.0;
  public speed = 1.0;
  public colorShift = 0.0;
  public intensity = 1.0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl');
    if (!gl) {
      throw new Error('WebGL not supported');
    }
    this.gl = gl;
    this.setupCanvas();
    this.setupMouse();
  }

  private setupCanvas(): void {
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    const vertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1
    ]);

    this.vertexBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.vertexBuffer);
    this.gl.bufferData(this.gl.ARRAY_BUFFER, vertices, this.gl.STATIC_DRAW);
  }

  private setupMouse(): void {
    this.canvas.addEventListener('mousemove', (event) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mousePos = [
        (event.clientX - rect.left) / rect.width,
        1.0 - (event.clientY - rect.top) / rect.height
      ];
    });
  }

  async loadShader(fragmentShaderPath: string): Promise<void> {
    try {
      const response = await fetch(fragmentShaderPath);
      const fragmentSource = await response.text();
      this.shaderSource = fragmentSource;
      this.compileShaders(fragmentSource);
    } catch (error) {
      console.error('Failed to load shader:', error);
    }
  }

  loadShaderSource(fragmentSource: string): void {
    this.shaderSource = fragmentSource;
    this.compileShaders(fragmentSource);
  }

  private compileShaders(fragmentSource: string): void {
    const vertexSource = `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const vertexShader = this.createShader(this.gl.VERTEX_SHADER, vertexSource);
    if (!vertexShader) {
      throw new Error('Failed to compile vertex shader');
    }

    const fragmentShader = this.createShader(this.gl.FRAGMENT_SHADER, fragmentSource);
    if (!fragmentShader) {
      throw new Error('Failed to compile fragment shader');
    }

    this.program = this.gl.createProgram();
    if (!this.program) {
      throw new Error('Failed to create program');
    }

    this.gl.attachShader(this.program, vertexShader);
    this.gl.attachShader(this.program, fragmentShader);
    this.gl.linkProgram(this.program);

    if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
      throw new Error('Program link error: ' + this.gl.getProgramInfoLog(this.program));
    }

    this.gl.useProgram(this.program);
    this.setupUniforms();
  }

  private createShader(type: number, source: string): WebGLShader | null {
    const shader = this.gl.createShader(type);
    if (!shader) return null;

    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);

    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', this.gl.getShaderInfoLog(shader));
      this.gl.deleteShader(shader);
      return null;
    }

    return shader;
  }

  private setupUniforms(): void {
    if (!this.program) return;

    const uniformNames = [
      'u_time', 'u_resolution', 'u_mouse', 'u_volume', 'u_bass', 'u_mid',
      'u_treble', 'u_opacity', 'u_speed', 'u_colorShift', 'u_intensity'
    ];

    for (const name of uniformNames) {
      this.uniforms[name] = this.gl.getUniformLocation(this.program, name);
    }

    const positionLocation = this.gl.getAttribLocation(this.program, 'position');
    this.gl.enableVertexAttribArray(positionLocation);
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.vertexBuffer);
    this.gl.vertexAttribPointer(positionLocation, 2, this.gl.FLOAT, false, 0, 0);
  }

  render(audioData: AudioData): void {
    if (!this.program) return;

    this.gl.useProgram(this.program);

    const currentTime = (Date.now() - this.startTime) / 1000.0;

    // Set uniforms
    if (this.uniforms.u_time) {
      this.gl.uniform1f(this.uniforms.u_time, currentTime * this.speed);
    }
    if (this.uniforms.u_resolution) {
      this.gl.uniform2f(this.uniforms.u_resolution, this.canvas.width, this.canvas.height);
    }
    if (this.uniforms.u_mouse) {
      this.gl.uniform2f(this.uniforms.u_mouse, this.mousePos[0], this.mousePos[1]);
    }
    if (this.uniforms.u_volume) {
      this.gl.uniform1f(this.uniforms.u_volume, audioData.volume);
    }
    if (this.uniforms.u_bass) {
      this.gl.uniform1f(this.uniforms.u_bass, audioData.bass);
    }
    if (this.uniforms.u_mid) {
      this.gl.uniform1f(this.uniforms.u_mid, audioData.mid);
    }
    if (this.uniforms.u_treble) {
      this.gl.uniform1f(this.uniforms.u_treble, audioData.treble);
    }
    if (this.uniforms.u_opacity) {
      this.gl.uniform1f(this.uniforms.u_opacity, this.opacity);
    }
    if (this.uniforms.u_speed) {
      this.gl.uniform1f(this.uniforms.u_speed, this.speed);
    }
    if (this.uniforms.u_colorShift) {
      this.gl.uniform1f(this.uniforms.u_colorShift, this.colorShift);
    }
    if (this.uniforms.u_intensity) {
      this.gl.uniform1f(this.uniforms.u_intensity, this.intensity);
    }

    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
  }

  setOpacity(value: number): void {
    this.opacity = Math.max(0, Math.min(1, value));
  }

  setSpeed(value: number): void {
    this.speed = Math.max(0.1, Math.min(5, value));
  }

  setColorShift(value: number): void {
    this.colorShift = value % (Math.PI * 2);
  }

  setIntensity(value: number): void {
    this.intensity = Math.max(0, Math.min(2, value));
  }

  dispose(): void {
    if (this.program) {
      this.gl.deleteProgram(this.program);
    }
    if (this.vertexBuffer) {
      this.gl.deleteBuffer(this.vertexBuffer);
    }
  }
}