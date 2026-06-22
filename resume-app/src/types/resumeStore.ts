import type { Resume } from './resume';

/** 简历元信息（列表展示用，不包含完整内容） */
export interface ResumeMeta {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

/** 多简历集合 — Phase 2B 核心数据结构 */
export interface ResumeCollection {
  version: 2;
  resumes: Record<string, Resume>;
  activeId: string;
}

/** 从 Resume 提取元信息（列表展示用） */
export function toMeta(resume: Resume): ResumeMeta {
  return {
    id: resume.id,
    title: resume.title,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
  };
}
