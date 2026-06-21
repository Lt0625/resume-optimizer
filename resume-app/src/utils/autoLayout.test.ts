import { describe, it, expect } from 'vitest';
import { totalContentLength, computeLevel, computeLayout, LAYOUT_PRESETS } from './autoLayout';
import { defaultResume } from './defaultResume';

describe('autoLayout', () => {
  describe('totalContentLength', () => {
    it('should count all text content', () => {
      const resume = { ...defaultResume };
      const len = totalContentLength(resume);
      expect(len).toBeGreaterThan(0);
    });

    it('should handle empty resume', () => {
      const resume = {
        ...defaultResume,
        basic_info: { ...defaultResume.basic_info, summary: '' },
        education: [],
        experience: [],
        projects: [],
        skills: [],
      };
      expect(totalContentLength(resume)).toBe(0);
    });
  });

  describe('computeLevel', () => {
    it('should return relaxed for short content', () => {
      const resume = {
        ...defaultResume,
        basic_info: { ...defaultResume.basic_info, summary: '简短描述' },
        education: [],
        experience: [],
        projects: [],
        skills: [],
      };
      expect(computeLevel(resume)).toBe('relaxed');
    });

    it('should return standard for medium content', () => {
      const resume = {
        ...defaultResume,
        basic_info: { ...defaultResume.basic_info, summary: 'x'.repeat(600) },
      };
      expect(computeLevel(resume)).toBe('standard');
    });

    it('should return compact for long content', () => {
      const resume = {
        ...defaultResume,
        basic_info: { ...defaultResume.basic_info, summary: 'x'.repeat(1500) },
      };
      expect(computeLevel(resume)).toBe('compact');
    });

    it('should return extra-compact for very long content', () => {
      const resume = {
        ...defaultResume,
        basic_info: { ...defaultResume.basic_info, summary: 'x'.repeat(2600) },
      };
      expect(computeLevel(resume)).toBe('extra-compact');
    });
  });

  describe('computeLayout', () => {
    it('should return manual config in manual mode', () => {
      const resume = {
        ...defaultResume,
        layout: {
          ...defaultResume.layout,
          mode: 'manual' as const,
          manual: { fontSize: '12pt', lineHeight: 1.6, sectionGap: '1.2em', padding: '18mm' },
        },
      };
      const layout = computeLayout(resume);
      expect(layout.fontSize).toBe('12pt');
      expect(layout.lineHeight).toBe(1.6);
    });

    it('should return preset config in auto mode', () => {
      const resume = { ...defaultResume };
      const layout = computeLayout(resume);
      expect(layout).toBeDefined();
      expect(layout.fontSize).toBeDefined();
    });
  });

  describe('LAYOUT_PRESETS', () => {
    it('should have 4 presets', () => {
      expect(LAYOUT_PRESETS.length).toBe(4);
    });

    it('should have correct thresholds', () => {
      expect(LAYOUT_PRESETS[0].threshold).toBe(0);
      expect(LAYOUT_PRESETS[1].threshold).toBe(600);
      expect(LAYOUT_PRESETS[2].threshold).toBe(1500);
      expect(LAYOUT_PRESETS[3].threshold).toBe(2500);
    });

    it('should have correct levels', () => {
      expect(LAYOUT_PRESETS.map(p => p.level)).toEqual(['relaxed', 'standard', 'compact', 'extra-compact']);
    });
  });
});
