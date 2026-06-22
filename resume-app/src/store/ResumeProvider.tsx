import React, { useEffect, useRef, useCallback, useState } from 'react';
import { loadCollection, saveCollection, flushCollectionSave, checkStorageCapacity, setStorageErrorHandler } from '../utils/storage';
import { defaultCollection } from '../utils/defaultResume';
import { resumeReducer } from './resumeReducer';
import { ResumeContext } from './ResumeContext';
import { useHistory } from './useHistory';
import type { ResumeCollection } from '../types/resumeStore';
import type { ResumeAction } from './resumeReducer';

export function ResumeProvider({ children }: { children: React.ReactNode }) {
  const initialCollection = loadCollection(defaultCollection);
  const history = useHistory(initialCollection);
  
  // 使用 ref 存储是否正在执行撤销/重做操作
  const isUndoRedoRef = useRef(false);
  
  // 强制更新函数
  const forceUpdateRef = useRef<((state: ResumeCollection) => void) | null>(null);
  
  // 自定义 dispatch 包装器，支持历史记录
  const dispatchWithHistory = useCallback((action: ResumeAction | { type: 'UNDO' } | { type: 'REDO' }) => {
    // UNDO/REDO 操作直接返回历史状态，不经过 reducer
    if (action.type === 'UNDO') {
      const previousState = history.undo();
      if (previousState) {
        isUndoRedoRef.current = true;
        forceUpdateRef.current?.(previousState);
      }
      return;
    }
    
    if (action.type === 'REDO') {
      const nextState = history.redo();
      if (nextState) {
        isUndoRedoRef.current = true;
        forceUpdateRef.current?.(nextState);
      }
      return;
    }
    
    // 普通操作：先记录历史，再执行 reducer
    const currentState = history.getPresent();
    const newState = resumeReducer(currentState, action);
    
    // 只有状态真正改变时才记录历史
    if (currentState !== newState) {
      history.pushState(newState);
    }
    
    // 触发更新
    forceUpdateRef.current?.(newState);
  }, [history]);
  
  // 使用 useState 来管理当前状态
  const [collection, setCollection] = useState<ResumeCollection>(initialCollection);
  
  // 将 setCollection 赋值给 forceUpdateRef（在组件挂载后）
  useEffect(() => {
    forceUpdateRef.current = setCollection;
  }, []);

  // 派生 active 简历；若 activeId 不存在则 fallback 到第一份
  const resume = collection.resumes[collection.activeId] ?? Object.values(collection.resumes)[0];

  // 设置存储错误回调
  useEffect(() => {
    setStorageErrorHandler((msg: string) => {
      // 使用 CustomEvent 通知 Toast 组件
      window.dispatchEvent(new CustomEvent('resume-storage-error', { detail: msg }));
    });
    return () => setStorageErrorHandler(null);
  }, []);

  // 防抖自动保存（跳过撤销/重做操作）
  useEffect(() => {
    if (!isUndoRedoRef.current) {
      saveCollection(collection);
    }
    isUndoRedoRef.current = false;
  }, [collection]);

  // 页面关闭/刷新前立即保存，防止防抖未完成导致数据丢失
  useEffect(() => {
    const handleBeforeUnload = () => flushCollectionSave();
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // 初始化时检查存储容量
  useEffect(() => {
    const cap = checkStorageCapacity();
    if (!cap.ok) {
      window.dispatchEvent(
        new CustomEvent('resume-storage-error', {
          detail: `存储空间已使用 ${cap.percent}%，建议导出备份或删除不需要的简历。`,
        }),
      );
    }
  }, []);

  // 提供历史记录状态给外部使用
  const undoCount = history.getUndoCount();
  const redoCount = history.getRedoCount();

  return (
    <ResumeContext.Provider value={{ 
      resume, 
      collection, 
      dispatch: dispatchWithHistory,
      undoCount,
      redoCount,
    }}>
      {children}
    </ResumeContext.Provider>
  );
}
