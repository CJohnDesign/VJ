'use client';

import { useState, useEffect } from 'react';
import { AudioAnalyzer } from '@/lib/AudioAnalyzer';
import { Song, songs } from '@/data/songs';
import { Play, Pause, Square, Volume2, Clock } from 'lucide-react';

interface AudioControlsProps {
  audioAnalyzer?: AudioAnalyzer;
  availableSongs: string[]; // Song IDs for this performance
}

export default function AudioControls({ audioAnalyzer, availableSongs }: AudioControlsProps) {
  const [currentSong, setCurrentSong] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Get songs that are available for this performance
  const performanceSongs = songs.filter(song => availableSongs.includes(song.id));

  useEffect(() => {
    if (!audioAnalyzer) return;

    const updateStatus = () => {
      setIsPlaying(audioAnalyzer.isPlaying());
      setCurrentSong(audioAnalyzer.currentSongId || '');
      setCurrentTime(audioAnalyzer.getCurrentTime());
      setDuration(audioAnalyzer.getDuration());
    };

    const interval = setInterval(updateStatus, 100);
    return () => clearInterval(interval);
  }, [audioAnalyzer]);

  // Auto-load first song when component mounts
  useEffect(() => {
    if (performanceSongs.length > 0 && !currentSong && audioAnalyzer) {
      const firstSong = performanceSongs[0];
      handleSongChange(firstSong.id);
    }
  }, [performanceSongs, audioAnalyzer, currentSong]);

  const handleSongChange = async (songId: string) => {
    const song = songs.find(s => s.id === songId);
    if (song && audioAnalyzer) {
      console.log('Loading song:', song.title, 'from path:', song.filePath);
      setCurrentSong(songId);
      try {
        await audioAnalyzer.switchToFile(song.id, song.filePath);
        console.log('Song loaded successfully:', song.title);
      } catch (error) {
        console.error('Failed to load song:', song.title, error);
      }
    } else if (!audioAnalyzer) {
      console.warn('AudioAnalyzer not available yet');
      setCurrentSong(songId); // Still set the selection
    } else {
      console.error('Song not found:', songId);
    }
  };

  const handlePlay = async () => {
    if (!audioAnalyzer) {
      console.warn('AudioAnalyzer not available');
      return;
    }

    try {
      if (isPlaying) {
        console.log('Pausing audio');
        audioAnalyzer.pause();
      } else {
        console.log('Playing audio');
        audioAnalyzer.play();
      }
    } catch (error) {
      console.error('Error controlling playback:', error);
    }
  };

  const handleStop = () => {
    if (!audioAnalyzer) return;
    audioAnalyzer.stop();
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioAnalyzer) {
      audioAnalyzer.setVolume(newVolume);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentSongData = songs.find(s => s.id === currentSong);

  return (
    <div className="bg-gray-900/60 backdrop-blur-sm rounded-xl border border-gray-800 p-4 text-white">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-300">Audio</h3>
        <div className={`w-1.5 h-1.5 rounded-full ${audioAnalyzer?.active ? 'bg-gray-400' : 'bg-gray-600'}`} />
      </div>

      {/* Song Selection */}
      <div className="mb-4">
        <select
          value={currentSong}
          onChange={(e) => handleSongChange(e.target.value)}
          className="w-full bg-gray-800/50 border border-gray-700/50 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-gray-600 transition-colors"
        >
          <option value="">Select track...</option>
          {performanceSongs.map((song) => (
            <option key={song.id} value={song.id}>
              {song.artist} - {song.title}
            </option>
          ))}
        </select>
      </div>

      {/* Current Song Info */}
      {currentSongData && (
        <div className="mb-4 p-3 bg-gray-800/30 rounded-lg">
          <div className="text-sm text-white mb-1">{currentSongData.title}</div>
          <div className="text-xs text-gray-400 mb-2">{currentSongData.artist}</div>
          <div className="flex gap-1.5 text-xs">
            <span className="bg-gray-700/50 text-gray-300 px-2 py-0.5 rounded text-xs">{currentSongData.genre}</span>
            {currentSongData.bpm && (
              <span className="bg-gray-700/50 text-gray-300 px-2 py-0.5 rounded text-xs">{currentSongData.bpm}bpm</span>
            )}
          </div>
        </div>
      )}

      {/* Playback Controls */}
      {currentSong ? (
        <div className="space-y-4">
          {/* Transport Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePlay}
              disabled={!audioAnalyzer}
              className="flex items-center justify-center w-10 h-10 bg-white text-black rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              onClick={handleStop}
              disabled={!audioAnalyzer}
              className="flex items-center justify-center w-10 h-10 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Square size={16} />
            </button>

            {/* Time Display */}
            <div className="flex items-center gap-1 ml-auto text-xs text-gray-400">
              <Clock size={12} />
              <span>{formatTime(currentTime)}</span>
              {duration > 0 && <span>/ {formatTime(duration)}</span>}
            </div>
          </div>

          {/* Progress Bar */}
          {duration > 0 && (
            <div className="bg-gray-800 h-1 rounded-full overflow-hidden">
              <div
                className="bg-white h-full transition-all duration-75"
                style={{ width: `${(currentTime / duration) * 100}%` }}
              />
            </div>
          )}

          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <Volume2 size={14} className="text-gray-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="flex-1 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
            />
            <span className="text-xs text-gray-400 w-8 text-right">{Math.round(volume * 100)}</span>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <div className="text-sm">No track selected</div>
        </div>
      )}
    </div>
  );
}