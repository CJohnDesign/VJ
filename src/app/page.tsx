'use client';

import Link from "next/link";
import { useState } from "react";
import { Settings } from "lucide-react";
import { getAllPerformanceSetups } from "@/data/performances";
import CreatePerformanceModal from "@/components/CreatePerformanceModal";

export default function Home() {
  const performances = getAllPerformanceSetups();
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-purple-900/20 to-black text-white">
      <div className="container mx-auto px-6 py-12">
        <header className="relative text-center mb-16">
          {/* Admin Link */}
          <Link
            href="/admin"
            className="absolute top-0 right-0 p-2 text-gray-500 hover:text-gray-300 transition-colors"
            title="Manage System"
          >
            <Settings size={20} />
          </Link>

          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-cyan-500 to-purple-500 bg-clip-text text-transparent">
            VJ Performance Tool
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
            Live visual performance setups with multi-layer shader mixing and real-time audio analysis
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 px-8 py-3 rounded-xl font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
          >
            + Create Performance
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {performances.map((performance) => (
            <Link
              key={performance.id}
              href={`/performance/${performance.id}`}
              className="group relative bg-gray-900/50 rounded-xl border border-gray-700/50 overflow-hidden hover:border-pink-500/50 transition-all duration-300 transform hover:scale-105"
            >
              <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-cyan-500/20 animate-pulse" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="text-xs text-gray-400 mb-1">{performance.style}</div>
                  <div className="text-sm font-medium text-white/80">Preview Coming Soon</div>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold mb-2 group-hover:text-pink-400 transition-colors">
                  {performance.name}
                </h3>
                <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                  {performance.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {performance.visualizerLayers.slice(0, 3).map((layer, index) => (
                    <span
                      key={index}
                      className="text-xs px-2 py-1 bg-purple-600/30 text-purple-200 rounded-full border border-purple-500/30"
                    >
                      {layer.visualizerId}
                    </span>
                  ))}
                  {performance.visualizerLayers.length > 3 && (
                    <span className="text-xs px-2 py-1 bg-gray-600/30 text-gray-300 rounded-full border border-gray-500/30">
                      +{performance.visualizerLayers.length - 3} more
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{performance.visualizerLayers.length} layers • {performance.songs.length} songs</span>
                  <span className="text-pink-400 group-hover:text-pink-300">Launch Performance →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <footer className="text-center mt-16 text-gray-500">
          <p>Use keyboard controls for live mixing • Requires microphone access for audio reactivity</p>
        </footer>
      </div>

      {showCreateModal && (
        <CreatePerformanceModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}
