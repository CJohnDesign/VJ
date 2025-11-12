export interface AudioData {
  volume: number;
  bass: number;
  mid: number;
  treble: number;
  frequencies: Float32Array;
}

export type AudioSource = 'microphone' | 'file';

export class AudioAnalyzer {
  private audioContext?: AudioContext;
  private analyser?: AnalyserNode;

  // DEPRECATED: Microphone functionality - saved for potential future use but not exposed in UI
  // Do not reinstate unless explicitly requested
  private microphone?: MediaStreamAudioSourceNode;

  private audioElement?: HTMLAudioElement;
  private audioSource?: MediaElementAudioSourceNode;
  private dataArray?: Uint8Array;
  private frequencyData?: Uint8Array;
  private isActive = false;
  private currentSource: AudioSource = 'file'; // Default to file mode
  private currentSong?: string;

  async initialize(): Promise<void> {
    try {
      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;

      const bufferLength = this.analyser.frequencyBinCount;
      this.dataArray = new Uint8Array(bufferLength);
      this.frequencyData = new Uint8Array(bufferLength);

      // No auto-initialization - will be initialized when a song is loaded
      this.isActive = true;
    } catch (error) {
      console.error('Failed to initialize audio analyzer:', error);
    }
  }

  // DEPRECATED: Microphone functionality - saved for potential future use
  // Do not reinstate unless explicitly requested
  private async initializeMicrophone(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.microphone = this.audioContext!.createMediaStreamSource(stream);
      this.microphone.connect(this.analyser!);
      this.currentSource = 'microphone';
      this.isActive = true;
    } catch (error) {
      console.error('Failed to initialize microphone:', error);
      throw error;
    }
  }

  async switchToFile(songId: string, filePath: string): Promise<void> {
    if (!this.audioContext || !this.analyser) {
      throw new Error('Audio context not initialized');
    }

    // Disconnect current sources
    this.disconnectSources();

    // Create audio element
    this.audioElement = new Audio(filePath);
    this.audioElement.crossOrigin = 'anonymous';
    this.audioElement.preload = 'auto';

    // Add error handling for audio loading
    this.audioElement.addEventListener('error', (e) => {
      console.error('Audio element error:', e);
    });

    this.audioElement.addEventListener('loadedmetadata', () => {
      console.log('Audio metadata loaded:', filePath, 'Duration:', this.audioElement?.duration);
    });

    this.audioElement.addEventListener('canplaythrough', () => {
      console.log('Audio can play through:', filePath);
    });

    // Create audio source node
    this.audioSource = this.audioContext.createMediaElementSource(this.audioElement);
    this.audioSource.connect(this.analyser);

    // Also connect to destination for playback
    this.audioSource.connect(this.audioContext.destination);

    this.currentSource = 'file';
    this.currentSong = songId;
    this.isActive = true;
  }

  // DEPRECATED: Microphone functionality - saved for potential future use
  // Do not reinstate unless explicitly requested
  async switchToMicrophone(): Promise<void> {
    if (!this.audioContext || !this.analyser) {
      throw new Error('Audio context not initialized');
    }

    // Disconnect current sources
    this.disconnectSources();

    // Reinitialize microphone
    await this.initializeMicrophone();
  }

  private disconnectSources(): void {
    if (this.microphone) {
      this.microphone.disconnect();
      this.microphone = undefined;
    }

    if (this.audioSource) {
      this.audioSource.disconnect();
      this.audioSource = undefined;
    }

    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement = undefined;
    }

    this.currentSong = undefined;
  }

  getAudioData(): AudioData {
    if (!this.analyser || !this.dataArray || !this.frequencyData) {
      return { volume: 0, bass: 0, mid: 0, treble: 0, frequencies: new Float32Array(128) };
    }

    this.analyser.getByteFrequencyData(this.frequencyData);
    this.analyser.getByteTimeDomainData(this.dataArray);

    const volume = this.calculateVolume();
    const bass = this.calculateFrequencyRange(0, 8);
    const mid = this.calculateFrequencyRange(8, 32);
    const treble = this.calculateFrequencyRange(32, 128);

    const frequencies = new Float32Array(this.frequencyData.length);
    for (let i = 0; i < this.frequencyData.length; i++) {
      frequencies[i] = this.frequencyData[i] / 255.0;
    }

    return { volume, bass, mid, treble, frequencies };
  }

  private calculateVolume(): number {
    if (!this.dataArray) return 0;

    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) {
      const amplitude = (this.dataArray[i] - 128) / 128;
      sum += amplitude * amplitude;
    }
    return Math.sqrt(sum / this.dataArray.length);
  }

  private calculateFrequencyRange(start: number, end: number): number {
    if (!this.frequencyData) return 0;

    let sum = 0;
    for (let i = start; i < Math.min(end, this.frequencyData.length); i++) {
      sum += this.frequencyData[i];
    }
    return sum / ((end - start) * 255);
  }

  // Audio playback controls (for file mode)
  async play(): Promise<void> {
    if (this.audioElement && this.currentSource === 'file') {
      try {
        // Resume audio context if needed
        if (this.audioContext?.state === 'suspended') {
          await this.audioContext.resume();
        }

        await this.audioElement.play();
        console.log('Audio playback started successfully');
      } catch (error) {
        console.error('Failed to start playback:', error);
        throw error;
      }
    }
  }

  pause(): void {
    if (this.audioElement && this.currentSource === 'file') {
      this.audioElement.pause();
    }
  }

  stop(): void {
    if (this.audioElement && this.currentSource === 'file') {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
    }
  }

  setVolume(volume: number): void {
    if (this.audioElement && this.currentSource === 'file') {
      this.audioElement.volume = Math.max(0, Math.min(1, volume));
    }
  }

  getCurrentTime(): number {
    if (this.audioElement && this.currentSource === 'file') {
      return this.audioElement.currentTime;
    }
    return 0;
  }

  getDuration(): number {
    if (this.audioElement && this.currentSource === 'file') {
      return this.audioElement.duration || 0;
    }
    return 0;
  }

  seek(time: number): void {
    if (this.audioElement && this.currentSource === 'file') {
      const duration = this.getDuration();
      if (duration > 0) {
        this.audioElement.currentTime = Math.max(0, Math.min(time, duration));
      }
    }
  }

  isPlaying(): boolean {
    if (this.audioElement && this.currentSource === 'file') {
      return !this.audioElement.paused;
    }
    // DEPRECATED: Microphone check removed from UI but kept for completeness
    return this.currentSource === 'microphone' && this.isActive;
  }

  async togglePlayback(): Promise<void> {
    if (this.isPlaying()) {
      this.pause();
    } else {
      await this.play();
    }
  }

  dispose(): void {
    this.disconnectSources();
    if (this.audioContext) {
      this.audioContext.close();
    }
    this.isActive = false;
  }

  get active(): boolean {
    return this.isActive;
  }

  get source(): AudioSource {
    return this.currentSource;
  }

  get currentSongId(): string | undefined {
    return this.currentSong;
  }
}