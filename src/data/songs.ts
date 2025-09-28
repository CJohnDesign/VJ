export interface Song {
  id: string;
  title: string;
  artist: string;
  filePath: string;
  duration?: number; // in seconds
  bpm?: number;
  genre: string;
  key?: string;
  energy: 'low' | 'medium' | 'high';
  mood: string[];
  audioConfig: {
    bassResponsiveness: number;
    midResponsiveness: number;
    trebleResponsiveness: number;
    volumeThreshold: number;
    frequencySmoothing: number;
  };
}

export const songs: Song[] = [
  {
    "id": "strides",
    "title": "Strides",
    "artist": "Unknown Artist",
    "filePath": "/audio/Strides.wav",
    "duration": 180,
    "bpm": 85,
    "genre": "Ambient",
    "key": "C major",
    "energy": "low",
    "mood": [
      "calm",
      "introspective",
      "flowing"
    ],
    "audioConfig": {
      "bassResponsiveness": 0.8,
      "midResponsiveness": 1.2,
      "trebleResponsiveness": 1.5,
      "volumeThreshold": 0.05,
      "frequencySmoothing": 0.5
    }
  },
  {
    "id": "bass-heavy-demo",
    "title": "Bass Drop",
    "artist": "Electronic Beats",
    "filePath": "/audio/bass-heavy-demo.mp3",
    "duration": 200,
    "bpm": 140,
    "genre": "Electronic",
    "energy": "high",
    "mood": [
      "energetic",
      "powerful",
      "intense"
    ],
    "audioConfig": {
      "bassResponsiveness": 2.5,
      "midResponsiveness": 1.2,
      "trebleResponsiveness": 0.6,
      "volumeThreshold": 0.15,
      "frequencySmoothing": 0.2
    }
  },
  {
    "id": "sum-audio",
    "title": "Sum",
    "artist": "Unknown Artist",
    "filePath": "/performances/sum/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  },
  {
    "id": "fez-midnight-caravan-audio",
    "title": "Fez Midnight Caravan",
    "artist": "Unknown Artist",
    "filePath": "/performances/fez-midnight-caravan/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  },
  {
    "id": "summer-cruise-audio",
    "title": "Summer Cruise",
    "artist": "Unknown Artist",
    "filePath": "/performances/summer-cruise/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  },
  {
    "id": "signal-drift-audio",
    "title": "Signal Drift",
    "artist": "Unknown Artist",
    "filePath": "/performances/signal-drift/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  },
  {
    "id": "b-audio",
    "title": "Bubble Rhythm",
    "artist": "Unknown Artist",
    "filePath": "/performances/b/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Experimental",
    "energy": "medium",
    "mood": [
      "rhythmic",
      "bubbling",
      "organic"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.2,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.5,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  },
  {
    "id": "solar-compass-audio",
    "title": "Solar Compass",
    "artist": "Unknown Artist",
    "filePath": "/performances/solar-compass/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  }
,
  {
    "id": "-m-m-ri-li-k--audio",
    "title": "(/mɛməri/) (/liːk/)",
    "artist": "Unknown Artist",
    "filePath": "/performances/-m-m-ri-li-k-/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  }
,
  {
    "id": "mem-audio",
    "title": "mem",
    "artist": "Unknown Artist",
    "filePath": "/performances/mem/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  }
,
  {
    "id": "test-audio",
    "title": "test",
    "artist": "Unknown Artist",
    "filePath": "/performances/test/audio.wav",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  }
,
  {
    "id": "debug-test-audio",
    "title": "Debug Test",
    "artist": "Unknown Artist",
    "filePath": "/performances/debug-test/audio.mp3",
    "duration": 180,
    "bpm": 120,
    "genre": "Custom",
    "energy": "medium",
    "mood": [
      "custom",
      "uploaded"
    ],
    "audioConfig": {
      "bassResponsiveness": 1.0,
      "midResponsiveness": 1.0,
      "trebleResponsiveness": 1.0,
      "volumeThreshold": 0.1,
      "frequencySmoothing": 0.3
    }
  }
];

export function getSong(id: string): Song | undefined {
  return songs.find(song => song.id === id);
}

export function getSongsByGenre(genre: string): Song[] {
  return songs.filter(song => song.genre.toLowerCase() === genre.toLowerCase());
}

export function getSongsByMood(mood: string): Song[] {
  return songs.filter(song => song.mood.includes(mood.toLowerCase()));
}