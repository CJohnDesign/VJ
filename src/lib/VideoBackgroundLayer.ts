export interface BackgroundMedia {
  type: 'video' | 'image';
  src: string;
  name: string;
}

export class VideoBackgroundLayer {
  private container: HTMLElement;
  private currentElement?: HTMLVideoElement | HTMLImageElement;
  private nextElement?: HTMLVideoElement | HTMLImageElement;
  private mediaList: BackgroundMedia[] = [];
  private currentIndex = -1;
  private transitionDuration = 500; // ms
  private isTransitioning = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.setupContainer();
  }

  private setupContainer(): void {
    // Create background layer container
    const backgroundLayer = document.createElement('div');
    backgroundLayer.style.position = 'absolute';
    backgroundLayer.style.top = '0';
    backgroundLayer.style.left = '0';
    backgroundLayer.style.width = '100%';
    backgroundLayer.style.height = '100%';
    backgroundLayer.style.zIndex = '1'; // In front of black background but behind shaders
    backgroundLayer.style.overflow = 'hidden';
    backgroundLayer.style.backgroundColor = '#000';
    backgroundLayer.id = 'video-background-layer';

    // Insert at the beginning of container
    this.container.insertBefore(backgroundLayer, this.container.firstChild);
  }

  loadMediaList(mediaList: BackgroundMedia[]): void {
    this.mediaList = mediaList;

    // Auto-load first media if available
    if (mediaList.length > 0) {
      this.switchTo(0, 'instant');
    }
  }

  async switchTo(index: number, transition: 'instant' | 'fade' = 'instant', bpm?: number): Promise<void> {
    if (index < 0 || index >= this.mediaList.length) {
      console.warn('Invalid media index:', index, 'mediaList length:', this.mediaList.length);
      console.log('Available media:', this.mediaList);
      return;
    }

    if (this.isTransitioning) {
      console.warn('Already transitioning, ignoring switch request');
      return;
    }

    const media = this.mediaList[index];
    const backgroundLayer = document.getElementById('video-background-layer')!;

    console.log(`Switching to ${media.type} ${index + 1}: ${media.name} (${transition})`);
    console.log('Current index was:', this.currentIndex, 'switching to:', index);

    // Calculate fade duration based on BPM if provided
    if (transition === 'fade' && bpm) {
      const beatDuration = 60000 / bpm; // ms per beat
      this.transitionDuration = beatDuration * 2; // 2 beats for fade
      console.log('Fade duration set to:', this.transitionDuration, 'ms based on', bpm, 'BPM');
    }

    // Create new media element
    const newElement = await this.createMediaElement(media);
    console.log('Created new element:', newElement);

    if (transition === 'fade' && this.currentElement) {
      await this.fadeTransition(newElement, backgroundLayer);
    } else {
      this.instantTransition(newElement, backgroundLayer);
    }

    this.currentIndex = index;
    console.log('Switch completed, current index now:', this.currentIndex);
  }

  private async createMediaElement(media: BackgroundMedia): Promise<HTMLVideoElement | HTMLImageElement> {
    if (media.type === 'video') {
      const video = document.createElement('video');
      video.src = media.src;
      video.autoplay = true;
      video.loop = true;
      video.muted = true; // Required for autoplay
      video.playsInline = true;

      // Style for portrait videos to fit 9:16 aspect ratio
      video.style.position = 'absolute';
      video.style.top = '50%';
      video.style.left = '50%';
      video.style.transform = 'translate(-50%, -50%)';

      // Calculate 9:16 aspect ratio dimensions matching the canvas
      const containerHeight = this.container.getBoundingClientRect().height || window.innerHeight;
      const aspectRatio = 9.25 / 16;
      const videoWidth = Math.floor(containerHeight * aspectRatio);

      video.style.width = `${videoWidth}px`;
      video.style.height = `${containerHeight}px`;
      video.style.objectFit = 'cover';

      // Wait for video to be ready
      return new Promise((resolve, reject) => {
        video.addEventListener('loadeddata', () => resolve(video));
        video.addEventListener('error', () => reject(new Error(`Failed to load video: ${media.src}`)));

        // Timeout after 5 seconds
        setTimeout(() => reject(new Error(`Video load timeout: ${media.src}`)), 5000);
      });

    } else {
      const img = document.createElement('img');
      img.src = media.src;

      // Style for portrait images to fit 9:16 aspect ratio
      img.style.position = 'absolute';
      img.style.top = '50%';
      img.style.left = '50%';
      img.style.transform = 'translate(-50%, -50%)';

      // Calculate 9:16 aspect ratio dimensions matching the canvas
      const containerHeight = this.container.getBoundingClientRect().height || window.innerHeight;
      const aspectRatio = 9.25 / 16;
      const imageWidth = Math.floor(containerHeight * aspectRatio);

      img.style.width = `${imageWidth}px`;
      img.style.height = `${containerHeight}px`;
      img.style.objectFit = 'cover';

      // Wait for image to load
      return new Promise((resolve, reject) => {
        img.addEventListener('load', () => resolve(img));
        img.addEventListener('error', () => reject(new Error(`Failed to load image: ${media.src}`)));

        // Timeout after 5 seconds
        setTimeout(() => reject(new Error(`Image load timeout: ${media.src}`)), 5000);
      });
    }
  }

  private async fadeTransition(newElement: HTMLVideoElement | HTMLImageElement, container: HTMLElement): Promise<void> {
    this.isTransitioning = true;

    // Set initial state - new element invisible, positioned behind current
    newElement.style.opacity = '0';
    newElement.style.transition = 'none'; // No transition initially
    newElement.style.zIndex = '1';

    // Add new element to container
    container.appendChild(newElement);

    // Set current element above new element if it exists
    if (this.currentElement) {
      this.currentElement.style.zIndex = '2';
      this.currentElement.style.transition = 'none'; // Reset any existing transition
    }

    // Force a reflow to ensure styles are applied
    newElement.offsetHeight;

    // Now set up the crossfade
    newElement.style.transition = `opacity ${this.transitionDuration}ms ease-in-out`;
    if (this.currentElement) {
      this.currentElement.style.transition = `opacity ${this.transitionDuration}ms ease-in-out`;
    }

    // Start the crossfade in next frame
    requestAnimationFrame(() => {
      newElement.style.opacity = '1';
      if (this.currentElement) {
        this.currentElement.style.opacity = '0';
      }
    });

    // Wait for transition to complete
    await new Promise(resolve => setTimeout(resolve, this.transitionDuration + 50)); // Add small buffer

    // Clean up old element
    if (this.currentElement) {
      try {
        // Check if element is actually a child before removing
        if (this.currentElement.parentNode === container) {
          container.removeChild(this.currentElement);
        }
      } catch (error) {
        console.warn('Failed to remove current element during fade:', error);
      }

      // Stop video if it was a video
      if (this.currentElement instanceof HTMLVideoElement) {
        this.currentElement.pause();
      }
    }

    this.currentElement = newElement;
    this.isTransitioning = false;
  }

  private instantTransition(newElement: HTMLVideoElement | HTMLImageElement, container: HTMLElement): void {
    // Remove current element immediately
    if (this.currentElement) {
      try {
        // Check if element is actually a child before removing
        if (this.currentElement.parentNode === container) {
          container.removeChild(this.currentElement);
        }
      } catch (error) {
        console.warn('Failed to remove current element:', error);
      }

      // Stop video if it was a video
      if (this.currentElement instanceof HTMLVideoElement) {
        this.currentElement.pause();
      }
    }

    // Add new element
    newElement.style.opacity = '1';
    container.appendChild(newElement);
    this.currentElement = newElement;
  }

  getCurrentIndex(): number {
    return this.currentIndex;
  }

  getCurrentMedia(): BackgroundMedia | undefined {
    return this.mediaList[this.currentIndex];
  }

  getMediaCount(): number {
    return this.mediaList.length;
  }

  dispose(): void {
    const backgroundLayer = document.getElementById('video-background-layer');
    if (backgroundLayer) {
      backgroundLayer.remove();
    }

    if (this.currentElement instanceof HTMLVideoElement) {
      this.currentElement.pause();
    }
  }
}