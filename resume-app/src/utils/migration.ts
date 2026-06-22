import type { Resume } from '../types/resume';
import type { ResumeCollection } from '../types/resumeStore';
import { defaultResume, newId } from './defaultResume';

const V1_KEY = 'resume-draft-v1';
const V2_KEY = 'resume-store-v2';
const MIGRATION_FLAG = 'resume-migrated';

/**
 * 检测是否需要从 v1 迁移到 v2
 * 条件：v2 不存在 && v1 存在 && 迁移标记未设置为 true
 */
export function needsMigration(): boolean {
  // v2 已存在，无需迁移
  if (localStorage.getItem(V2_KEY)) return false;
  // v1 不存在，无需迁移
  if (!localStorage.getItem(V1_KEY)) return false;
  // 已迁移标记为 true，不重复迁移
  if (localStorage.getItem(MIGRATION_FLAG) === 'true') return false;
  return true;
}

/**
 * 执行 v1 → v2 数据迁移
 * 读取 v1 简历数据，包装为 ResumeCollection，写入 v2，设置迁移标记
 * 不删除 v1 key（保留作为回退保险）
 * @returns 迁移后的 ResumeCollection，失败返回 null
 */
export function migrateV1ToV2(): ResumeCollection | null {
  try {
    const raw = localStorage.getItem(V1_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<Resume>;
    // 合并 defaultResume 确保所有字段完整
    const resume: Resume = {
      ...defaultResume,
      ...parsed,
      id: newId('resume'),
      createdAt: parsed.updatedAt ?? Date.now(),
      updatedAt: parsed.updatedAt ?? Date.now(),
    };

    const collection: ResumeCollection = {
      version: 2,
      resumes: { [resume.id]: resume },
      activeId: resume.id,
    };

    // 写入 v2
    localStorage.setItem(V2_KEY, JSON.stringify(collection));
    // 设置迁移标记
    localStorage.setItem(MIGRATION_FLAG, 'true');
    // 不删除 v1 key — 保留作为回退保险

    return collection;
  } catch {
    return null;
  }
}
