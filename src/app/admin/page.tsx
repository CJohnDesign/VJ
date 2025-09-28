'use client';

import { useState } from 'react';
import { Settings, Play, Music, Palette, Plus, Edit3, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { getAllPerformanceSetups, PerformanceSetup } from '@/data/performances';
import { songs } from '@/data/songs';
import { visualizers } from '@/data/visualizers';
import EditPerformanceModal from '@/components/EditPerformanceModal';

type ActiveTab = 'performances' | 'songs' | 'visualizers';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('performances');
  const [performances, setPerformances] = useState(getAllPerformanceSetups());
  const [songsData, setSongsData] = useState(songs);
  const [visualizersData, setVisualizersData] = useState(visualizers);
  const [editingPerformance, setEditingPerformance] = useState<PerformanceSetup | null>(null);

  // Delete functions
  const deletePerformance = async (id: string) => {
    if (!confirm('Are you sure you want to delete this performance? This will also delete all associated files.')) {
      return;
    }

    try {
      const response = await fetch('/api/delete-performance', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ performanceId: id }),
      });

      const result = await response.json();

      if (response.ok) {
        setPerformances(prev => prev.filter(p => p.id !== id));
        // Refresh page to ensure file system changes are reflected
        setTimeout(() => window.location.reload(), 500);
      } else {
        console.error('Failed to delete performance:', result.error);
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const deleteSong = async (id: string) => {
    if (!confirm('Are you sure you want to delete this song?')) {
      return;
    }

    try {
      const response = await fetch(`/api/songs/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (response.ok) {
        setSongsData(prev => prev.filter(s => s.id !== id));
        alert(`Song "${id}" deleted successfully`);
      } else {
        alert(`Failed to delete song: ${result.error}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete song');
    }
  };

  const deleteVisualizer = async (id: string) => {
    if (!confirm('Are you sure you want to delete this visualizer?')) {
      return;
    }

    try {
      const response = await fetch(`/api/visualizers/${id}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (response.ok) {
        setVisualizersData(prev => prev.filter(v => v.id !== id));
        alert(`Visualizer "${id}" deleted successfully`);
      } else {
        alert(`Failed to delete visualizer: ${result.error}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete visualizer');
    }
  };

  const TabButton = ({ id, icon: Icon, label, count }: {
    id: ActiveTab;
    icon: any;
    label: string;
    count: number;
  }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-colors ${
        activeTab === id
          ? 'bg-gray-800 text-white'
          : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
      }`}
    >
      <Icon size={16} />
      <span>{label}</span>
      <span className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full text-xs">
        {count}
      </span>
    </button>
  );

  const ActionButton = ({ onClick, icon: Icon, variant = 'default' }: {
    onClick: () => void;
    icon: any;
    variant?: 'default' | 'danger';
  }) => (
    <button
      onClick={onClick}
      className={`p-1.5 rounded transition-colors ${
        variant === 'danger'
          ? 'hover:bg-red-900/20 text-red-400 hover:text-red-300'
          : 'hover:bg-gray-700 text-gray-400 hover:text-gray-200'
      }`}
    >
      <Icon size={16} />
    </button>
  );

  return (
    <div className="min-h-screen bg-black text-white p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Settings className="text-gray-400" size={24} />
          <h1 className="text-xl font-semibold">VJ System Management</h1>
        </div>
        <Link
          href="/"
          className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors"
        >
          ← Back to Performances
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-800 pb-4">
        <TabButton
          id="performances"
          icon={Play}
          label="Performances"
          count={performances.length}
        />
        <TabButton
          id="songs"
          icon={Music}
          label="Songs"
          count={songsData.length}
        />
        <TabButton
          id="visualizers"
          icon={Palette}
          label="Visualizers"
          count={visualizersData.length}
        />
      </div>

      {/* Content Area */}
      <div className="space-y-4">
        {activeTab === 'performances' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Performances</h2>
              <Link
                href="/"
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors"
              >
                <Plus size={16} />
                Create Performance
              </Link>
            </div>

            <div className="grid gap-3">
              {performances.map((performance) => (
                <div
                  key={performance.id}
                  className="flex items-center justify-between p-3 bg-gray-900 rounded border border-gray-800"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium">{performance.name}</h3>
                      <span className="px-2 py-0.5 bg-gray-800 text-gray-300 rounded text-xs">
                        {performance.style}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">{performance.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span>{performance.visualizerLayers.length} layers</span>
                      <span>{performance.songs.length} songs</span>
                      <span>{performance.backgroundMedia?.videos.length || 0} videos</span>
                      <span>{performance.backgroundMedia?.images.length || 0} images</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <Link href={`/performance/${performance.id}`}>
                      <ActionButton onClick={() => {}} icon={Play} />
                    </Link>
                    <ActionButton onClick={() => setEditingPerformance(performance)} icon={Edit3} />
                    <ActionButton onClick={() => deletePerformance(performance.id)} icon={Trash2} variant="danger" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'songs' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Songs</h2>
              <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors">
                <Plus size={16} />
                Add Song
              </button>
            </div>

            <div className="grid gap-3">
              {songsData.map((song) => (
                <div
                  key={song.id}
                  className="flex items-center justify-between p-3 bg-gray-900 rounded border border-gray-800"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium">{song.title}</h3>
                      <span className="text-gray-400">by {song.artist}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                      <span>{song.genre}</span>
                      <span>{song.bpm} BPM</span>
                      <span>{song.duration}s</span>
                      <span>{song.energy} energy</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <ActionButton onClick={() => alert('Edit functionality coming soon')} icon={Edit3} />
                    <ActionButton onClick={() => deleteSong(song.id)} icon={Trash2} variant="danger" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'visualizers' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Visualizers</h2>
              <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded text-sm transition-colors">
                <Plus size={16} />
                Create Visualizer
              </button>
            </div>

            <div className="grid gap-3">
              {visualizersData.map((visualizer) => (
                <div
                  key={visualizer.id}
                  className="flex items-center justify-between p-3 bg-gray-900 rounded border border-gray-800"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium">{visualizer.name}</h3>
                      <span className="px-2 py-0.5 bg-gray-800 text-gray-300 rounded text-xs">
                        {visualizer.category}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1">{visualizer.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span>Complexity: {visualizer.complexity}</span>
                      <span>{visualizer.settings?.length || 0} settings</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <ActionButton onClick={() => alert('Edit functionality coming soon')} icon={Edit3} />
                    <ActionButton onClick={() => deleteVisualizer(visualizer.id)} icon={Trash2} variant="danger" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Edit Performance Modal */}
      {editingPerformance && (
        <EditPerformanceModal
          performance={editingPerformance}
          onClose={() => setEditingPerformance(null)}
          onSave={() => {
            // Reload performances after save
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}