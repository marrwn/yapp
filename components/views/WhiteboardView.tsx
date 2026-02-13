'use client';

import dynamic from 'next/dynamic';

// Dynamically import to avoid SSR issues with tldraw
const WhiteboardCanvas = dynamic(
  () => import('@/components/features/whiteboard/WhiteboardCanvas').then((mod) => mod.WhiteboardCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading whiteboard...</div>
      </div>
    ),
  }
);

export function WhiteboardView() {
  return (
    <div className="w-full h-full">
      <WhiteboardCanvas />
    </div>
  );
}
