import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Note {
  id: string;
  title: string;
  content: string; // JSON string from Tiptap
  createdAt: number;
  updatedAt: number;
}

interface NotesState {
  notes: Note[];
  activeNoteId: string | null;
  
  // Actions
  addNote: () => string;
  deleteNote: (id: string) => void;
  updateNote: (id: string, updates: Partial<Omit<Note, 'id' | 'createdAt'>>) => void;
  setActiveNote: (id: string | null) => void;
  getActiveNote: () => Note | null;
}

const createEmptyNote = (): Note => ({
  id: crypto.randomUUID(),
  title: 'Untitled',
  content: JSON.stringify({
    type: 'doc',
    content: [{ type: 'paragraph' }],
  }),
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: [],
      activeNoteId: null,

      addNote: () => {
        const newNote = createEmptyNote();
        set((state) => ({
          notes: [newNote, ...state.notes],
          activeNoteId: newNote.id,
        }));
        return newNote.id;
      },

      deleteNote: (id) => {
        set((state) => {
          const newNotes = state.notes.filter((n) => n.id !== id);
          const newActiveId = state.activeNoteId === id
            ? (newNotes[0]?.id ?? null)
            : state.activeNoteId;
          return {
            notes: newNotes,
            activeNoteId: newActiveId,
          };
        });
      },

      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? { ...note, ...updates, updatedAt: Date.now() }
              : note
          ),
        }));
      },

      setActiveNote: (id) => {
        set({ activeNoteId: id });
      },

      getActiveNote: () => {
        const state = get();
        return state.notes.find((n) => n.id === state.activeNoteId) ?? null;
      },
    }),
    {
      name: 'yapp-notes',
    }
  )
);
