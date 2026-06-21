import type { Resume } from '../types/resume';

const STORAGE_KEY = 'resume-draft-v1';

export function loadResume(fallback: Resume): Resume {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}

let saveTimer: number | null = null;
export function saveResume(resume: Resume, debounceMs = 500): void {
  if (saveTimer !== null) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...resume, updatedAt: Date.now() }));
    } catch {
      /* ignore quota errors */
    }
  }, debounceMs);
}

export function clearResume(): void {
  localStorage.removeItem(STORAGE_KEY);
}
