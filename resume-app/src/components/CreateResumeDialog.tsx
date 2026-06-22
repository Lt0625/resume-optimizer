import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, FilePlus, Copy, FolderOpen } from 'lucide-react';
import { useResume } from '../store/useResume';
import { useToast } from './Toast';
import { RESUME_CATEGORIES, getCategoryColor } from '../types/resume';
import { TEMPLATE_OPTIONS } from '../constants/templates';
import type { TemplateId } from '../types/resume';

type CreateMode = 'new' | 'copy';

interface CreateResumeDialogProps {
  onClose: () => void;
  /** 创建成功后的回调，参数为新简历 ID */
  onCreated?: (newResumeId: string) => void;
}

export function CreateResumeDialog({ onClose, onCreated }: CreateResumeDialogProps) {
  const { collection, dispatch } = useResume();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<CreateMode>('new');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('未分类');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('classic');
  const [copyFromId, setCopyFromId] = useState<string>('');

  // 用于 dispatch 后检测 activeId 变化
  const prevActiveId = useRef(collection.activeId);
  const pendingNavigate = useRef(false);

  const resumeList = Object.values(collection.resumes).sort((a, b) => b.updatedAt - a.updatedAt);

  // 当切换到复制模式且未选择来源简历时，自动选择第一个
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (mode === 'copy' && !copyFromId && resumeList.length > 0) {
      setCopyFromId(resumeList[0].id);
    }
  }, [mode, resumeList]);

  useEffect(() => {
    if (pendingNavigate.current && collection.activeId !== prevActiveId.current) {
      pendingNavigate.current = false;
      const newId = collection.activeId;
      showToast('简历创建成功', 'success');
      if (onCreated) {
        onCreated(newId);
      } else {
        navigate(`/editor/${newId}`);
        onClose();
      }
    }
    prevActiveId.current = collection.activeId;
  }, [collection.activeId, navigate, onClose, onCreated, showToast]);

  const handleCreate = () => {
    if (mode === 'copy') {
      if (!copyFromId) return;
      dispatch({ type: 'CREATE_RESUME', fromResumeId: copyFromId, category });
    } else {
      // 合并模式：始终带模板选择（默认 classic）
      dispatch({ type: 'CREATE_RESUME', template: selectedTemplate, title: title.trim() || undefined, category });
    }
    pendingNavigate.current = true;
  };

  const canCreate = mode !== 'copy' || !!copyFromId;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">新建简历</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 内容区 */}
        <div className="px-6 py-5">
          {/* 模式选择 */}
          <div className="flex gap-2 mb-5">
            <ModeButton active={mode === 'new'} onClick={() => setMode('new')} icon={<FilePlus size={16} />} label="新建简历" />
            <ModeButton active={mode === 'copy'} onClick={() => setMode('copy')} icon={<Copy size={16} />} label="复制现有" />
          </div>

          {/* 新建模式（标题 + 模板选择） */}
          {mode === 'new' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">简历标题（可选）</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="未命名简历"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  onKeyDown={(e) => { if (e.key === 'Enter' && canCreate) handleCreate(); }}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择模板</label>
                <div className="grid grid-cols-1 gap-2">
                  {TEMPLATE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setSelectedTemplate(opt.id)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all ${
                        selectedTemplate === opt.id
                          ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ background: opt.color }} />
                      <div>
                        <div className="text-sm font-medium text-gray-800">{opt.label}</div>
                        <div className="text-xs text-gray-500">{opt.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 复制现有模式 */}
          {mode === 'copy' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">选择要复制的简历</label>
              <select
                value={copyFromId}
                onChange={(e) => setCopyFromId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent bg-white"
              >
                {resumeList.map((resume) => (
                  <option key={resume.id} value={resume.id}>
                    {resume.title} ({resume.category || '未分类'})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-2">
                复制选定简历的全部内容，包括基本信息、经历、模板和样式设置。
              </p>
            </div>
          )}

          {/* 分类选择（所有模式通用） */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FolderOpen size={14} className="inline mr-1 -mt-0.5" />
              选择分类
            </label>
            <div className="flex flex-wrap gap-2">
              {RESUME_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all ${
                    category === cat
                      ? getCategoryColor(cat) + ' ring-2 ring-offset-1 ring-gray-300 font-semibold'
                      : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleCreate}
            disabled={!canCreate}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            创建简历
          </button>
        </div>
      </div>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
        active
          ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-200'
          : 'border-gray-200 text-gray-600 hover:border-gray-300'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
