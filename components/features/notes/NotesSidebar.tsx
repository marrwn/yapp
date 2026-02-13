'use client';

import { Plus, Trash2, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useNotesStore, type Note } from '@/store/notesStore';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    return 'Today';
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return `${days} days ago`;
  } else {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}

function getNotePreview(content: string): string {
  try {
    const parsed = JSON.parse(content);
    const textContent = extractText(parsed);
    return textContent.slice(0, 60) || 'Empty note';
  } catch {
    return 'Empty note';
  }
}

function extractText(node: any): string {
  if (typeof node === 'string') return node;
  if (node.text) return node.text;
  if (node.content) {
    return node.content.map(extractText).join(' ');
  }
  return '';
}

interface NoteItemProps {
  note: Note;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function NoteItem({ note, isActive, onSelect, onDelete }: NoteItemProps) {
  return (
    <div
      className={cn(
        'group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors',
        isActive ? 'bg-accent' : 'hover:bg-accent/50'
      )}
      onClick={onSelect}
    >
      <FileText className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{note.title || 'Untitled'}</p>
        <p className="text-xs text-muted-foreground truncate mt-0.5">
          {getNotePreview(note.content)}
        </p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          {formatDate(note.updatedAt)}
        </p>
      </div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button
            onClick={(e) => e.stopPropagation()}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/20 transition-all"
            aria-label="Delete note"
          >
            <Trash2 className="w-3.5 h-3.5 text-destructive" />
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete note?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your note.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function NotesSidebar() {
  const { notes, activeNoteId, addNote, deleteNote, setActiveNote } = useNotesStore();

  return (
    <div className="w-64 h-full flex flex-col border-r border-border bg-sidebar/50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="font-semibold text-sm">Notes</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={addNote}
          className="h-7 w-7"
          aria-label="New note"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-muted-foreground text-sm">
            <FileText className="w-8 h-8 mb-2 opacity-50" />
            <p>No notes yet</p>
            <Button
              variant="link"
              size="sm"
              onClick={addNote}
              className="mt-1 text-xs"
            >
              Create your first note
            </Button>
          </div>
        ) : (
          notes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              isActive={note.id === activeNoteId}
              onSelect={() => setActiveNote(note.id)}
              onDelete={() => deleteNote(note.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
