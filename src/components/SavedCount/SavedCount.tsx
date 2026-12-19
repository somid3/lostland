'use client';

/**
 * SavedCount — the small count pill on the Saved link, shown once anything
 * is saved. Rendering only (SavedCount.logic.ts).
 */
import { useSavedCountLogic } from './SavedCount.logic';
import type { SavedCountProps } from './SavedCount.types';
import './SavedCount.styles.css';

export const SavedCount = ({ className }: SavedCountProps) => {
  const { count } = useSavedCountLogic();
  if (!count) return null;
  return <span className={`saved-count${className ? ` ${className}` : ''}`}>{count}</span>;
};
