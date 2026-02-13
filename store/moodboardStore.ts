import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface MoodboardItem {
  id: string;
  type: 'image' | 'sticky';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  // Image specific
  src?: string; // base64 data URL
  dominantColor?: string;
  // Sticky note specific
  content?: string;
  backgroundColor?: string;
}

interface MoodboardState {
  items: MoodboardItem[];
  selectedItemId: string | null;
  canvasOffset: { x: number; y: number };
  canvasScale: number;
  maxZIndex: number;

  // Actions
  addItem: (item: Omit<MoodboardItem, 'id' | 'zIndex'>) => string;
  updateItem: (id: string, updates: Partial<Omit<MoodboardItem, 'id'>>) => void;
  deleteItem: (id: string) => void;
  selectItem: (id: string | null) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  setCanvasOffset: (offset: { x: number; y: number }) => void;
  setCanvasScale: (scale: number) => void;
}

export const useMoodboardStore = create<MoodboardState>()(
  persist(
    (set, get) => ({
      items: [],
      selectedItemId: null,
      canvasOffset: { x: 0, y: 0 },
      canvasScale: 1,
      maxZIndex: 0,

      addItem: (item) => {
        const id = crypto.randomUUID();
        const newZIndex = get().maxZIndex + 1;
        set((state) => ({
          items: [...state.items, { ...item, id, zIndex: newZIndex }],
          maxZIndex: newZIndex,
          selectedItemId: id,
        }));
        return id;
      },

      updateItem: (id, updates) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...updates } : item
          ),
        }));
      },

      deleteItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
          selectedItemId: state.selectedItemId === id ? null : state.selectedItemId,
        }));
      },

      selectItem: (id) => {
        set({ selectedItemId: id });
      },

      bringToFront: (id) => {
        const newZIndex = get().maxZIndex + 1;
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, zIndex: newZIndex } : item
          ),
          maxZIndex: newZIndex,
        }));
      },

      sendToBack: (id) => {
        set((state) => {
          const minZIndex = Math.min(...state.items.map((i) => i.zIndex));
          return {
            items: state.items.map((item) =>
              item.id === id ? { ...item, zIndex: minZIndex - 1 } : item
            ),
          };
        });
      },

      setCanvasOffset: (offset) => {
        set({ canvasOffset: offset });
      },

      setCanvasScale: (scale) => {
        set({ canvasScale: Math.max(0.1, Math.min(3, scale)) });
      },
    }),
    {
      name: 'yapp-moodboard',
    }
  )
);
