import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TLStoreSnapshot } from 'tldraw';

interface WhiteboardState {
  snapshot: TLStoreSnapshot | null;
  setSnapshot: (snapshot: TLStoreSnapshot) => void;
}

export const useWhiteboardStore = create<WhiteboardState>()(
  persist(
    (set) => ({
      snapshot: null,
      setSnapshot: (snapshot) => set({ snapshot }),
    }),
    {
      name: 'yapp-whiteboard',
    }
  )
);
