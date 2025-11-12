'use client';

import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Upload, Music, Image, Video, Layers } from 'lucide-react';
import { visualizers } from '@/data/visualizers';
import { songs as allSongs } from '@/data/songs';
import { PerformanceSetup, VisualizerLayerConfig } from '@/data/performances';

interface EditPerformanceModalProps {
  performance: PerformanceSetup;
  onClose: () => void;
  onSave: () => void;
  engine?: any; // PerformanceEngine instance for live updates
}

export default function EditPerformanceModal({ performance, onClose, onSave, engine }: EditPerformanceModalProps) {
  const [name, setName] = useState(performance.name);
  const [description, setDescription] = useState(performance.description);
  const [style, setStyle] = useState(performance.style);
  const [selectedShaders, setSelectedShaders] = useState<VisualizerLayerConfig[]>(performance.visualizerLayers);
  const [selectedSongs, setSelectedSongs] = useState<string[]>(performance.songs);
  const [videos, setVideos] = useState<string[]>(performance.backgroundMedia?.videos || []);
  const [images, setImages] = useState<string[]>(performance.backgroundMedia?.images || []);
  const [colorPalette, setColorPalette] = useState(performance.colorPalette);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const keyBindings = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'];

  const handleAddShader = (visualizerId: string) => {
    const nextKey = keyBindings.find(key =>
      !selectedShaders.some(s => s.keyBinding === key)
    );

    if (nextKey) {
      const newLayer: VisualizerLayerConfig = {
        visualizerId,
        keyBinding: nextKey,
        defaultActive: selectedShaders.length === 0,
        customSettings: {
          opacity: 0.8,
          speed: 1.0,
          intensity: 1.0,
          colorShift: 0.0
        }
      };
      setSelectedShaders([...selectedShaders, newLayer]);
    }
  };

  const handleRemoveShader = (index: number) => {
    setSelectedShaders(selectedShaders.filter((_, i) => i !== index));
  };

  const handleUpdateShaderSettings = (index: number, settings: Partial<VisualizerLayerConfig>) => {
    const updated = [...selectedShaders];
    updated[index] = { ...updated[index], ...settings };
    setSelectedShaders(updated);

    // Apply changes to live engine if available
    if (engine && settings.customSettings) {
      engine.updateLayerSettings(index, settings.customSettings);
    }
  };

  const handleAddSong = (songId: string) => {
    if (!selectedSongs.includes(songId)) {
      setSelectedSongs([...selectedSongs, songId]);
    }
  };

  const handleRemoveSong = (songId: string) => {
    setSelectedSongs(selectedSongs.filter(s => s !== songId));
  };

  const handleFileUpload = async (files: FileList, type: 'audio' | 'video' | 'image') => {
    setIsUploading(true);
    const formData = new FormData();

    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
    formData.append('performanceId', performance.id);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (response.ok && data.paths) {
        if (type === 'video') {
          setVideos([...videos, ...data.paths]);
        } else if (type === 'image') {
          setImages([...images, ...data.paths]);
        } else if (type === 'audio' && data.paths[0]) {
          handleAddSong(`${performance.id}-audio`);
        }
      }
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/edit-performance', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          performanceId: performance.id,
          performanceName: name,
          description,
          style,
          visualizerLayers: selectedShaders,
          songs: selectedSongs,
          videos,
          images,
          colorPalette,
          transitionPresets: performance.transitionPresets
        }),
      });

      const data = await response.json();

      if (response.ok) {
        onSave();
        onClose();
      } else {
        console.error('Save failed:', data.error);
      }
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-700">
        {/* Header */}
        <div className="sticky top-0 bg-gray-900 border-b border-gray-700 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white">Edit Performance</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Performance Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Style</label>
              <input
                type="text"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Shaders */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Layers size={20} />
              Visual Layers ({selectedShaders.length})
            </h3>

            {/* Selected Shaders */}
            <div className="space-y-2 mb-4">
              {selectedShaders.map((layer, index) => {
                const viz = visualizers.find(v => v.id === layer.visualizerId);
                return (
                  <div key={index} className="flex items-center gap-4 p-3 bg-gray-800 rounded-lg">
                    <span className="text-xs bg-purple-600 px-2 py-1 rounded">{layer.keyBinding}</span>
                    <div className="flex-1">
                      <div className="font-medium text-white">{viz?.name || layer.visualizerId}</div>
                      <div className="flex gap-4 mt-2 text-xs flex-wrap">
                        <label className="flex items-center gap-1">
                          <span className="text-gray-400">Opacity:</span>
                          <input
                            type="number"
                            value={layer.customSettings?.opacity || 1}
                            onChange={(e) => handleUpdateShaderSettings(index, {
                              customSettings: { ...layer.customSettings, opacity: parseFloat(e.target.value) }
                            })}
                            min="0"
                            max="1"
                            step="0.1"
                            className="w-16 px-2 py-1 bg-gray-700 rounded"
                          />
                        </label>
                        <label className="flex items-center gap-1">
                          <span className="text-gray-400">Speed:</span>
                          <input
                            type="number"
                            value={layer.customSettings?.speed || 1}
                            onChange={(e) => handleUpdateShaderSettings(index, {
                              customSettings: { ...layer.customSettings, speed: parseFloat(e.target.value) }
                            })}
                            min="0"
                            max="5"
                            step="0.1"
                            className="w-16 px-2 py-1 bg-gray-700 rounded"
                          />
                        </label>
                        <label className="flex items-center gap-1">
                          <span className="text-gray-400">Intensity:</span>
                          <input
                            type="number"
                            value={layer.customSettings?.intensity || 1}
                            onChange={(e) => handleUpdateShaderSettings(index, {
                              customSettings: { ...layer.customSettings, intensity: parseFloat(e.target.value) }
                            })}
                            min="0"
                            max="5"
                            step="0.1"
                            className="w-16 px-2 py-1 bg-gray-700 rounded"
                          />
                        </label>
                        <label className="flex items-center gap-1">
                          <span className="text-gray-400">Blend:</span>
                          <select
                            value={layer.customSettings?.blendMode || 'screen'}
                            onChange={(e) => handleUpdateShaderSettings(index, {
                              customSettings: { ...layer.customSettings, blendMode: e.target.value }
                            })}
                            className="px-2 py-1 bg-gray-700 rounded"
                          >
                            <option value="normal">Normal</option>
                            <option value="screen">Screen</option>
                            <option value="multiply">Multiply</option>
                            <option value="overlay">Overlay</option>
                            <option value="lighten">Lighten</option>
                            <option value="darken">Darken</option>
                            <option value="color-dodge">Color Dodge</option>
                            <option value="color-burn">Color Burn</option>
                            <option value="hard-light">Hard Light</option>
                            <option value="soft-light">Soft Light</option>
                            <option value="difference">Difference</option>
                            <option value="exclusion">Exclusion</option>
                            <option value="hue">Hue</option>
                            <option value="saturation">Saturation</option>
                            <option value="color">Color</option>
                            <option value="luminosity">Luminosity</option>
                          </select>
                        </label>
                        <label className="flex items-center gap-1">
                          <span className="text-gray-400">Key:</span>
                          <select
                            value={layer.keyBinding}
                            onChange={(e) => handleUpdateShaderSettings(index, { keyBinding: e.target.value })}
                            className="px-2 py-1 bg-gray-700 rounded"
                          >
                            {keyBindings.map(key => (
                              <option key={key} value={key}>{key}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveShader(index)}
                      className="p-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Available Shaders */}
            <details className="bg-gray-800 rounded-lg p-3">
              <summary className="cursor-pointer text-sm text-gray-300">Add Visual Layer</summary>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {visualizers.filter(v => !selectedShaders.some(s => s.visualizerId === v.id)).map(viz => (
                  <button
                    key={viz.id}
                    onClick={() => handleAddShader(viz.id)}
                    className="text-left p-2 bg-gray-700 hover:bg-gray-600 rounded transition-colors text-sm"
                  >
                    <div className="text-white">{viz.name}</div>
                    <div className="text-xs text-gray-400">{viz.category}</div>
                  </button>
                ))}
              </div>
            </details>
          </div>

          {/* Songs */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Music size={20} />
              Songs ({selectedSongs.length})
            </h3>

            <div className="space-y-2 mb-4">
              {selectedSongs.map(songId => {
                const song = allSongs.find(s => s.id === songId);
                return (
                  <div key={songId} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                    <div>
                      <div className="font-medium text-white">{song?.title || songId}</div>
                      {song && <div className="text-sm text-gray-400">{song.artist}</div>}
                    </div>
                    <button
                      onClick={() => handleRemoveSong(songId)}
                      className="p-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            <label className="flex items-center justify-center p-4 bg-gray-800 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-gray-600">
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => e.target.files && handleFileUpload(e.target.files, 'audio')}
                className="hidden"
                disabled={isUploading}
              />
              <div className="text-center">
                <Upload size={24} className="text-gray-400 mx-auto mb-2" />
                <span className="text-sm text-gray-300">Upload Audio</span>
              </div>
            </label>
          </div>

          {/* Media */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Background Media</h3>

            <div className="grid grid-cols-2 gap-4">
              {/* Videos */}
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <Video size={16} />
                  Videos ({videos.length})
                </h4>
                <div className="space-y-2 mb-3">
                  {videos.map((video, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-800 rounded text-sm">
                      <span className="text-gray-300 truncate">{video.split('/').pop()}</span>
                      <button
                        onClick={() => setVideos(videos.filter((_, i) => i !== index))}
                        className="p-1 text-red-400 hover:bg-red-900/20 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="flex items-center justify-center p-3 bg-gray-800 border border-gray-700 rounded-lg cursor-pointer hover:border-gray-600">
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={(e) => e.target.files && handleFileUpload(e.target.files, 'video')}
                    className="hidden"
                    disabled={isUploading}
                  />
                  <span className="text-xs text-gray-400">+ Add Videos</span>
                </label>
              </div>

              {/* Images */}
              <div>
                <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <Image size={16} />
                  Images ({images.length})
                </h4>
                <div className="space-y-2 mb-3">
                  {images.map((image, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-gray-800 rounded text-sm">
                      <span className="text-gray-300 truncate">{image.split('/').pop()}</span>
                      <button
                        onClick={() => setImages(images.filter((_, i) => i !== index))}
                        className="p-1 text-red-400 hover:bg-red-900/20 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="flex items-center justify-center p-3 bg-gray-800 border border-gray-700 rounded-lg cursor-pointer hover:border-gray-600">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => e.target.files && handleFileUpload(e.target.files, 'image')}
                    className="hidden"
                    disabled={isUploading}
                  />
                  <span className="text-xs text-gray-400">+ Add Images</span>
                </label>
              </div>
            </div>
          </div>

          {/* Color Palette */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Color Palette</h3>
            <div className="flex gap-2 flex-wrap">
              {colorPalette.map((color, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => {
                      const updated = [...colorPalette];
                      updated[index] = e.target.value;
                      setColorPalette(updated);
                    }}
                    className="w-12 h-12 rounded cursor-pointer"
                  />
                  <button
                    onClick={() => setColorPalette(colorPalette.filter((_, i) => i !== index))}
                    className="p-1 text-red-400 hover:bg-red-900/20 rounded"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
              <button
                onClick={() => setColorPalette([...colorPalette, '#ffffff'])}
                className="w-12 h-12 bg-gray-800 hover:bg-gray-700 rounded flex items-center justify-center text-gray-400"
              >
                <Plus size={20} />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t border-gray-700">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving || !name}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}