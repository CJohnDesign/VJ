'use client';

import { useState, useEffect } from 'react';
import { KeyBinding } from '@/lib/KeyboardController';

interface PerformanceControlsProps {
  keyBindings: KeyBinding[];
  isVisible: boolean;
  onToggleVisibility: () => void;
}

export default function PerformanceControls({
  keyBindings,
  isVisible,
  onToggleVisibility
}: PerformanceControlsProps) {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      setPressedKeys(prev => new Set([...prev, event.key]));
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      setPressedKeys(prev => {
        const newSet = new Set(prev);
        newSet.delete(event.key);
        return newSet;
      });
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const layerControls = keyBindings.filter(binding => binding.shaderIndex !== undefined);
  const globalControls = keyBindings.filter(binding => binding.shaderIndex === undefined);

  if (!isVisible) {
    return (
      <button
        onClick={onToggleVisibility}
        className="fixed bottom-4 left-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg p-3 text-white hover:bg-black/90 transition-colors"
      >
        <span className="text-sm">Show Controls</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-50 bg-black/90 backdrop-blur-sm rounded-lg p-4 text-white max-w-md">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold">Live Controls</h3>
        <button
          onClick={onToggleVisibility}
          className="text-gray-400 hover:text-white text-sm"
        >
          Hide
        </button>
      </div>

      {/* Layer Controls */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold mb-2 text-pink-400">Shader Layers</h4>
        <div className="grid grid-cols-2 gap-2">
          {layerControls.map((binding) => (
            <div
              key={binding.key}
              className={`flex items-center justify-between p-2 rounded text-xs border transition-all ${
                pressedKeys.has(binding.key)
                  ? 'bg-pink-500/50 border-pink-400'
                  : 'bg-gray-800/50 border-gray-600'
              }`}
            >
              <span>{binding.action}</span>
              <kbd className="bg-black/50 px-2 py-1 rounded text-pink-300 font-mono">
                {binding.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>

      {/* Global Controls */}
      <div className="mb-4">
        <h4 className="text-sm font-semibold mb-2 text-cyan-400">Global Effects</h4>
        <div className="grid grid-cols-2 gap-2">
          {globalControls.slice(0, 8).map((binding) => (
            <div
              key={binding.key}
              className={`flex items-center justify-between p-2 rounded text-xs border transition-all ${
                pressedKeys.has(binding.key)
                  ? 'bg-cyan-500/50 border-cyan-400'
                  : 'bg-gray-800/50 border-gray-600'
              }`}
            >
              <span className="capitalize">
                {binding.action.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <kbd className="bg-black/50 px-2 py-1 rounded text-cyan-300 font-mono">
                {binding.key === ' ' ? 'Space' : binding.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div className="text-xs text-gray-400">
        <p>• Hold keys for continuous effects</p>
        <p>• Combine multiple layers for complex visuals</p>
        <p>• Use arrow keys for scene transitions</p>
      </div>
    </div>
  );
}