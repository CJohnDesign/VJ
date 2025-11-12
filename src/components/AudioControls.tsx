'use client';

import { useState, useEffect, useRef } from 'react';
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
  const [isDragging, setIsDragging] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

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

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioAnalyzer || !progressRef.current || duration === 0) return;

    const rect = progressRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * duration;

    audioAnalyzer.seek(newTime);
  };

  const handleProgressMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleSeek(e);
  };

  const handleProgressMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      handleSeek(e);
    }
  };

  const handleProgressMouseUp = () => {
    setIsDragging(false);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentSongData = songs.find(s => s.id === currentSong);

  return (
    <div className="space-y-3">
      {/* Song Selection */}
      <div>
        <select
          value={currentSong}
          onChange={(e) => handleSongChange(e.target.value)}
          className="w-full bg-gray-700/50 border border-gray-600/50 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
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
        <div className="bg-gray-700/30 rounded-md p-3">
          <div className="text-sm font-medium text-white">{currentSongData.title}</div>
          <div className="text-xs text-gray-400 mb-2">{currentSongData.artist}</div>
          <div className="flex gap-1.5">
            <span className="bg-gray-600/60 text-gray-300 px-2 py-0.5 rounded text-xs">{currentSongData.genre}</span>
            {currentSongData.bpm && (
              <span className="bg-gray-600/60 text-gray-300 px-2 py-0.5 rounded text-xs">{currentSongData.bpm}bpm</span>
            )}
          </div>
        </div>
      )}

      {/* Transport Controls */}
      {currentSong && (
        <div className="flex items-center gap-3">
          <button
            onClick={handlePlay}
            disabled={!audioAnalyzer}
            className="flex items-center justify-center w-12 h-12 bg-white text-black rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button
            onClick={handleStop}
            disabled={!audioAnalyzer}
            className="flex items-center justify-center w-12 h-12 bg-gray-600 text-gray-200 rounded-lg hover:bg-gray-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Square size={18} />
          </button>

          {/* Time Display */}
          <div className="flex items-center gap-1 ml-auto">
            <Clock size={14} className="text-gray-400" />
            <span className="text-sm text-gray-300 font-mono">{formatTime(currentTime)}</span>
            {duration > 0 && <span className="text-sm text-gray-500 font-mono">/ {formatTime(duration)}</span>}
          </div>
        </div>
      )}

      {/* Scrubber Timeline */}
      {currentSong && duration > 0 && (
        <div className="space-y-2">
          <div
            ref={progressRef}
            className="relative bg-gray-700 h-2 rounded-full overflow-hidden cursor-pointer group"
            onMouseDown={handleProgressMouseDown}
            onMouseMove={handleProgressMouseMove}
            onMouseUp={handleProgressMouseUp}
            onMouseLeave={handleProgressMouseUp}
          >
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-full transition-all duration-75 relative"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            >
              <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
      )}

      {/* Volume Control */}
      {currentSong && (
        <div className="flex items-center gap-3">
          <Volume2 size={16} className="text-gray-400" />
          <div className="flex-1 relative">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm"
            />
          </div>
          <span className="text-sm text-gray-400 w-8 text-right font-mono">{Math.round(volume * 100)}</span>
        </div>
      )}

      {!currentSong && (
        <div className="text-center py-6 text-gray-500">
          <div className="text-sm">No track selected</div>
        </div>
      )}
    </div>
  );
}