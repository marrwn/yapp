'use client';

import React from "react"

import { useRef, useState, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useMoodboardStore } from '@/store/moodboardStore';
import { MoodboardItemComponent } from './MoodboardItemComponent';
import { extractDominantColor } from '@/hooks/useColorExtraction';
import { ImagePlus, StickyNote, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function MoodboardCanvas() {
  const {
    items,
    selectedItemId,
    canvasOffset,
    canvasScale,
    addItem,
    selectItem,
    setCanvasOffset,
    setCanvasScale,
  } = useMoodboardStore();

  const canvasRef = useRef<HTMLDivElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 });

  // Handle canvas pan
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.target !== canvasRef.current) return;
    
    // Deselect item when clicking on empty canvas
    selectItem(null);
    
    // Middle mouse button or left click on canvas for panning
    if (e.button === 1 || (e.button === 0 && e.target === canvasRef.current)) {
      setIsPanning(true);
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        offsetX: canvasOffset.x,
        offsetY: canvasOffset.y,
      };
    }
  };

  useEffect(() => {
    if (!isPanning) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      setCanvasOffset({
        x: panStartRef.current.offsetX + dx,
        y: panStartRef.current.offsetY + dy,
      });
    };

    const handleMouseUp = () => {
      setIsPanning(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isPanning, setCanvasOffset]);

  // Handle zoom with scroll wheel
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setCanvasScale(canvasScale + delta);
  }, [canvasScale, setCanvasScale]);

  // Handle file drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter((file) =>
      ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'].includes(file.type)
    );

    // Get drop position relative to canvas
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const dropX = (e.clientX - rect.left - canvasOffset.x) / canvasScale;
    const dropY = (e.clientY - rect.top - canvasOffset.y) / canvasScale;

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        const src = event.target?.result as string;
        
        // Get image dimensions
        const img = new Image();
        img.onload = async () => {
          const maxWidth = 300;
          const aspectRatio = img.width / img.height;
          const width = Math.min(img.width, maxWidth);
          const height = width / aspectRatio;
          
          // Extract dominant color
          const dominantColor = await extractDominantColor(src);

          addItem({
            type: 'image',
            x: dropX + (i * 20), // Offset multiple images
            y: dropY + (i * 20),
            width,
            height,
            rotation: 0,
            src,
            dominantColor,
          });
        };
        img.src = src;
      };
      
      reader.readAsDataURL(file);
    }
  };

  // Handle double-click to create sticky note
  const handleDoubleClick = (e: React.MouseEvent) => {
    if (e.target !== canvasRef.current) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left - canvasOffset.x) / canvasScale;
    const y = (e.clientY - rect.top - canvasOffset.y) / canvasScale;

    addItem({
      type: 'sticky',
      x: x - 100, // Center the note
      y: y - 100,
      width: 200,
      height: 200,
      rotation: 0,
      content: '',
      backgroundColor: '#fef08a',
    });
  };

  // Toolbar actions
  const handleAddImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/jpg,image/gif,image/webp';
    input.multiple = true;
    input.onchange = async (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const reader = new FileReader();
        
        reader.onload = async (event) => {
          const src = event.target?.result as string;
          
          const img = new Image();
          img.onload = async () => {
            const maxWidth = 300;
            const aspectRatio = img.width / img.height;
            const width = Math.min(img.width, maxWidth);
            const height = width / aspectRatio;
            
            const dominantColor = await extractDominantColor(src);

            addItem({
              type: 'image',
              x: 100 + (i * 20),
              y: 100 + (i * 20),
              width,
              height,
              rotation: 0,
              src,
              dominantColor,
            });
          };
          img.src = src;
        };
        
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleAddSticky = () => {
    addItem({
      type: 'sticky',
      x: 100 - canvasOffset.x / canvasScale,
      y: 100 - canvasOffset.y / canvasScale,
      width: 200,
      height: 200,
      rotation: 0,
      content: '',
      backgroundColor: '#fef08a',
    });
  };

  const handleResetView = () => {
    setCanvasOffset({ x: 0, y: 0 });
    setCanvasScale(1);
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-muted/30">
      {/* Toolbar */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-background/80 backdrop-blur-sm border border-border rounded-lg p-1">
        <Button variant="ghost" size="icon" onClick={handleAddImage} title="Add Image">
          <ImagePlus className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={handleAddSticky} title="Add Sticky Note">
          <StickyNote className="w-4 h-4" />
        </Button>
        <div className="w-px h-6 bg-border" />
        <Button variant="ghost" size="icon" onClick={() => setCanvasScale(canvasScale + 0.1)} title="Zoom In">
          <ZoomIn className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground w-12 text-center">
          {Math.round(canvasScale * 100)}%
        </span>
        <Button variant="ghost" size="icon" onClick={() => setCanvasScale(canvasScale - 0.1)} title="Zoom Out">
          <ZoomOut className="w-4 h-4" />
        </Button>
        <div className="w-px h-6 bg-border" />
        <Button variant="ghost" size="icon" onClick={handleResetView} title="Reset View">
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className={`w-full h-full cursor-grab ${isPanning ? 'cursor-grabbing' : ''} ${isDragOver ? 'bg-primary/5' : ''}`}
        onMouseDown={handleCanvasMouseDown}
        onDoubleClick={handleDoubleClick}
        onWheel={handleWheel}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drop overlay */}
        {isDragOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-primary/10 border-2 border-dashed border-primary pointer-events-none z-10">
            <div className="text-center">
              <ImagePlus className="w-12 h-12 mx-auto text-primary mb-2" />
              <p className="text-primary font-medium">Drop images here</p>
            </div>
          </div>
        )}

        {/* Infinite canvas content */}
        <div
          className="absolute"
          style={{
            transform: `translate(${canvasOffset.x}px, ${canvasOffset.y}px) scale(${canvasScale})`,
            transformOrigin: '0 0',
          }}
        >
          {/* Grid pattern */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage: `
                linear-gradient(to right, var(--border) 1px, transparent 1px),
                linear-gradient(to bottom, var(--border) 1px, transparent 1px)
              `,
              backgroundSize: '50px 50px',
              width: '10000px',
              height: '10000px',
              left: '-5000px',
              top: '-5000px',
            }}
          />

          {/* Items */}
          <AnimatePresence>
            {items.map((item) => (
              <MoodboardItemComponent
                key={item.id}
                item={item}
                canvasScale={canvasScale}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Empty state */}
        {items.length === 0 && !isDragOver && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center text-muted-foreground">
              <ImagePlus className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p className="text-lg mb-2">Your moodboard is empty</p>
              <p className="text-sm">Drag images here or double-click to add a sticky note</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
