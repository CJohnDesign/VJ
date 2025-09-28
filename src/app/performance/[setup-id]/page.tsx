'use client';

import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getPerformanceSetup } from '@/data/performances';
import { getVisualizer } from '@/data/visualizers';
import { PerformanceEngine } from '@/lib/PerformanceEngine';
import { AudioAnalyzer } from '@/lib/AudioAnalyzer';
import { KeyBinding } from '@/lib/KeyboardController';
import AudioControls from '@/components/AudioControls';

export default function PerformancePage() {
  const params = useParams();
  const setupId = params['setup-id'] as string;
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PerformanceEngine | null>(null);
  const [audioAnalyzer, setAudioAnalyzer] = useState<AudioAnalyzer | undefined>();
  const [keyBindings, setKeyBindings] = useState<KeyBinding[]>([]);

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
      } catch (error) {
        console.error('Failed to initialize performance:', error);
      }
    };

    initializePerformance();

    return () => {
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
      setAudioAnalyzer(undefined);
      setKeyBindings([]);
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
    <div className="min-h-screen bg-black overflow-hidden flex">
      {/* LEFT SIDE: Visual Controls */}
      <div className="w-80 flex-shrink-0 p-4 overflow-y-auto">
        {/* Performance Info */}
        <div className="bg-black/80 backdrop-blur-sm rounded-lg p-4 text-white mb-4">
          <h2 className="text-lg font-bold mb-2">{performanceSetup.name}</h2>
          <p className="text-xs text-gray-400 mb-4">{performanceSetup.description}</p>
          <div className="text-pink-400 font-semibold text-sm">{performanceSetup.style}</div>
        </div>

        {/* Keyboard Controls */}
        <div className="bg-black/80 backdrop-blur-sm rounded-lg p-4 text-white mb-4">
          <h3 className="text-sm font-semibold mb-3">Layer Controls:</h3>
          <div className="text-xs space-y-1">
            {performanceSetup.visualizerLayers.map((layer, index) => (
              <div key={index} className="flex justify-between">
                <span>{layer.visualizerId}</span>
                <span className="text-pink-400">{layer.keyBinding}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Media Controls */}
        <div className="bg-black/80 backdrop-blur-sm rounded-lg p-4 text-white mb-4">
          <h3 className="text-sm font-semibold mb-3">Background Media:</h3>
          <div className="text-xs space-y-2">
            {(() => {
              const mediaKeys = ['t', 'y', 'u', 'i', 'o', 'p', 'g', 'h', 'j', 'k', 'l', 'b', 'n', 'm'];
              let mediaIndex = 0;

              return (
                <>
                  {performanceSetup.backgroundMedia?.videos && (
                    <div>
                      <div className="text-gray-400 mb-1">Videos:</div>
                      {performanceSetup.backgroundMedia.videos.map((video, index) => (
                        <div key={index} className="flex justify-between pl-2">
                          <span className="truncate">Video {index + 1}</span>
                          <span className="text-cyan-400">{mediaKeys[mediaIndex++]?.toUpperCase()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {performanceSetup.backgroundMedia?.images && (
                    <div>
                      <div className="text-gray-400 mb-1 mt-2">Images:</div>
                      {performanceSetup.backgroundMedia.images.map((image, index) => (
                        <div key={index} className="flex justify-between pl-2">
                          <span className="truncate">Image {index + 1}</span>
                          <span className="text-purple-400">{mediaKeys[mediaIndex++]?.toUpperCase()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>

        {/* Key Commands */}
        <div className="bg-black/80 backdrop-blur-sm rounded-lg p-4 text-white overflow-y-auto max-h-64">
          <h3 className="text-sm font-semibold mb-3">Controls:</h3>
          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span>Play/Pause Audio</span>
              <span className="text-green-400">Space</span>
            </div>
            <div className="flex justify-between">
              <span>Quick Switch (instant)</span>
              <span className="text-cyan-400">T,Y,U,I,O,P,G,H,J,K,L,B,N,M</span>
            </div>
            <div className="flex justify-between">
              <span>Fade Transition (BPM-synced)</span>
              <span className="text-purple-400">Ctrl + [above keys]</span>
            </div>
            <div className="flex justify-between">
              <span>Hide Background</span>
              <span className="text-red-400">. (period)</span>
            </div>
            <div className="border-t border-gray-700 my-2"></div>
            <div className="flex justify-between">
              <span>Layer Toggle (instant)</span>
              <span className="text-blue-400">1,2,3,4,5,6,7,8,9,0,-,=</span>
            </div>
            <div className="flex justify-between">
              <span>Layer Fade (BPM-synced)</span>
              <span className="text-yellow-400">Ctrl + [above numbers]</span>
            </div>
            <div className="border-t border-gray-700 my-2"></div>
            {performanceSetup.transitionPresets?.map((preset, index) => (
              <div key={index} className="flex justify-between">
                <span>{preset.name}</span>
                <span className="text-orange-400">
                  {preset.keyBinding === 'ArrowUp' ? '↑' :
                   preset.keyBinding === 'ArrowDown' ? '↓' :
                   preset.keyBinding}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CENTER: Performance Canvas */}
      <div className="flex-1 relative">
        <div
          ref={containerRef}
          className="absolute inset-0 w-full h-full"
        />
      </div>

      {/* RIGHT SIDE: Split Controls */}
      <div className="w-80 flex-shrink-0 p-4 flex flex-col">
        {/* TOP: Audio Controls */}
        <div className="flex-1 mb-4">
          <AudioControls
            audioAnalyzer={audioAnalyzer}
            availableSongs={performanceSetup.songs}
          />
        </div>

        {/* BOTTOM: Additional Controls */}
        <div className="h-64 bg-black/80 backdrop-blur-sm rounded-lg p-4 text-white">
          <h3 className="text-lg font-bold mb-2">Performance Stats</h3>
          <div className="text-xs space-y-2 text-gray-400">
            <div>Layers: {performanceSetup.visualizerLayers.length}</div>
            <div>Songs: {performanceSetup.songs.length}</div>
            <div>Style: {performanceSetup.style}</div>
          </div>

          <div className="mt-4">
            <h4 className="text-sm font-semibold mb-2">Available Songs:</h4>
            <div className="text-xs text-gray-400 space-y-1">
              {performanceSetup.songs.map((songId, index) => (
                <div key={index}>• {songId}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}