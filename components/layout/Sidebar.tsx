'use client';

import React from "react"
import { Timer, FileText, ImageIcon, Pencil, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { NavigationView } from '@/types';
import { useNavigationStore } from '@/store/navigationStore';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface NavItem {
  id: NavigationView;
  icon: React.ReactNode;
  label: string;
  shortcut: string;
}

const navItems: NavItem[] = [
  { id: 'timer', icon: <Timer className="w-5 h-5" />, label: 'Timer', shortcut: '1' },
  { id: 'notes', icon: <FileText className="w-5 h-5" />, label: 'Notes', shortcut: '2' },
  { id: 'moodboard', icon: <ImageIcon className="w-5 h-5" />, label: 'Moodboard', shortcut: '3' },
  { id: 'whiteboard', icon: <Pencil className="w-5 h-5" />, label: 'Whiteboard', shortcut: '4' },
];

export function Sidebar() {
  const { activeView, setActiveView, toggleSettings } = useNavigationStore();

  return (
    <aside className="fixed left-1/2 bottom-6 -translate-x-1/2 z-50">
      <TooltipProvider delayDuration={200}>
        <nav 
          className="flex items-center gap-1 px-2 py-2 rounded-2xl bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/10 shadow-lg"
          role="navigation" 
          aria-label="Main navigation"
        >
          {navItems.map((item) => (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setActiveView(item.id)}
                  className={cn(
                    'w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200',
                    'hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                    activeView === item.id
                      ? 'bg-white/15 text-foreground'
                      : 'text-foreground/60 hover:text-foreground'
                  )}
                  aria-label={item.label}
                  aria-current={activeView === item.id ? 'page' : undefined}
                >
                  {item.icon}
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" sideOffset={12}>
                <span>{item.label}</span>
                <span className="ml-2 text-muted-foreground text-xs">{item.shortcut}</span>
              </TooltipContent>
            </Tooltip>
          ))}

          {/* Divider */}
          <div className="w-px h-6 bg-white/10 mx-1" />

          {/* Settings Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggleSettings}
                className={cn(
                  'w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-200',
                  'hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                  'text-foreground/60 hover:text-foreground'
                )}
                aria-label="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" sideOffset={12}>
              <span>Settings</span>
              <span className="ml-2 text-muted-foreground text-xs">Cmd+,</span>
            </TooltipContent>
          </Tooltip>
        </nav>
      </TooltipProvider>
    </aside>
  );
}
