'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import { SlashCommands } from './SlashCommandMenu';
import { useNotesStore } from '@/store/notesStore';
import { cn } from '@/lib/utils';

interface NotesEditorProps {
  noteId: string;
  initialContent?: string;
}

export function NotesEditor({ noteId, initialContent }: NotesEditorProps) {
  const updateNote = useNotesStore((state) => state.updateNote);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Placeholder.configure({
        placeholder: 'Start typing, or press / for commands...',
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      SlashCommands,
    ],
    content: initialContent ? JSON.parse(initialContent) : undefined,
    editorProps: {
      attributes: {
        class: 'prose prose-invert max-w-none focus:outline-none min-h-[calc(100vh-200px)]',
      },
    },
    onUpdate: ({ editor }) => {
      // Debounce save with 500ms delay
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        const content = JSON.stringify(editor.getJSON());
        updateNote(noteId, { content });
      }, 500);
    },
  });

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Update editor content when noteId changes
  useEffect(() => {
    if (editor && initialContent) {
      const currentContent = JSON.stringify(editor.getJSON());
      if (currentContent !== initialContent) {
        editor.commands.setContent(JSON.parse(initialContent));
      }
    }
  }, [editor, noteId, initialContent]);

  return (
    <div className={cn(
      'w-full h-full px-8 py-6',
      '[&_.ProseMirror]:outline-none',
      '[&_.ProseMirror_p.is-editor-empty:first-child::before]:text-muted-foreground',
      '[&_.ProseMirror_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]',
      '[&_.ProseMirror_p.is-editor-empty:first-child::before]:float-left',
      '[&_.ProseMirror_p.is-editor-empty:first-child::before]:h-0',
      '[&_.ProseMirror_p.is-editor-empty:first-child::before]:pointer-events-none',
      // Heading styles
      '[&_.ProseMirror_h1]:text-4xl [&_.ProseMirror_h1]:font-bold [&_.ProseMirror_h1]:mb-4 [&_.ProseMirror_h1]:mt-8',
      '[&_.ProseMirror_h2]:text-2xl [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h2]:mb-3 [&_.ProseMirror_h2]:mt-6',
      '[&_.ProseMirror_h3]:text-xl [&_.ProseMirror_h3]:font-medium [&_.ProseMirror_h3]:mb-2 [&_.ProseMirror_h3]:mt-4',
      // Paragraph and list styles
      '[&_.ProseMirror_p]:mb-3 [&_.ProseMirror_p]:leading-relaxed',
      '[&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6 [&_.ProseMirror_ul]:mb-3',
      '[&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_ol]:mb-3',
      '[&_.ProseMirror_li]:mb-1',
      // Task list styles
      '[&_.ProseMirror_ul[data-type="taskList"]]:list-none [&_.ProseMirror_ul[data-type="taskList"]]:pl-0',
      '[&_.ProseMirror_li[data-type="taskItem"]]:flex [&_.ProseMirror_li[data-type="taskItem"]]:items-start [&_.ProseMirror_li[data-type="taskItem"]]:gap-2',
      '[&_.ProseMirror_li[data-type="taskItem"]_input]:mt-1 [&_.ProseMirror_li[data-type="taskItem"]_input]:accent-primary',
      // Code block styles
      '[&_.ProseMirror_pre]:bg-muted [&_.ProseMirror_pre]:rounded-lg [&_.ProseMirror_pre]:p-4 [&_.ProseMirror_pre]:mb-3 [&_.ProseMirror_pre]:overflow-x-auto',
      '[&_.ProseMirror_code]:font-mono [&_.ProseMirror_code]:text-sm',
      '[&_.ProseMirror_:not(pre)>code]:bg-muted [&_.ProseMirror_:not(pre)>code]:px-1.5 [&_.ProseMirror_:not(pre)>code]:py-0.5 [&_.ProseMirror_:not(pre)>code]:rounded',
      // Blockquote styles
      '[&_.ProseMirror_blockquote]:border-l-4 [&_.ProseMirror_blockquote]:border-muted-foreground/30 [&_.ProseMirror_blockquote]:pl-4 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_blockquote]:mb-3',
      // Horizontal rule
      '[&_.ProseMirror_hr]:border-border [&_.ProseMirror_hr]:my-6',
    )}>
      <EditorContent editor={editor} />
    </div>
  );
}
