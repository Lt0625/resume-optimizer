import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadResume, saveResume, clearResume } from './storage';
import { defaultResume } from './defaultResume';

const createMockStorage = () => {
  const storage: Record<string, string> = {};
  return {
    getItem: (key: string) => storage[key] || null,
    setItem: (key: string, value: string) => { storage[key] = value; },
    removeItem: (key: string) => { delete storage[key]; },
    clear: () => { Object.keys(storage).forEach(k => delete storage[k]); },
  };
};

describe('storage', () => {
  const STORAGE_KEY = 'resume-draft-v1';
  let mockStorage: ReturnType<typeof createMockStorage>;

  beforeEach(() => {
    mockStorage = createMockStorage();
    vi.stubGlobal('localStorage', mockStorage);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('loadResume', () => {
    it('should return fallback when no data exists', () => {
      const result = loadResume(defaultResume);
      expect(result).toEqual(defaultResume);
    });

    it('should return parsed data when exists', () => {
      const savedResume = { ...defaultResume, basic_info: { ...defaultResume.basic_info, name: '测试用户' } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedResume));
      const result = loadResume(defaultResume);
      expect(result.basic_info.name).toBe('测试用户');
    });

    it('should merge saved data with fallback', () => {
      const savedResume = { basic_info: { name: '测试用户' } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedResume));
      const result = loadResume(defaultResume);
      expect(result.basic_info.name).toBe('测试用户');
      expect(result.template).toBe(defaultResume.template);
    });

    it('should return fallback for invalid JSON', () => {
      localStorage.setItem(STORAGE_KEY, '{ invalid json');
      const result = loadResume(defaultResume);
      expect(result).toEqual(defaultResume);
    });
  });

  describe('saveResume', () => {
    it('should save resume with debounce', () => {
      saveResume(defaultResume, 0);
      vi.runAllTimers();
      const saved = localStorage.getItem(STORAGE_KEY);
      expect(saved).toBeDefined();
      const parsed = JSON.parse(saved!);
      expect(parsed.basic_info.name).toBe(defaultResume.basic_info.name);
    });

    it('should update updatedAt', () => {
      saveResume(defaultResume, 0);
      vi.runAllTimers();
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = JSON.parse(saved!);
      expect(parsed.updatedAt).toBeDefined();
      expect(typeof parsed.updatedAt).toBe('number');
    });

    it('should debounce multiple calls', () => {
      saveResume(defaultResume, 500);
      saveResume({ ...defaultResume, basic_info: { ...defaultResume.basic_info, name: '新名字' } }, 500);
      vi.advanceTimersByTime(200);
      const saved1 = localStorage.getItem(STORAGE_KEY);
      expect(saved1).toBeNull();
      vi.advanceTimersByTime(400);
      const saved2 = localStorage.getItem(STORAGE_KEY);
      expect(saved2).toBeDefined();
      const parsed = JSON.parse(saved2!);
      expect(parsed.basic_info.name).toBe('新名字');
    });
  });

  describe('clearResume', () => {
    it('should remove resume from storage', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultResume));
      clearResume();
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });
});
