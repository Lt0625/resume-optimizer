import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Plus, Check, Layers } from 'lucide-react';
import { useResume } from '../store/useResume';
import { useToast } from './Toast';
import { CreateResumeDialog } from './CreateResumeDialog';
import { getCategoryColor, getCategoryDotColor } from '../types/resume';
import type { Resume } from '../types/resume';

import { formatRelativeTime } from '../utils/format';

interface ResumeSwitcherProps {
  /** 打开管理面板的回调（可选，由 EditorToolbar 控制） */
  onOpenManager?: () => void;
}

export function ResumeSwitcher({ onOpenManager }: ResumeSwitcherProps) {
  const { collection, dispatch } = useResume();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const activeResume = collection.resumes[collection.activeId];
  const resumeList: Resume[] = Object.values(collection.resumes).sort((a, b) => b.updatedAt - a.updatedAt);
  const totalResumes = resumeList.length;

  const handleSwitch = (id: string) => {
    if (id !== collection.activeId) {
      dispatch({ type: 'SWITCH_RESUME', id });
      showToast('已切换简历', 'success');
    }
    navigate(`/editor/${id}`);
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        {/* 当前简历标题按钮 — 更明显的样式 */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm bg-gray-50 border border-gray-200 text-gray-700 hover:bg-gray-100 hover:border-gray-300 transition-colors max-w-[240px]"
        >
          {/* 分类色点 */}
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              activeResume ? getCategoryDotColor(activeResume.category || '未分类') : 'bg-gray-300'
            }`}
          />
          <span className="truncate font-medium">
            {activeResume?.title ?? '未命名简历'}
          </span>
          <span className="text-xs text-gray-400 shrink-0">
            ({totalResumes})
          </span>
          <ChevronDown
            size={14}
            className={`text-gray-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {/* 下拉列表 */}
        {isOpen && (
          <div className="absolute top-full left-0 mt-1 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 overflow-hidden">
            {/* 列表标题 */}
            <div className="px-3 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">全部简历 ({totalResumes})</span>
              {onOpenManager && (
                <button
                  onClick={() => { setIsOpen(false); onOpenManager(); }}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  <Layers size={12} />
                  管理全部
                </button>
              )}
            </div>

            {/* 简历列表 */}
            <div className="max-h-72 overflow-y-auto py-1">
              {resumeList.map((resume) => {
                const isActive = resume.id === collection.activeId;
                return (
                  <button
                    key={resume.id}
                    onClick={() => handleSwitch(resume.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-left transition-colors ${
                      isActive ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm truncate ${isActive ? 'font-medium text-blue-700' : 'text-gray-800'}`}>
                        {resume.title}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`inline-block px-1.5 py-0.5 text-[10px] rounded-full ${getCategoryColor(resume.category || '未分类')}`}>
                          {resume.category || '未分类'}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatRelativeTime(resume.updatedAt)}
                        </span>
                      </div>
                    </div>
                    {isActive && (
                      <Check size={16} className="text-blue-600 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* 分隔线 */}
            <div className="border-t border-gray-100" />

            {/* 新建简历链接 */}
            <button
              onClick={() => { setIsOpen(false); setShowCreateDialog(true); }}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm text-blue-600 hover:bg-blue-50 transition-colors font-medium"
            >
              <Plus size={16} />
              新建简历
            </button>
          </div>
        )}
      </div>

      {/* 创建简历对话框 */}
      {showCreateDialog && (
        <CreateResumeDialog
          onClose={() => setShowCreateDialog(false)}
          onCreated={(id) => {
            setShowCreateDialog(false);
            navigate(`/editor/${id}`);
          }}
        />
      )}
    </>
  );
}
