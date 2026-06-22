import type { Resume } from '../types/resume';
import type { ResumeCollection } from '../types/resumeStore';
import { needsMigration, migrateV1ToV2 } from './migration';

const STORAGE_KEY_V1 = 'resume-draft-v1';
const STORAGE_KEY_V2 = 'resume-store-v2';

// ============ V1 存储函数（保留，供迁移逻辑读取）============

export function loadResume(fallback: Resume): Resume {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V1);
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
      localStorage.setItem(STORAGE_KEY_V1, JSON.stringify({ ...resume, updatedAt: Date.now() }));
    } catch {
      /* ignore quota errors */
    }
  }, debounceMs);
}

export function clearResume(): void {
  localStorage.removeItem(STORAGE_KEY_V1);
}

// ============ V2 存储函数（多简历集合）============

/**
 * 读取简历集合 — 优先读 v2，不存在时检查迁移，都不存在返回 fallback
 */
export function loadCollection(fallback: ResumeCollection): ResumeCollection {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_V2);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ResumeCollection>;
      // 合并 fallback 确保字段完整
      return {
        version: 2,
        resumes: parsed.resumes ?? fallback.resumes,
        activeId: parsed.activeId ?? fallback.activeId,
      };
    }
  } catch {
    // JSON 解析失败，继续检查迁移
  }

  // v2 不存在，检查是否需要从 v1 迁移
  if (needsMigration()) {
    const migrated = migrateV1ToV2();
    if (migrated) return migrated;
  }

  return fallback;
}

let collectionSaveTimer: number | null = null;
let pendingCollection: ResumeCollection | null = null;

/** 存储错误回调 — 由 ResumeProvider 设置，用于在保存失败时通知用户 */
let storageErrorHandler: ((msg: string) => void) | null = null;

/** 设置存储错误回调（由 Provider 组件设置） */
export function setStorageErrorHandler(handler: ((msg: string) => void) | null): void {
  storageErrorHandler = handler;
}

/** 尝试写入 localStorage，失败时通知错误回调 */
function tryWriteCollection(collection: ResumeCollection): boolean {
  try {
    localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(collection));
    return true;
  } catch {
    const cap = checkStorageCapacity();
    if (storageErrorHandler) {
      if (!cap.ok) {
        storageErrorHandler(
          `存储空间不足（已用 ${cap.percent}%），数据未能保存。建议导出 JSON 备份或删除不需要的简历。`,
        );
      } else {
        storageErrorHandler('数据保存失败，请稍后重试或导出备份。');
      }
    }
    return false;
  }
}

/**
 * 保存简历集合 — debounce 写入 v2 key
 */
export function saveCollection(collection: ResumeCollection, debounceMs = 500): void {
  pendingCollection = collection;
  // 发送"保存中"状态事件
  window.dispatchEvent(new CustomEvent('resume-saving'));
  if (collectionSaveTimer !== null) window.clearTimeout(collectionSaveTimer);
  collectionSaveTimer = window.setTimeout(() => {
    if (pendingCollection) {
      const success = tryWriteCollection(pendingCollection);
      // 发送保存结果状态事件
      window.dispatchEvent(new CustomEvent(success ? 'resume-saved' : 'resume-save-error'));
      pendingCollection = null;
    }
    collectionSaveTimer = null;
  }, debounceMs);
}

/**
 * 立即写入待保存的集合数据（跳过 debounce 等待）
 * 在页面跳转/刷新前调用，防止数据丢失
 */
export function flushCollectionSave(): void {
  if (collectionSaveTimer !== null) {
    window.clearTimeout(collectionSaveTimer);
    collectionSaveTimer = null;
  }
  if (pendingCollection) {
    tryWriteCollection(pendingCollection);
    pendingCollection = null;
  }
}

/**
 * 清除 v2 存储
 */
export function clearCollection(): void {
  localStorage.removeItem(STORAGE_KEY_V2);
}

/**
 * 检测 LocalStorage 存储容量
 * 以 5MB 为阈值，85% 时 ok=false
 */
export function checkStorageCapacity(): { ok: boolean; used: number; total: number; percent: number } {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) total += (localStorage.getItem(key)?.length ?? 0) + key.length;
  }
  const capacity = 5 * 1024 * 1024; // 5MB
  const percent = (total / capacity) * 100;
  return { ok: percent < 85, used: total, total: capacity, percent: Math.round(percent) };
}

// ============ JSON 导入导出功能 ============

/**
 * 导出简历集合为 JSON 文件
 * @param collection 简历集合数据
 * @returns 是否成功触发下载
 */
export function exportToJson(collection: ResumeCollection): boolean {
  try {
    const data = JSON.stringify(collection, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    const filename = `resume_backup_${timestamp}.json`;
    
    // 创建临时下载链接
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    return true;
  } catch {
    return false;
  }
}

/**
 * 从 JSON 文件导入简历集合
 * @param file JSON 文件对象
 * @returns 解析后的简历集合或错误信息
 */
export async function importFromJson(file: File): Promise<{ success: boolean; data?: ResumeCollection; error?: string }> {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    
    // 验证数据结构
    if (!validateCollection(parsed)) {
      return { success: false, error: 'JSON 文件格式不正确，缺少必要字段' };
    }
    
    return { success: true, data: parsed as ResumeCollection };
  } catch (e) {
    return { success: false, error: `JSON 解析失败: ${e instanceof Error ? e.message : '未知错误'}` };
  }
}

/**
 * 验证简历集合数据结构
 */
function validateCollection(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  
  // 检查必要字段
  if (obj.version !== 2) return false;
  if (!obj.resumes || typeof obj.resumes !== 'object') return false;
  if (!obj.activeId || typeof obj.activeId !== 'string') return false;
  
  // 检查至少有一份简历
  const resumes = obj.resumes as Record<string, unknown>;
  if (Object.keys(resumes).length === 0) return false;
  
  // 检查 activeId 存在于 resumes 中
  if (!resumes[obj.activeId]) return false;
  
  return true;
}
