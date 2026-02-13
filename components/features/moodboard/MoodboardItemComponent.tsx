'use client';

import React from "react"

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Move } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMoodboardStore, type MoodboardItem } from '@/store/moodboardStore';

interface MoodboardItemComponentProps {
  item: MoodboardItem;
  canvasScale: number;
}

const STICKY_COLORS = [
  '#fef08a', // yellow
  '#fca5a5', // red
  '#86efac', // green
  '#93c5fd', // blue
  '#c4b5fd', // purple
  '#fdba74', // orange
  '#f9a8d4', // pink
  '#cbd5e1', // gray
];

export function MoodboardItemComponent({ item, canvasScale }: MoodboardItemComponentProps) {
  const { selectedItemId, selectItem, updateItem, deleteItem } = useMoodboardStore();
  const isSelected = selectedItemId === item.id;
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0, itemX: 0, itemY: 0 });
  const resizeStartRef = useRef({ width: 0, height: 0, x: 0, y: 0 });

  // Focus textarea when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left click
    e.stopPropagation();
    selectItem(item.id);
    
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      itemX: item.x,
      itemY: item.y,
    };
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    resizeStartRef.current = {
      width: item.width,
      height: item.height,
      x: e.clientX,
      y: e.clientY,
    };
  };

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = (e.clientX - dragStartRef.current.x) / canvasScale;
        const dy = (e.clientY - dragStartRef.current.y) / canvasScale;
        updateItem(item.id, {
          x: dragStartRef.current.itemX + dx,
          y: dragStartRef.current.itemY + dy,
        });
      } else if (isResizing) {
        const dx = (e.clientX - resizeStartRef.current.x) / canvasScale;
        const dy = (e.clientY - resizeStartRef.current.y) / canvasScale;
        
        // Maintain aspect ratio for images
        if (item.type === 'image') {
          const aspectRatio = resizeStartRef.current.width / resizeStartRef.current.height;
          const newWidth = Math.max(50, resizeStartRef.current.width + dx);
          const newHeight = newWidth / aspectRatio;
          updateItem(item.id, { width: newWidth, height: newHeight });
        } else {
          updateItem(item.id, {
            width: Math.max(100, resizeStartRef.current.width + dx),
            height: Math.max(100, resizeStartRef.current.height + dy),
          });
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, item.id, item.type, canvasScale, updateItem]);

  const handleDoubleClick = () => {
    if (item.type === 'sticky') {
      setIsEditing(true);
    }
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateItem(item.id, { content: e.target.value });
  };

  const handleBlur = () => {
    setIsEditing(false);
  };

  return (
    <motion.div
      className={cn(
        'absolute cursor-move select-none',
        isSelected && 'ring-2 ring-primary ring-offset-2 ring-offset-background'
      )}
      style={{
        left: item.x,
        top: item.y,
        width: item.width,
        height: item.height,
        zIndex: item.zIndex,
        transform: `rotate(${item.rotation}deg)`,
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
    >
      {item.type === 'image' ? (
        <div className="w-full h-full relative rounded-lg overflow-hidden shadow-lg">
          <img
            src={item.src || "/placeholder.svg"}
            alt="Moodboard image"
            className="w-full h-full object-cover pointer-events-none"
            draggable={false}
          />
          {item.dominantColor && (
            <div
              className="absolute bottom-2 right-2 w-6 h-6 rounded-full border-2 border-white shadow-md"
              style={{ backgroundColor: item.dominantColor }}
              title={item.dominantColor}
            />
          )}
        </div>
      ) : (
        <div
          className="w-full h-full rounded-lg shadow-lg p-4 flex flex-col"
          style={{ backgroundColor: item.backgroundColor || STICKY_COLORS[0] }}
        >
          {isEditing ? (
            <textarea
              ref={textareaRef}
              value={item.content || ''}
              onChange={handleContentChange}
              onBlur={handleBlur}
              className="flex-1 bg-transparent resize-none outline-none text-black/80 text-sm"
              placeholder="Type something..."
            />
          ) : (
            <p className="flex-1 text-black/80 text-sm whitespace-pre-wrap overflow-hidden">
              {item.content || 'Double-click to edit'}
            </p>
          )}
          
          {/* Color picker for sticky notes when selected */}
          {isSelected && (
            <div className="flex gap-1 mt-2 pt-2 border-t border-black/10">
              {STICKY_COLORS.map((color) => (
                <button
                  key={color}
                  className={cn(
                    'w-5 h-5 rounded-full border-2',
                    item.backgroundColor === color ? 'border-black/50' : 'border-transparent'
                  )}
                  style={{ backgroundColor: color }}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateItem(item.id, { backgroundColor: color });
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Selection controls */}
      {isSelected && (
        <>
          {/* Delete button */}
          <button
            className="absolute -top-3 -right-3 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center shadow-md hover:scale-110 transition-transform"
            onClick={(e) => {
              e.stopPropagation();
              deleteItem(item.id);
            }}
          >
            <X className="w-3 h-3" />
          </button>

          {/* Resize handle */}
          <div
            className="absolute -bottom-2 -right-2 w-5 h-5 bg-primary rounded-br-lg cursor-se-resize flex items-center justify-center shadow-md"
            onMouseDown={handleResizeMouseDown}
          >
            <Move className="w-3 h-3 text-primary-foreground rotate-45" />
          </div>
        </>
      )}
    </motion.div>
  );
}
