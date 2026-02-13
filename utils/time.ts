/**
 * Format seconds into MM:SS display format
 */
export function formatTime(totalSeconds: number): { minutes: string; seconds: string } {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return {
    minutes: mins.toString().padStart(2, '0'),
    seconds: secs.toString().padStart(2, '0'),
  };
}

/**
 * Parse MM:SS string into total seconds
 */
export function parseTime(timeString: string): number {
  const [mins, secs] = timeString.split(':').map(Number);
  return (mins || 0) * 60 + (secs || 0);
}

/**
 * Convert minutes to seconds
 */
export function minutesToSeconds(minutes: number): number {
  return minutes * 60;
}

/**
 * Get individual digits from a two-digit number
 */
export function getDigits(num: number): [string, string] {
  const str = num.toString().padStart(2, '0');
  return [str[0], str[1]];
}
