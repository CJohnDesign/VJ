'use client';

import { useState, useRef } from 'react';
import { X, Upload, Music, Video, Image as ImageIcon, Palette } from 'lucide-react';
import { visualizers } from '@/data/visualizers';

interface CreatePerformanceModalProps {
  onClose: () => void;
}

export default function CreatePerformanceModal({ onClose }: CreatePerformanceModalProps) {
  const [performanceName, setPerformanceName] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [selectedShaders, setSelectedShaders] = useState<string[]>(visualizers.map(v => v.id)); // Start with all selected
  const [isUploading, setIsUploading] = useState(false);
  const [dragStates, setDragStates] = useState({
    audio: false,
    video: false,
    image: false
  });

  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Available shaders - all visualizers from the system
  const availableShaders = visualizers;

  const handleAudioUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      setAudioFile(file);
    }
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const videoFiles = files.filter(file => file.type.startsWith('video/'));
    setVideoFiles(prev => [...prev, ...videoFiles]);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    setImageFiles(prev => [...prev, ...imageFiles]);
  };

  const toggleShader = (shaderId: string) => {
    setSelectedShaders(prev =>
      prev.includes(shaderId)
        ? prev.filter(id => id !== shaderId)
        : [...prev, shaderId]
    );
  };

  const selectAllShaders = () => {
    setSelectedShaders(visualizers.map(v => v.id));
  };

  const clearAllShaders = () => {
    setSelectedShaders([]);
  };

  const removeVideo = (index: number) => {
    setVideoFiles(prev => prev.filter((_, i) => i !== index));
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent, type: 'audio' | 'video' | 'image') => {
    e.preventDefault();
    setDragStates(prev => ({ ...prev, [type]: true }));
  };

  const handleDragLeave = (e: React.DragEvent, type: 'audio' | 'video' | 'image') => {
    e.preventDefault();
    setDragStates(prev => ({ ...prev, [type]: false }));
  };

  const handleDrop = (e: React.DragEvent, type: 'audio' | 'video' | 'image') => {
    e.preventDefault();
    setDragStates(prev => ({ ...prev, [type]: false }));

    const files = Array.from(e.dataTransfer.files);

    if (type === 'audio') {
      const audioFile = files.find(file => file.type.startsWith('audio/'));
      if (audioFile) {
        setAudioFile(audioFile);
      }
    } else if (type === 'video') {
      const videoFiles = files.filter(file => file.type.startsWith('video/'));
      setVideoFiles(prev => [...prev, ...videoFiles]);
    } else if (type === 'image') {
      const imageFiles = files.filter(file => file.type.startsWith('image/'));
      setImageFiles(prev => [...prev, ...imageFiles]);
    }
  };

  const handleSubmit = async () => {
    if (!performanceName.trim() || !audioFile) {
      alert('Please provide a performance name and audio file');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('performanceName', performanceName);

      // Add audio file
      formData.append('audio', audioFile);

      // Add video files
      videoFiles.forEach((file, index) => {
        formData.append(`video-${index}`, file);
      });

      // Add image files
      imageFiles.forEach((file, index) => {
        formData.append(`image-${index}`, file);
      });

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }

      console.log('Upload successful:', result);

      // Create performance configuration
      const configResponse = await fetch('/api/create-performance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          performanceId: result.performanceId,
          performanceName,
          selectedShaders,
          files: result.files
        }),
      });

      const configResult = await configResponse.json();

      if (!configResponse.ok) {
        throw new Error(configResult.error || 'Failed to create performance configuration');
      }

      console.log('Performance created:', configResult);

      alert(`Performance "${performanceName}" created successfully!`);

      // Close the modal first
      onClose();

      // Redirect to the new performance
      if (configResult.redirectUrl) {
        window.location.href = configResult.redirectUrl;
      } else {
        // Fallback to home page if no redirect URL
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);
      }

    } catch (error) {
      console.error('Failed to create performance:', error);
      alert('Failed to create performance. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-white">Create New Performance</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Performance Name */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Performance Name *
            </label>
            <input
              type="text"
              value={performanceName}
              onChange={(e) => setPerformanceName(e.target.value)}
              placeholder="Enter performance name..."
              className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-pink-500 focus:outline-none"
            />
          </div>

          {/* Audio Upload */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Audio File *
            </label>
            <div
              onClick={() => audioInputRef.current?.click()}
              onDragOver={(e) => handleDragOver(e, 'audio')}
              onDragLeave={(e) => handleDragLeave(e, 'audio')}
              onDrop={(e) => handleDrop(e, 'audio')}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-300 ${
                dragStates.audio
                  ? 'border-pink-400 bg-pink-400/10 scale-105'
                  : audioFile
                    ? 'border-pink-500 bg-pink-500/5'
                    : 'border-gray-600 hover:border-pink-500 hover:bg-pink-500/5'
              }`}
            >
              {audioFile ? (
                <div className="flex items-center justify-center space-x-2">
                  <Music className="text-pink-400" size={24} />
                  <span className="text-white">{audioFile.name}</span>
                </div>
              ) : (
                <div className="text-gray-400">
                  <Upload className={`mx-auto mb-2 transition-transform ${dragStates.audio ? 'scale-110' : ''}`} size={32} />
                  <p className="font-medium">Drop audio file here or click to upload</p>
                  <p className="text-sm mt-1">Supports MP3, WAV, FLAC</p>
                  {dragStates.audio && (
                    <p className="text-pink-400 text-sm mt-2 font-semibold">Drop to upload!</p>
                  )}
                </div>
              )}
            </div>
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              onChange={handleAudioUpload}
              className="hidden"
            />
          </div>

          {/* Video Upload */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Video Files (Portrait recommended)
            </label>
            <div
              onClick={() => videoInputRef.current?.click()}
              onDragOver={(e) => handleDragOver(e, 'video')}
              onDragLeave={(e) => handleDragLeave(e, 'video')}
              onDrop={(e) => handleDrop(e, 'video')}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-300 ${
                dragStates.video
                  ? 'border-purple-400 bg-purple-400/10 scale-105'
                  : videoFiles.length > 0
                    ? 'border-purple-500 bg-purple-500/5'
                    : 'border-gray-600 hover:border-purple-500 hover:bg-purple-500/5'
              }`}
            >
              <div className="text-gray-400">
                <Video className={`mx-auto mb-2 transition-transform ${dragStates.video ? 'scale-110' : ''}`} size={32} />
                <p className="font-medium">Drop video files here or click to upload</p>
                <p className="text-sm mt-1">Supports MP4, WebM, MOV • Multiple files OK</p>
                {dragStates.video && (
                  <p className="text-purple-400 text-sm mt-2 font-semibold">Drop to upload videos!</p>
                )}
                {videoFiles.length > 0 && (
                  <p className="text-purple-400 text-sm mt-2">{videoFiles.length} video{videoFiles.length !== 1 ? 's' : ''} ready</p>
                )}
              </div>
            </div>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              multiple
              onChange={handleVideoUpload}
              className="hidden"
            />

            {videoFiles.length > 0 && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {videoFiles.map((file, index) => (
                  <div key={index} className="relative bg-gray-800 rounded-lg p-2">
                    <div className="flex items-center space-x-2">
                      <Video className="text-purple-400" size={16} />
                      <span className="text-xs text-white truncate">{file.name}</span>
                    </div>
                    <button
                      onClick={() => removeVideo(index)}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-white mb-2">
              Image Files
            </label>
            <div
              onClick={() => imageInputRef.current?.click()}
              onDragOver={(e) => handleDragOver(e, 'image')}
              onDragLeave={(e) => handleDragLeave(e, 'image')}
              onDrop={(e) => handleDrop(e, 'image')}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-300 ${
                dragStates.image
                  ? 'border-cyan-400 bg-cyan-400/10 scale-105'
                  : imageFiles.length > 0
                    ? 'border-cyan-500 bg-cyan-500/5'
                    : 'border-gray-600 hover:border-cyan-500 hover:bg-cyan-500/5'
              }`}
            >
              <div className="text-gray-400">
                <ImageIcon className={`mx-auto mb-2 transition-transform ${dragStates.image ? 'scale-110' : ''}`} size={32} />
                <p className="font-medium">Drop image files here or click to upload</p>
                <p className="text-sm mt-1">Supports JPG, PNG, GIF • Multiple files OK</p>
                {dragStates.image && (
                  <p className="text-cyan-400 text-sm mt-2 font-semibold">Drop to upload images!</p>
                )}
                {imageFiles.length > 0 && (
                  <p className="text-cyan-400 text-sm mt-2">{imageFiles.length} image{imageFiles.length !== 1 ? 's' : ''} ready</p>
                )}
              </div>
            </div>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />

            {imageFiles.length > 0 && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {imageFiles.map((file, index) => (
                  <div key={index} className="relative bg-gray-800 rounded-lg p-2">
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="text-cyan-400" size={16} />
                      <span className="text-xs text-white truncate">{file.name}</span>
                    </div>
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Shader Selection */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-semibold text-white">
                Select Shaders ({selectedShaders.length}/{availableShaders.length} selected)
              </label>
              <div className="flex space-x-2">
                <button
                  onClick={selectAllShaders}
                  className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  Select All
                </button>
                <button
                  onClick={clearAllShaders}
                  className="px-3 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                >
                  Clear All
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-h-64 overflow-y-auto pr-2">
              {availableShaders.map(shader => (
                <button
                  key={shader.id}
                  onClick={() => toggleShader(shader.id)}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    selectedShaders.includes(shader.id)
                      ? 'border-pink-500 bg-pink-500/20 text-pink-200'
                      : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  <Palette className="mx-auto mb-1" size={16} />
                  <div className="text-xs font-medium">{shader.name}</div>
                  <div className="text-xs text-gray-400 mt-1 opacity-75">
                    {shader.category}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isUploading || !performanceName.trim() || !audioFile}
              className="px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Performance</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}