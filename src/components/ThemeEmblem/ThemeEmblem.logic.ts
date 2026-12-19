'use client';

/**
 * ThemeEmblem logic — the picture waits, drawn at its first frame (nothing
 * yet), until it scrolls into view, then plays once. The page as built
 * already carries the waiting state, so nothing flashes before the script
 * runs; a visitor who asks for less motion gets the finished picture
 * straight away (ThemeEmblem.styles.css).
 */
import { useWriteWhenSeen } from '@/components/FreeInitial/FreeInitial.logic';

export function useThemeEmblemLogic() {
  const { ref, seen } = useWriteWhenSeen<SVGSVGElement>();
  return { ref, state: seen ? 'is-playing' : 'is-waiting' };
}
