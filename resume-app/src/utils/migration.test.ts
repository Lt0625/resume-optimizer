import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { needsMigration, migrateV1ToV2 } from './migration';
import { defaultResume } from './defaultResume';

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

const V1_KEY = 'resume-draft-v1';
const V2_KEY = 'resume-store-v2';
const MIGRATION_FLAG = 'resume-migrated';

describe('migration', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMockStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('needsMigration', () => {
    it('should return true when v2 does not exist, v1 exists, and migration flag is not set', () => {
      localStorage.setItem(V1_KEY, JSON.stringify(defaultResume));
      expect(needsMigration()).toBe(true);
    });

    it('should return false when v2 already exists', () => {
      localStorage.setItem(V1_KEY, JSON.stringify(defaultResume));
      localStorage.setItem(V2_KEY, '{}');
      expect(needsMigration()).toBe(false);
    });

    it('should return false when v1 does not exist', () => {
      expect(needsMigration()).toBe(false);
    });

    it('should return false when resume-migrated flag is set to true', () => {
      localStorage.setItem(V1_KEY, JSON.stringify(defaultResume));
      localStorage.setItem(MIGRATION_FLAG, 'true');
      expect(needsMigration()).toBe(false);
    });
  });

  describe('migrateV1ToV2', () => {
    it('should return a correct ResumeCollection structure (version=2, 1 resume, activeId matches)', () => {
      const v1Resume = {
        ...defaultResume,
        basic_info: { ...defaultResume.basic_info, name: '测试用户' },
      };
      localStorage.setItem(V1_KEY, JSON.stringify(v1Resume));

      const result = migrateV1ToV2();

      expect(result).not.toBeNull();
      expect(result!.version).toBe(2);
      expect(Object.keys(result!.resumes)).toHaveLength(1);
      const resumeId = Object.keys(result!.resumes)[0];
      expect(result!.activeId).toBe(resumeId);
    });

    it('should include id and createdAt fields in the migrated resume', () => {
      localStorage.setItem(V1_KEY, JSON.stringify(defaultResume));

      const result = migrateV1ToV2();

      expect(result).not.toBeNull();
      const migratedResume = result!.resumes[result!.activeId];
      expect(migratedResume.id).toBeDefined();
      expect(typeof migratedResume.id).toBe('string');
      expect(migratedResume.id).not.toBe('');
      expect(migratedResume.createdAt).toBeDefined();
      expect(typeof migratedResume.createdAt).toBe('number');
    });

    it('should keep v1 key (resume-draft-v1) in localStorage after migration', () => {
      localStorage.setItem(V1_KEY, JSON.stringify(defaultResume));

      migrateV1ToV2();

      expect(localStorage.getItem(V1_KEY)).not.toBeNull();
    });

    it('should set resume-migrated=true flag after migration', () => {
      localStorage.setItem(V1_KEY, JSON.stringify(defaultResume));

      migrateV1ToV2();

      expect(localStorage.getItem(MIGRATION_FLAG)).toBe('true');
    });

    it('should return null when v1 does not exist', () => {
      const result = migrateV1ToV2();
      expect(result).toBeNull();
    });
  });
});
