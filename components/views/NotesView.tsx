'use client';

import { useEffect } from 'react';
import { NotesSidebar } from '@/components/features/notes/NotesSidebar';
import { NotesEditor } from '@/components/features/notes/NotesEditor';
import { useNotesStore } from '@/store/notesStore';
import { FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function NotesView() {
  const { notes, activeNoteId, addNote, setActiveNote } = useNotesStore();

  // Ensure there's always an active note if notes exist
  useEffect(() => {
    if (notes.length > 0 && !activeNoteId) {
      setActiveNote(notes[0].id);
    }
  }, [notes, activeNoteId, setActiveNote]);

  const activeNote = notes.find((n) => n.id === activeNoteId);

  return (
    <div className="flex h-full w-full">
      {/* Notes Sidebar */}
      <NotesSidebar />

      {/* Editor Area */}
      <div className="flex-1 overflow-hidden">
        {activeNote ? (
          <NotesEditor
            key={activeNote.id}
            noteId={activeNote.id}
            initialContent={activeNote.content}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <FileText className="w-16 h-16 mb-4 opacity-30" />
            <p className="text-lg mb-2">No note selected</p>
            <p className="text-sm mb-4">Create a new note to get started</p>
            <Button onClick={addNote}>
              Create Note
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
