'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useSettingsStore } from '@/store/settingsStore';
import type { ThemeMode, AnimationPreset, SoundPack, UIDensity } from '@/types';
import { DEFAULT_SETTINGS } from '@/types';

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ACCENT_PRESETS = [
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#EF4444', // Red
  '#F97316', // Orange
  '#EAB308', // Yellow
  '#22C55E', // Green
  '#06B6D4', // Cyan
];

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState('appearance');
  const {
    theme,
    timer,
    audio,
    pomodoro,
    updateTheme,
    updateTimer,
    updateAudio,
    updatePomodoro,
    resetToDefaults,
  } = useSettingsStore();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="timer">Timer</TabsTrigger>
            <TabsTrigger value="sound">Sound</TabsTrigger>
            <TabsTrigger value="pomodoro">Pomodoro</TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-y-auto py-4">
            {/* Appearance Tab */}
            <TabsContent value="appearance" className="space-y-6 mt-0">
              {/* Theme Mode */}
              <div className="space-y-3">
                <Label>Theme</Label>
                <div className="flex gap-2">
                  {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                    <Button
                      key={mode}
                      variant={theme.mode === mode ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateTheme({ mode })}
                      className="capitalize"
                    >
                      {mode}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div className="space-y-3">
                <Label>Accent Color</Label>
                <div className="flex gap-2 flex-wrap">
                  {ACCENT_PRESETS.map((color) => (
                    <button
                      key={color}
                      onClick={() => updateTheme({ accentColor: color })}
                      className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      style={{
                        backgroundColor: color,
                        borderColor: theme.accentColor === color ? 'white' : 'transparent',
                      }}
                      aria-label={`Set accent color to ${color}`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    value={theme.accentColor}
                    onChange={(e) => updateTheme({ accentColor: e.target.value })}
                    placeholder="#6366F1"
                    className="w-32 font-mono"
                  />
                </div>
              </div>

              {/* UI Density */}
              <div className="space-y-3">
                <Label>UI Density</Label>
                <div className="flex gap-2">
                  {(['compact', 'comfy'] as UIDensity[]).map((density) => (
                    <Button
                      key={density}
                      variant={theme.uiDensity === density ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateTheme({ uiDensity: density })}
                      className="capitalize"
                    >
                      {density}
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Timer Tab */}
            <TabsContent value="timer" className="space-y-6 mt-0">
              {/* Animation Preset */}
              <div className="space-y-3">
                <Label>Animation Preset</Label>
                <Select
                  value={timer.animationPreset}
                  onValueChange={(value: AnimationPreset) => updateTimer({ animationPreset: value })}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="glitch">Glitch</SelectItem>
                    <SelectItem value="slide">Slide</SelectItem>
                    <SelectItem value="elastic">Elastic (Coming Soon)</SelectItem>
                    <SelectItem value="flip">Flip 3D (Coming Soon)</SelectItem>
                    <SelectItem value="vapor">Vapor (Coming Soon)</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Animation Speed */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label>Animation Speed</Label>
                  <span className="text-sm text-muted-foreground">{timer.animationSpeed.toFixed(1)}x</span>
                </div>
                <Slider
                  value={[timer.animationSpeed]}
                  onValueChange={([value]) => updateTimer({ animationSpeed: value })}
                  min={0.5}
                  max={2}
                  step={0.1}
                  className="w-full"
                />
              </div>

              {/* Animation Intensity */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label>Animation Intensity</Label>
                  <span className="text-sm text-muted-foreground">{Math.round(timer.animationIntensity * 100)}%</span>
                </div>
                <Slider
                  value={[timer.animationIntensity]}
                  onValueChange={([value]) => updateTimer({ animationIntensity: value })}
                  min={0}
                  max={1}
                  step={0.05}
                  className="w-full"
                />
              </div>

              {/* Font Weight */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label>Font Weight</Label>
                  <span className="text-sm text-muted-foreground">{timer.fontWeight}</span>
                </div>
                <Slider
                  value={[timer.fontWeight]}
                  onValueChange={([value]) => updateTimer({ fontWeight: value })}
                  min={100}
                  max={900}
                  step={100}
                  className="w-full"
                />
              </div>
            </TabsContent>

            {/* Sound Tab */}
            <TabsContent value="sound" className="space-y-6 mt-0">
              {/* Master Volume */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label>Master Volume</Label>
                  <span className="text-sm text-muted-foreground">{Math.round(audio.masterVolume * 100)}%</span>
                </div>
                <Slider
                  value={[audio.masterVolume]}
                  onValueChange={([value]) => updateAudio({ masterVolume: value })}
                  min={0}
                  max={1}
                  step={0.05}
                  className="w-full"
                />
              </div>

              {/* Sound Pack */}
              <div className="space-y-3">
                <Label>Sound Pack</Label>
                <Select
                  value={audio.soundPack}
                  onValueChange={(value: SoundPack) => updateAudio({ soundPack: value })}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="lofi">Lo-Fi</SelectItem>
                    <SelectItem value="mechanical">Mechanical</SelectItem>
                    <SelectItem value="silent">Silent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tick Sound */}
              <div className="flex items-center justify-between">
                <Label htmlFor="tick-sound">Tick Sound (each second)</Label>
                <Switch
                  id="tick-sound"
                  checked={audio.tickEnabled}
                  onCheckedChange={(checked) => updateAudio({ tickEnabled: checked })}
                />
              </div>

              {/* Alarm Sound */}
              <div className="flex items-center justify-between">
                <Label htmlFor="alarm-sound">Alarm Sound (on complete)</Label>
                <Switch
                  id="alarm-sound"
                  checked={audio.alarmEnabled}
                  onCheckedChange={(checked) => updateAudio({ alarmEnabled: checked })}
                />
              </div>
            </TabsContent>

            {/* Pomodoro Tab */}
            <TabsContent value="pomodoro" className="space-y-6 mt-0">
              {/* Focus Duration */}
              <div className="space-y-3">
                <Label htmlFor="focus-duration">Focus Duration (minutes)</Label>
                <Input
                  id="focus-duration"
                  type="number"
                  value={pomodoro.focusDuration}
                  onChange={(e) => updatePomodoro({ focusDuration: Math.max(1, Math.min(60, Number(e.target.value))) })}
                  min={1}
                  max={60}
                  className="w-24"
                />
              </div>

              {/* Short Break Duration */}
              <div className="space-y-3">
                <Label htmlFor="short-break-duration">Short Break Duration (minutes)</Label>
                <Input
                  id="short-break-duration"
                  type="number"
                  value={pomodoro.shortBreakDuration}
                  onChange={(e) => updatePomodoro({ shortBreakDuration: Math.max(1, Math.min(30, Number(e.target.value))) })}
                  min={1}
                  max={30}
                  className="w-24"
                />
              </div>

              {/* Long Break Duration */}
              <div className="space-y-3">
                <Label htmlFor="long-break-duration">Long Break Duration (minutes)</Label>
                <Input
                  id="long-break-duration"
                  type="number"
                  value={pomodoro.longBreakDuration}
                  onChange={(e) => updatePomodoro({ longBreakDuration: Math.max(1, Math.min(60, Number(e.target.value))) })}
                  min={1}
                  max={60}
                  className="w-24"
                />
              </div>

              {/* Sessions Until Long Break */}
              <div className="space-y-3">
                <Label htmlFor="sessions-count">Sessions Until Long Break</Label>
                <Input
                  id="sessions-count"
                  type="number"
                  value={pomodoro.sessionsUntilLongBreak}
                  onChange={(e) => updatePomodoro({ sessionsUntilLongBreak: Math.max(1, Math.min(10, Number(e.target.value))) })}
                  min={1}
                  max={10}
                  className="w-24"
                />
              </div>
            </TabsContent>
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-4 border-t">
            <Button variant="outline" onClick={resetToDefaults}>
              Reset to Defaults
            </Button>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
