import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Trash2, Edit2, Plus, Check, X } from 'lucide-react';
import { useResume } from '../store/useResume';
import { useToast } from './Toast';
import { CreateResumeDialog } from './CreateResumeDialog';
import { TEMPLATE_LABELS } from '../constants/templates';
import { formatRelativeTime } from '../utils/format';

export function ResumeListPanel() {
  const { collection, dispatch } = useResume();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renamingId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [renamingId]);

  const resumeList: Resume[] = Object.values(collection.resumes).sort((a, b) => b.updatedAt - a.updatedAt);
  const canDelete = Object.keys(collection.resumes).length > 1;

  const handleSwitch = (id: string) => {
    if (id !== collection.activeId) {
      dispatch({ type: 'SWITCH_RESUME', id });
    }
    navigate(`/editor/${id}`);
  };

  const handleDuplicate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch({ type: 'DUPLICATE_RESUME', id });
    showToast('简历已复制', 'success');
  };

  const handleStartRename = (resume: Resume, e: React.MouseEvent) => {
    e.stopPropagation();
    setRenamingId(resume.id);
    setRenameValue(resume.title);
  };

  const handleConfirmRename = () => {
    if (renamingId && renameValue.trim()) {
      dispatch({ type: 'RENAME_RESUME', id: renamingId, title: renameValue.trim() });
      showToast('已重命名', 'success');
    }
    setRenamingId(null);
    setRenameValue('');
  };

  const handleCancelRename = () => {
    setRenamingId(null);
    setRenameValue('');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canDelete) {
      showToast('至少保留一份简历', 'error');
      return;
    }
    setConfirmDeleteId(id);
  };

  const handleConfirmDelete = () => {
    if (confirmDeleteId) {
      // 在 dispatch 之前计算目标 ID，避免依赖状态更新
      let targetId: string | null = null;
      if (confirmDeleteId === collection.activeId) {
        const remaining = Object.values(collection.resumes)
          .filter(r => r.id !== confirmDeleteId)
          .sort((a, b) => b.updatedAt - a.updatedAt);
        if (remaining.length > 0) {
          targetId = remaining[0].id;
        }
      }
      dispatch({ type: 'DELETE_RESUME', id: confirmDeleteId });
      showToast('简历已删除', 'info');
      if (targetId) {
        navigate(`/editor/${targetId}`);
      }
    }
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-3">
      {/* 新建简历按钮 */}
      <button
        onClick={() => setShowCreateDialog(true)}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
      >
        <Plus size={18} />
        新建简历
      </button>

      {/* 简历列表 */}
      <div className="space-y-2">
        {resumeList.map((resume) => {
          const isActive = resume.id === collection.activeId;
          const isRenaming = renamingId === resume.id;
          const isConfirmingDelete = confirmDeleteId === resume.id;

          return (
            <div
              key={resume.id}
              onClick={() => !isRenaming && !isConfirmingDelete && handleSwitch(resume.id)}
              className={`relative bg-white rounded-lg border p-4 cursor-pointer transition-all ${
                isActive
                  ? 'border-blue-500 ring-1 ring-blue-200 shadow-sm'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
            >
              {/* active 标签 */}
              {isActive && (
                <span className="absolute top-2 right-2 px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                  编辑中
                </span>
              )}

              {/* 重命名模式 */}
              {isRenaming ? (
                <div className="flex items-center gap-2">
                  <input
                    ref={renameInputRef}
                    type="text"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleConfirmRename();
                      if (e.key === 'Escape') handleCancelRename();
                    }}
                    className="flex-1 px-2 py-1 border border-blue-400 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <button
                    onClick={handleConfirmRename}
                    className="p-1 text-green-600 hover:bg-green-50 rounded"
                    title="确认"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    onClick={handleCancelRename}
                    className="p-1 text-gray-400 hover:bg-gray-50 rounded"
                    title="取消"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : isConfirmingDelete ? (
                /* 删除确认模式 */
                <div className="flex items-center justify-between">
                  <span className="text-sm text-red-600 font-medium">确认删除？</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleConfirmDelete}
                      className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
                    >
                      删除
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded hover:bg-gray-200"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                /* 正常显示模式 */
                <>
                  <h3 className="font-medium text-gray-800 text-sm mb-1 truncate pr-16">
                    {resume.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <span className="px-1.5 py-0.5 bg-gray-100 rounded">
                      {TEMPLATE_LABELS[resume.template] ?? resume.template}
                    </span>
                    <span>{formatRelativeTime(resume.updatedAt)}</span>
                  </div>
                  {/* 操作按钮 */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleDuplicate(resume.id, e)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="复制"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={(e) => handleStartRename(resume, e)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      title="重命名"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={(e) => handleDelete(resume.id, e)}
                      disabled={!canDelete}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-400"
                      title={canDelete ? '删除' : '至少保留一份简历'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* 创建简历对话框 */}
      {showCreateDialog && (
        <CreateResumeDialog onClose={() => setShowCreateDialog(false)} />
      )}
    </div>
  );
}
