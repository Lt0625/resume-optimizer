import { useRef, useCallback } from 'react';
import type { ResumeCollection } from '../types/resumeStore';

const MAX_HISTORY_SIZE = 50;

interface HistoryState {
  past: ResumeCollection[];
  present: ResumeCollection;
  future: ResumeCollection[];
}

/**
 * 历史记录管理 hook
 * 用于实现撤销/重做功能
 */
export function useHistory(initialState: ResumeCollection) {
  const historyRef = useRef<HistoryState>({
    past: [],
    present: initialState,
    future: [],
  });

  /**
   * 记录新状态到历史栈
   */
  const pushState = useCallback((newState: ResumeCollection) => {
    const { past, present } = historyRef.current;
    
    // 新状态入栈
    historyRef.current = {
      past: [...past.slice(-MAX_HISTORY_SIZE + 1), present],
      present: newState,
      future: [], // 新操作清空重做栈
    };
  }, []);

  /**
   * 撤销操作
   */
  const undo = useCallback(() => {
    const { past, present, future } = historyRef.current;
    
    if (past.length === 0) return null;
    
    const previous = past[past.length - 1];
    const newPast = past.slice(0, -1);
    
    historyRef.current = {
      past: newPast,
      present: previous,
      future: [present, ...future],
    };
    
    return previous;
  }, []);

  /**
   * 重做操作
   */
  const redo = useCallback(() => {
    const { past, present, future } = historyRef.current;
    
    if (future.length === 0) return null;
    
    const next = future[0];
    const newFuture = future.slice(1);
    
    historyRef.current = {
      past: [...past, present],
      present: next,
      future: newFuture,
    };
    
    return next;
  }, []);

  /**
   * 获取当前状态
   */
  const getPresent = useCallback(() => {
    return historyRef.current.present;
  }, []);

  /**
   * 获取可撤销次数
   */
  const getUndoCount = useCallback(() => {
    return historyRef.current.past.length;
  }, []);

  /**
   * 获取可重做次数
   */
  const getRedoCount = useCallback(() => {
    return historyRef.current.future.length;
  }, []);

  /**
   * 清空历史记录
   */
  const clearHistory = useCallback(() => {
    historyRef.current = {
      past: [],
      present: historyRef.current.present,
      future: [],
    };
  }, []);

  return {
    pushState,
    undo,
    redo,
    getPresent,
    getUndoCount,
    getRedoCount,
    clearHistory,
  };
}