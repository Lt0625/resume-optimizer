import type { Resume, LayoutConfig, LayoutLevel } from '../types/resume';

export interface LayoutPreset {
  level: LayoutLevel;
  label: string;
  config: LayoutConfig;
  threshold: number; // 触发此挡的最小字符数
}

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    level: 'relaxed',
    label: '宽松',
    threshold: 0,
    config: { fontSize: '12pt', lineHeight: 1.6, sectionGap: '1.2em', padding: '18mm' },
  },
  {
    level: 'standard',
    label: '标准',
    threshold: 600,
    config: { fontSize: '10.5pt', lineHeight: 1.45, sectionGap: '0.9em', padding: '15mm' },
  },
  {
    level: 'compact',
    label: '紧凑',
    threshold: 1500,
    config: { fontSize: '9.5pt', lineHeight: 1.35, sectionGap: '0.7em', padding: '12mm' },
  },
  {
    level: 'extra-compact',
    label: '超量',
    threshold: 2500,
    config: { fontSize: '9pt', lineHeight: 1.25, sectionGap: '0.5em', padding: '10mm' },
  },
];

export function totalContentLength(resume: Resume): number {
  const parts: string[] = [
    resume.basic_info.summary,
    ...resume.education.map((e) => e.description),
    ...resume.experience.flatMap((e) => e.bullets),
    ...resume.projects.map((p) => p.description),
    ...resume.skills.map((s) => s.name),
  ];
  return parts.join(' ').length;
}

export function computeLevel(resume: Resume): LayoutLevel {
  const len = totalContentLength(resume);
  let level: LayoutLevel = 'relaxed';
  for (const preset of LAYOUT_PRESETS) {
    if (len >= preset.threshold) level = preset.level;
  }
  return level;
}

export function computeLayout(resume: Resume): LayoutConfig {
  if (resume.layout.mode === 'manual') {
    return resume.layout.manual;
  }
  const level = computeLevel(resume);
  const preset = LAYOUT_PRESETS.find((p) => p.level === level) ?? LAYOUT_PRESETS[1];
  return preset.config;
}

export function layoutToCSSVars(config: LayoutConfig): React.CSSProperties {
  return {
    ['--font-size' as string]: config.fontSize,
    ['--line-height' as string]: config.lineHeight,
    ['--section-gap' as string]: config.sectionGap,
    ['--page-padding' as string]: config.padding,
  } as React.CSSProperties;
}

export function getLayoutLabel(level: LayoutLevel): string {
  return LAYOUT_PRESETS.find((p) => p.level === level)?.label ?? '标准';
}
