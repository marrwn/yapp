'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Tldraw,
  exportToBlob,
  exportToSvg,
  type Editor,
  type TLStoreSnapshot,
} from 'tldraw';
import 'tldraw/tldraw.css';
import { useWhiteboardStore } from '@/store/whiteboardStore';
import { Button } from '@/components/ui/button';
import { Download, FileImage, FileCode } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function WhiteboardCanvas() {
  const { snapshot, setSnapshot } = useWhiteboardStore();
  const [editor, setEditor] = useState<Editor | null>(null);

  // Save to store on changes
  const handleMount = useCallback((editorInstance: Editor) => {
    setEditor(editorInstance);

    // Load existing snapshot if available
    if (snapshot) {
      editorInstance.store.loadSnapshot(snapshot);
    }

    // Subscribe to store changes
    const unsubscribe = editorInstance.store.listen(
      () => {
        const newSnapshot = editorInstance.store.getSnapshot();
        setSnapshot(newSnapshot);
      },
      { source: 'user', scope: 'document' }
    );

    return () => {
      unsubscribe();
    };
  }, [snapshot, setSnapshot]);

  // Export to PNG
  const handleExportPNG = useCallback(async () => {
    if (!editor) return;

    const selectedShapeIds = editor.getSelectedShapeIds();
    const shapeIds = selectedShapeIds.length > 0 
      ? selectedShapeIds 
      : Array.from(editor.getCurrentPageShapeIds());

    if (shapeIds.length === 0) return;

    const blob = await exportToBlob({
      editor,
      ids: shapeIds,
      format: 'png',
      opts: {
        scale: 2, // 2x resolution
        background: true,
      },
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whiteboard-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, [editor]);

  // Export to SVG
  const handleExportSVG = useCallback(async () => {
    if (!editor) return;

    const selectedShapeIds = editor.getSelectedShapeIds();
    const shapeIds = selectedShapeIds.length > 0 
      ? selectedShapeIds 
      : Array.from(editor.getCurrentPageShapeIds());

    if (shapeIds.length === 0) return;

    const svg = await exportToSvg({
      editor,
      ids: shapeIds,
      opts: {
        background: true,
      },
    });

    const svgString = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whiteboard-${Date.now()}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [editor]);

  return (
    <div className="w-full h-full relative">
      {/* Export toolbar */}
      <div className="absolute top-4 right-4 z-[300]">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="bg-background/80 backdrop-blur-sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleExportPNG}>
              <FileImage className="w-4 h-4 mr-2" />
              Export as PNG (2x)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportSVG}>
              <FileCode className="w-4 h-4 mr-2" />
              Export as SVG
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* tldraw Canvas */}
      <Tldraw
        onMount={handleMount}
        className="tldraw-dark"
      />

      {/* Custom styles to match Yapp theme */}
      <style jsx global>{`
        .tldraw-dark .tl-background {
          background-color: hsl(var(--background)) !important;
        }
        
        .tldraw-dark .tlui-layout {
          background: transparent;
        }
        
        .tldraw-dark .tlui-toolbar__inner,
        .tldraw-dark .tlui-style-panel__wrapper,
        .tldraw-dark .tlui-navigation-zone {
          background: hsl(var(--card));
          border-color: hsl(var(--border));
        }
        
        .tldraw-dark .tlui-button {
          color: hsl(var(--foreground));
        }
        
        .tldraw-dark .tlui-button:hover {
          background: hsl(var(--accent));
        }
        
        .tldraw-dark .tlui-button[data-state="selected"] {
          background: hsl(var(--accent));
        }
      `}</style>
    </div>
  );
}
