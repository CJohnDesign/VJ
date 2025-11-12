'use client';

import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getPerformanceSetup } from '@/data/performances';
import { getVisualizer } from '@/data/visualizers';
import { PerformanceEngine } from '@/lib/PerformanceEngine';
import { AudioAnalyzer } from '@/lib/AudioAnalyzer';
import { KeyBinding } from '@/lib/KeyboardController';
import AudioControls from '@/components/AudioControls';
import EditPerformanceModal from '@/components/EditPerformanceModal';

export default function PerformancePage() {
  const params = useParams();
  const setupId = params['setup-id'] as string;
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PerformanceEngine | null>(null);
  const [audioAnalyzer, setAudioAnalyzer] = useState<AudioAnalyzer | undefined>();
  const [keyBindings, setKeyBindings] = useState<KeyBinding[]>([]);
  const [activeLayers, setActiveLayers] = useState<boolean[]>([]);
  const [currentMediaIndex, setCurrentMediaIndex] = useState<number>(-1);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  const performanceSetup = getPerformanceSetup(setupId);

  useEffect(() => {
    if (!performanceSetup || !containerRef.current) return;

    const initializePerformance = async () => {
      try {
        const engine = new PerformanceEngine(containerRef.current!);
        engineRef.current = engine;

        await engine.initialize();

        // Set the audio analyzer in state so components can access it
        setAudioAnalyzer(engine.getAudioAnalyzer());

        // Set the key bindings in state
        setKeyBindings(engine.getKeyBindings());

        // Initialize layer states based on default active settings
        const initialLayerStates = performanceSetup.visualizerLayers.map(layer => layer.defaultActive);
        setActiveLayers(initialLayerStates);

        // Set up a polling interval to update live states
        const stateUpdateInterval = setInterval(() => {
          if (engineRef.current) {
            // Update layer states
            const currentLayerStates = engineRef.current.getLayerStates();
            setActiveLayers(currentLayerStates);

            // Update current media index
            const currentMedia = engineRef.current.getCurrentMediaIndex();
            setCurrentMediaIndex(currentMedia);
          }
        }, 100);

        // Load background media if available
        if (performanceSetup.backgroundMedia) {
          engine.loadBackgroundMedia(performanceSetup.backgroundMedia);
        }

        // Load visualizer layers based on configuration
        for (const layerConfig of performanceSetup.visualizerLayers) {
          const layerIndex = await engine.addVisualizerLayer(
            layerConfig.visualizerId,
            layerConfig.keyBinding,
            layerConfig.customSettings
          );

          // Set initial active state
          if (layerConfig.defaultActive) {
            engine.toggleLayer(layerIndex);
          }
        }

        engine.start();

        return stateUpdateInterval;
      } catch (error) {
        console.error('Failed to initialize performance:', error);
        return null;
      }
    };

    initializePerformance().then(interval => {
      // Store interval reference for cleanup
      if (interval) {
        engineRef.current!.stateUpdateInterval = interval;
      }
    });

    return () => {
      if (engineRef.current) {
        // Clear the state update interval
        if (engineRef.current.stateUpdateInterval) {
          clearInterval(engineRef.current.stateUpdateInterval);
        }
        engineRef.current.dispose();
        engineRef.current = null;
      }
      setAudioAnalyzer(undefined);
      setKeyBindings([]);
      setActiveLayers([]);
      setCurrentMediaIndex(-1);
    };
  }, [performanceSetup]);

  if (!performanceSetup) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Performance Not Found</h1>
          <p className="text-gray-400">The requested performance setup could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-black overflow-hidden flex m-0">
      {/* LEFT SIDE: Controls in 3 rows */}
      <div className="flex-1 flex flex-col p-3 h-full">
        {/* ROW 1: Three columns */}
        <div className="flex gap-3 mb-3 flex-1">
          {/* Column 1: Song info and play controls */}
          <div className="flex-1 bg-gray-800 p-3 pt-4 text-white">
            <h3 className="text-sm font-bold mb-2">Song info and play controls</h3>
            <div className="text-xs">
              <div className="mb-2">
                <div className="font-semibold">{performanceSetup.name}</div>
                <div className="text-gray-400">{performanceSetup.description}</div>
                <div className="text-pink-400">{performanceSetup.style}</div>
              </div>
              <AudioControls
                audioAnalyzer={audioAnalyzer}
                availableSongs={performanceSetup.songs}
              />
            </div>
          </div>

          {/* Column 2: Shader, video and image options */}
          <div className="flex-1 bg-gray-800 p-3 pt-4 text-white">
            <h3 className="text-sm font-bold mb-2">Shader, video and image Options</h3>
            <div className="text-xs grid grid-cols-2 gap-x-2">

              {/* Left side - Layer Controls */}
              <div>
                <div className="text-gray-400 mb-1">Layer Controls:</div>
                {performanceSetup.visualizerLayers.map((layer, index) => (
                  <div key={index} className="flex items-center justify-between mb-1">
                    <div className="flex items-center">
                      <span className={`mr-1 ${activeLayers[index] ? 'text-green-400' : 'text-gray-500'}`}>
                        {activeLayers[index] ? '●' : '○'}
                      </span>
                      <span className="truncate">{layer.visualizerId}</span>
                    </div>
                    <span className="text-pink-400 ml-1">{layer.keyBinding}</span>
                  </div>
                ))}
              </div>

              {/* Right side - Media */}
              <div>
                <div className="text-gray-400 mb-1">Media:</div>
                {(() => {
                  const mediaKeys = ['t', 'y', 'u', 'i', 'o', 'p', 'g', 'h', 'j', 'k', 'l', 'b', 'n', 'm'];
                  const allMedia = [];

                  // Combine videos and images into one array
                  if (performanceSetup.backgroundMedia?.videos) {
                    performanceSetup.backgroundMedia.videos.forEach((video, index) => {
                      allMedia.push({ type: 'video', name: `Video ${index + 1}`, index: allMedia.length });
                    });
                  }
                  if (performanceSetup.backgroundMedia?.images) {
                    performanceSetup.backgroundMedia.images.forEach((image, index) => {
                      allMedia.push({ type: 'image', name: `Image ${index + 1}`, index: allMedia.length });
                    });
                  }

                  // Fill remaining slots up to 14 (number of media keys)
                  while (allMedia.length < mediaKeys.length) {
                    allMedia.push({ type: 'empty', name: 'Empty Slot', index: allMedia.length });
                  }

                  return allMedia.map((media, index) => (
                    <div key={index} className="flex items-center justify-between mb-1">
                      <div className="flex items-center">
                        <span className={`mr-1 ${currentMediaIndex === index ? 'text-green-400' : 'text-gray-500'}`}>
                          {currentMediaIndex === index ? '●' : '○'}
                        </span>
                        <span className={`truncate ${media.type === 'empty' ? 'text-gray-500 italic' : ''}`}>
                          {media.name}
                        </span>
                      </div>
                      <span className={`ml-1 ${media.type === 'video' ? 'text-cyan-400' : media.type === 'image' ? 'text-purple-400' : 'text-gray-500'}`}>
                        {mediaKeys[index]?.toUpperCase()}
                      </span>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>

          {/* Column 3: Lyrics section placeholder */}
          <div className="flex-1 bg-gray-800 p-3 pt-4 text-white">
            <h3 className="text-sm font-bold mb-2">Lyrics section (placeholder</h3>
            <div className="text-xs text-gray-400">
              <div>Lyrics will be displayed here</div>
              <div>During performance</div>
            </div>
          </div>
        </div>

        {/* ROW 2: Toolbar */}
        <div className="bg-gray-800 p-3 pt-4 text-white mb-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Toolbar</h3>
            <button
              onClick={() => setShowEditModal(true)}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 rounded text-xs font-medium transition-colors"
            >
              Edit
            </button>
          </div>
        </div>

        {/* ROW 3: Keyboard Shortcuts */}
        <div className="bg-gray-800 p-3 pt-4 text-white flex-1 overflow-y-auto">
          <h3 className="text-sm font-bold mb-2">Keyboard Shortcuts</h3>
          <div className="text-xs grid grid-cols-2 gap-x-4 gap-y-1">

            {/* Left Column - Left Hand */}
            <div className="space-y-2">
              <div className="text-gray-400 font-semibold mb-2">Left Hand</div>

              <div className="flex justify-between">
                <span>Toggle Shader</span>
                <span className="text-blue-400">1-8</span>
              </div>
              <div className="flex justify-between">
                <span>Fade Shader</span>
                <span className="text-yellow-400">Ctrl + 1-8</span>
              </div>
              <div className="flex justify-between">
                <span>Reset Shaders</span>
                <span className="text-red-400">Esc</span>
              </div>
              <div className="flex justify-between">
                <span>Play/Pause</span>
                <span className="text-green-400">Space</span>
              </div>
              <div className="flex justify-between">
                <span>Flash White</span>
                <span className="text-white">W</span>
              </div>
              <div className="flex justify-between">
                <span>Strobe Mode</span>
                <span className="text-orange-400">E</span>
              </div>
              <div className="flex justify-between">
                <span>Increase Bass</span>
                <span className="text-yellow-300">Z</span>
              </div>
              <div className="flex justify-between">
                <span>Increase Speed</span>
                <span className="text-cyan-300">X</span>
              </div>
              <div className="flex justify-between">
                <span>Color Shift</span>
                <span className="text-indigo-400">C</span>
              </div>
            </div>

            {/* Right Column - Right Hand */}
            <div className="space-y-2">
              <div className="text-gray-400 font-semibold mb-2">Right Hand</div>

              <div className="flex justify-between">
                <span>Switch Media</span>
                <span className="text-cyan-400">T,Y,U,I,O,P</span>
              </div>
              <div className="flex justify-between">
                <span></span>
                <span className="text-cyan-400">G,H,J,K,L</span>
              </div>
              <div className="flex justify-between">
                <span></span>
                <span className="text-cyan-400">B,N,M</span>
              </div>

              <div className="flex justify-between">
                <span>Toggle Background</span>
                <span className="text-red-400">. (period)</span>
              </div>

              <div className="flex justify-between">
                <span>Previous Scene</span>
                <span className="text-blue-400">←</span>
              </div>
              <div className="flex justify-between">
                <span>Next Scene</span>
                <span className="text-blue-400">→</span>
              </div>

              <div className="text-gray-400 font-semibold mb-1 mt-3">Custom Presets:</div>
              <div className="flex justify-between">
                <span>Empty</span>
                <span className="text-gray-500">A</span>
              </div>
              <div className="flex justify-between">
                <span>Empty</span>
                <span className="text-gray-500">S</span>
              </div>
              <div className="flex justify-between">
                <span>Empty</span>
                <span className="text-gray-500">D</span>
              </div>
              <div className="flex justify-between">
                <span>Empty</span>
                <span className="text-gray-500">F</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Visualizer (full right) */}
      <div className="w-1/2 relative">
        <a
          href="/"
          className="absolute top-2 right-2 w-10 h-10 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center text-white text-lg font-bold z-20 transition-colors cursor-pointer"
          title="Close and return to home"
        >
          ×
        </a>
        <div
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
        />
      </div>

      {/* Edit Performance Modal */}
      {showEditModal && (
        <EditPerformanceModal
          performance={performanceSetup}
          engine={engineRef.current}
          onClose={() => setShowEditModal(false)}
          onSave={() => {
            // Refresh the page by reloading
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}