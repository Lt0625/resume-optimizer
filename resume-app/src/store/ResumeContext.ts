import React, { createContext } from 'react';
import type { Resume } from '../types/resume';
import type { ResumeCollection } from '../types/resumeStore';
import { resumeReducer } from './resumeReducer';

export interface ResumeContextValue {
  resume: Resume;
  collection: ResumeCollection;
  dispatch: React.Dispatch<Parameters<typeof resumeReducer>[1] | { type: 'UNDO' } | { type: 'REDO' }>;
  undoCount: number;
  redoCount: number;
}

export const ResumeContext = createContext<ResumeContextValue | null>(null);
