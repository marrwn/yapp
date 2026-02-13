'use client';

import { useNavigationStore } from '@/store/navigationStore';
import { TimerView } from '@/components/views/TimerView';
import { NotesView } from '@/components/views/NotesView';
import { MoodboardView } from '@/components/views/MoodboardView';
import { WhiteboardView } from '@/components/views/WhiteboardView';

export function MainCanvas() {
  const activeView = useNavigationStore((state) => state.activeView);

  return (
    <main className="flex-1 h-full overflow-hidden">
      {activeView === 'timer' && <TimerView />}
      {activeView === 'notes' && <NotesView />}
      {activeView === 'moodboard' && <MoodboardView />}
      {activeView === 'whiteboard' && <WhiteboardView />}
    </main>
  );
}
