import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadCollection, saveCollection, clearCollection, checkStorageCapacity } from './storage';
import { defaultCollection } from './defaultResume';
import type { ResumeCollection } from '../types/resumeStore';

const createMockStorage = () => {
  const storage: Record<string, string> = {};
  return {
    getItem: (key: string) => storage[key] ?? null,
    setItem: (key: string, value: string) => {
      storage[key] = value;
    },
    removeItem: (key: string) => {
      delete storage[key];
    },
    clear: () => {
      Object.keys(storage).forEach((k) => delete storage[k]);
    },
    get length() {
      return Object.keys(storage).length;
    },
    key: (index: number) => Object.keys(storage)[index] ?? null,
  };
};

const V2_KEY = 'resume-store-v2';

describe('storage v2', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMockStorage());
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('loadCollection', () => {
    it('should return fallback when no storage data exists', () => {
      const result = loadCollection(defaultCollection);
      expect(result).toEqual(defaultCollection);
    });

    it('should return parsed collection when v2 data exists', () => {
      const customCollection: ResumeCollection = {
        version: 2,
        resumes: {
          'resume-test-1': {
            ...defaultCollection.resumes['resume-default'],
            id: 'resume-test-1',
            title: '测试简历',
          },
        },
        activeId: 'resume-test-1',
      };
      localStorage.setItem(V2_KEY, JSON.stringify(customCollection));

      const result = loadCollection(defaultCollection);

      expect(result.version).toBe(2);
      expect(result.activeId).toBe('resume-test-1');
      expect(result.resumes['resume-test-1']).toBeDefined();
      expect(result.resumes['resume-test-1'].title).toBe('测试简历');
    });

    it('should merge fallback fields when v2 data is partial (missing activeId)', () => {
      const partialData = {
        version: 2,
        resumes: { 'resume-default': defaultCollection.resumes['resume-default'] },
        // activeId intentionally missing
      };
      localStorage.setItem(V2_KEY, JSON.stringify(partialData));

      const result = loadCollection(defaultCollection);

      // activeId should fall back to defaultCollection.activeId
      expect(result.activeId).toBe(defaultCollection.activeId);
      expect(result.resumes).toEqual(defaultCollection.resumes);
    });

    it('should merge fallback fields when v2 data is partial (missing resumes)', () => {
      const partialData = {
        version: 2,
        // resumes intentionally missing
        activeId: defaultCollection.activeId,
      };
      localStorage.setItem(V2_KEY, JSON.stringify(partialData));

      const result = loadCollection(defaultCollection);

      expect(result.resumes).toEqual(defaultCollection.resumes);
      expect(result.activeId).toBe(defaultCollection.activeId);
    });
  });

  describe('saveCollection', () => {
    it('should write to resume-store-v2 after debounce', () => {
      saveCollection(defaultCollection, 500);

      // Before debounce completes, nothing should be saved
      expect(localStorage.getItem(V2_KEY)).toBeNull();

      // Advance time past debounce
      vi.advanceTimersByTime(500);

      const saved = localStorage.getItem(V2_KEY);
      expect(saved).not.toBeNull();
      const parsed = JSON.parse(saved!);
      expect(parsed.version).toBe(2);
      expect(parsed.activeId).toBe(defaultCollection.activeId);
    });

    it('should only save the last call when called multiple times (debounce)', () => {
      const firstCollection: ResumeCollection = {
        version: 2,
        resumes: {
          'resume-first': {
            ...defaultCollection.resumes['resume-default'],
            id: 'resume-first',
            title: '第一份',
          },
        },
        activeId: 'resume-first',
      };
      const secondCollection: ResumeCollection = {
        version: 2,
        resumes: {
          'resume-second': {
            ...defaultCollection.resumes['resume-default'],
            id: 'resume-second',
            title: '第二份',
          },
        },
        activeId: 'resume-second',
      };

      saveCollection(firstCollection, 500);
      vi.advanceTimersByTime(200);
      saveCollection(secondCollection, 500);
      vi.advanceTimersByTime(500);

      const saved = localStorage.getItem(V2_KEY);
      expect(saved).not.toBeNull();
      const parsed = JSON.parse(saved!);
      expect(parsed.activeId).toBe('resume-second');
      expect(Object.keys(parsed.resumes)).toEqual(['resume-second']);
    });
  });

  describe('clearCollection', () => {
    it('should remove resume-store-v2 key from localStorage', () => {
      localStorage.setItem(V2_KEY, JSON.stringify(defaultCollection));
      expect(localStorage.getItem(V2_KEY)).not.toBeNull();

      clearCollection();

      expect(localStorage.getItem(V2_KEY)).toBeNull();
    });
  });

  describe('checkStorageCapacity', () => {
    it('should return correct format with ok, used, total, percent', () => {
      const result = checkStorageCapacity();

      expect(result).toHaveProperty('ok');
      expect(result).toHaveProperty('used');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('percent');
      expect(typeof result.ok).toBe('boolean');
      expect(typeof result.used).toBe('number');
      expect(typeof result.total).toBe('number');
      expect(typeof result.percent).toBe('number');
      expect(result.total).toBe(5 * 1024 * 1024);
    });

    it('should return ok=true and used=0 when localStorage is empty', () => {
      const result = checkStorageCapacity();

      expect(result.ok).toBe(true);
      expect(result.used).toBe(0);
      expect(result.percent).toBe(0);
    });

    it('should calculate used space from localStorage entries', () => {
      localStorage.setItem('key-a', 'value-a');
      // key-a (5) + value-a (7) = 12 chars

      const result = checkStorageCapacity();

      expect(result.used).toBe(12);
      expect(result.ok).toBe(true);
      expect(result.percent).toBe(0); // 12 / 5MB rounds to 0
    });
  });
});
