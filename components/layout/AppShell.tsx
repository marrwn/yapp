'use client';

import { useMemo } from 'react';
import { Sidebar } from './Sidebar';
import { MainCanvas } from './MainCanvas';
import { SettingsModal } from './SettingsModal';
import { useNavigationStore } from '@/store/navigationStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

export function AppShell() {
  const { settingsOpen, setSettingsOpen, toggleSettings, setActiveView } = useNavigationStore();

  // Memoize shortcuts to prevent recreation on every render
  const shortcuts = useMemo(() => [
    { key: 'Escape', action: () => setSettingsOpen(false), when: () => settingsOpen },
    { key: ',', ctrl: true, action: () => toggleSettings() },
    { key: '1', action: () => setActiveView('timer') },
    { key: '2', action: () => setActiveView('notes') },
    { key: '3', action: () => setActiveView('moodboard') },
    { key: '4', action: () => setActiveView('whiteboard') },
  ], [settingsOpen, setSettingsOpen, toggleSettings, setActiveView]);

  useKeyboardShortcuts(shortcuts);

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Main Content Area - Full Screen */}
      <main className="flex-1 overflow-hidden relative">
        <MainCanvas />
      </main>

      {/* Floating Sidebar - Centered at Bottom */}
      <Sidebar />

      {/* Settings Modal */}
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
