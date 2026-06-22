import { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X, Plus, Search, Copy, Trash2, Edit2, Check, FolderOpen,
  FileText, Calendar, Layers, AlertCircle,
} from 'lucide-react';
import { useResume } from '../store/useResume';
import { useToast } from './Toast';
import { CreateResumeDialog } from './CreateResumeDialog';
import { RESUME_CATEGORIES, getCategoryColor } from '../types/resume';
import type { Resume, TemplateId } from '../types/resume';

const TEMPLATE_LABELS: Record<TemplateId, string> = {
  classic: '经典',
  minimal: '简约',
  creative: '创意',
  'tech-blue': '技术·蓝',
  executive: '睿智·高管',
};

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;
  return new Date(timestamp).toLocaleDateString('zh-CN');
}

export function ResumeManagerPanel({ onClose }: { onClose: () => void }) {
  const { collection, dispatch } = useResume();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('全部');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 获取所有已使用的分类
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    Object.values(collection.resumes).forEach((r) => set.add(r.category || '未分类'));
    return ['全部', ...RESUME_CATEGORIES.filter((c) => set.has(c) || c === '未分类')];
  }, [collection.resumes]);

  // 过滤后的简历列表
  const filteredResumes = useMemo(() => {
    let list: Resume[] = Object.values(collection.resumes).sort((a, b) => b.updatedAt - a.updatedAt);
    if (activeCategory !== '全部') {
      list = list.filter((r) => (r.category || '未分类') === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.basic_info.name.toLowerCase().includes(q) ||
          r.basic_info.title.toLowerCase().includes(q) ||
          (r.category || '').toLowerCase().includes(q),
      );
    }
    return list;
  }, [collection.resumes, activeCategory, searchQuery]);

  const totalResumes = Object.keys(collection.resumes).length;

  const handleSwitch = (id: string) => {
    dispatch({ type: 'SWITCH_RESUME', id });
    navigate(`/editor/${id}`);
    showToast('已切换简历', 'success');
    onClose();
  };

  const handleDuplicate = (id: string) => {
    dispatch({ type: 'DUPLICATE_RESUME', id });
    showToast('简历已复制', 'success');
  };

  const handleDelete = (id: string) => {
    if (totalResumes <= 1) {
      showToast('至少需要保留一份简历', 'warning');
      return;
    }
    dispatch({ type: 'DELETE_RESUME', id });
    setDeleteConfirmId(null);
    showToast('简历已删除', 'info');
    // 如果删的是 activeId，导航到新的 active
    if (id === collection.activeId) {
      const remaining = Object.values(collection.resumes)
        .filter((r) => r.id !== id)
        .sort((a, b) => b.updatedAt - a.updatedAt);
      if (remaining[0]) {
        navigate(`/editor/${remaining[0].id}`);
      }
    }
  };

  const handleRenameStart = (resume: Resume) => {
    setEditingId(resume.id);
    setEditingTitle(resume.title);
  };

  const handleRenameSave = () => {
    if (editingId && editingTitle.trim()) {
      dispatch({ type: 'RENAME_RESUME', id: editingId, title: editingTitle.trim() });
      showToast('重命名成功', 'success');
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleCategoryChange = (id: string, category: string) => {
    dispatch({ type: 'SET_RESUME_CATEGORY', id, category });
    setEditingCategoryId(null);
    showToast('分类已更新', 'success');
  };

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* 面板主体 */}
      <div className="fixed inset-0 z-50 flex items-start justify-center p-4 md:p-8 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* 头部 */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Layers size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">简历管理</h2>
                <p className="text-xs text-gray-500">
                  共 {totalResumes} 份简历 · 当前编辑：{collection.resumes[collection.activeId]?.title ?? '未知'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* 工具栏：搜索 + 新建 */}
          <div className="flex items-center gap-3 px-6 py-3 border-b border-gray-50 shrink-0">
            <div className="relative flex-1 max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索简历标题、姓名、职位..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              />
            </div>
            <div className="flex-1" />
            <button
              onClick={() => setShowCreateDialog(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm shrink-0"
            >
              <Plus size={16} />
              新建简历
            </button>
          </div>

          {/* 分类筛选 */}
          <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-50 overflow-x-auto shrink-0">
            {allCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-sm rounded-full transition-all whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
                {cat !== '全部' && (
                  <span className="ml-1 opacity-60">
                    {Object.values(collection.resumes).filter((r) => (r.category || '未分类') === cat).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* 简历列表 */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {filteredResumes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <AlertCircle size={48} className="mb-4 opacity-50" />
                <p className="text-sm">
                  {searchQuery || activeCategory !== '全部'
                    ? '没有找到匹配的简历'
                    : '还没有简历，点击右上角"新建简历"开始创建'}
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredResumes.map((resume) => {
                  const isActive = resume.id === collection.activeId;
                  const isEditing = editingId === resume.id;
                  const isDeleting = deleteConfirmId === resume.id;
                  const isChangingCategory = editingCategoryId === resume.id;

                  return (
                    <div
                      key={resume.id}
                      className={`group relative bg-white rounded-xl border-2 transition-all ${
                        isActive
                          ? 'border-blue-400 shadow-md ring-1 ring-blue-100'
                          : 'border-gray-100 hover:border-gray-200 hover:shadow-sm'
                      }`}
                    >
                      {/* 卡片头部 */}
                      <div className="p-4 cursor-pointer" onClick={() => !isEditing && handleSwitch(resume.id)}>
                        <div className="flex items-start justify-between mb-2">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleRenameSave();
                                if (e.key === 'Escape') { setEditingId(null); setEditingTitle(''); }
                              }}
                              autoFocus
                              className="flex-1 px-2 py-1 text-sm border border-blue-400 rounded focus:outline-none focus:ring-1 focus:ring-blue-400"
                              onClick={(e) => e.stopPropagation()}
                            />
                          ) : (
                            <h3 className="font-semibold text-gray-800 truncate flex-1">
                              {resume.title}
                            </h3>
                          )}
                          {isActive && (
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full shrink-0 ml-2">
                              编辑中
                            </span>
                          )}
                        </div>

                        {/* 分类标签 */}
                        <div className="mb-3">
                          {isChangingCategory ? (
                            <select
                              value={resume.category || '未分类'}
                              onChange={(e) => handleCategoryChange(resume.id, e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onBlur={() => setEditingCategoryId(null)}
                              autoFocus
                              className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-400 bg-white"
                            >
                              {RESUME_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          ) : (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${getCategoryColor(resume.category || '未分类')}`}
                            >
                              <FolderOpen size={10} className="mr-1" />
                              {resume.category || '未分类'}
                            </span>
                          )}
                        </div>

                        {/* 简历信息 */}
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <FileText size={12} />
                            {TEMPLATE_LABELS[resume.template] ?? resume.template}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {formatRelativeTime(resume.updatedAt)}
                          </span>
                        </div>

                        {/* 姓名预览 */}
                        {resume.basic_info.name && (
                          <p className="text-xs text-gray-400 mt-2 truncate">
                            {resume.basic_info.name}
                            {resume.basic_info.title && ` · ${resume.basic_info.title}`}
                          </p>
                        )}
                      </div>

                      {/* 卡片操作栏 */}
                      <div className="flex items-center gap-1 px-3 py-2 border-t border-gray-50 bg-gray-50/50 rounded-b-xl">
                        {isEditing ? (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleRenameSave(); }}
                            className="flex items-center gap-1 px-2 py-1 text-xs text-green-600 hover:bg-green-50 rounded transition-colors"
                          >
                            <Check size={14} /> 保存
                          </button>
                        ) : isDeleting ? (
                          <>
                            <span className="text-xs text-red-600 px-1">确认删除？</span>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDelete(resume.id); }}
                              className="flex items-center gap-1 px-2 py-1 text-xs text-white bg-red-500 hover:bg-red-600 rounded transition-colors"
                            >
                              <Check size={14} /> 删除
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(null); }}
                              className="px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded transition-colors"
                            >
                              取消
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleRenameStart(resume); }}
                              className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-blue-600 rounded transition-colors"
                              title="重命名"
                            >
                              <Edit2 size={13} /> 重命名
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setEditingCategoryId(resume.id); }}
                              className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-indigo-600 rounded transition-colors"
                              title="设置分类"
                            >
                              <FolderOpen size={13} /> 分类
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDuplicate(resume.id); }}
                              className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 hover:text-green-600 rounded transition-colors"
                              title="复制"
                            >
                              <Copy size={13} /> 复制
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(resume.id); }}
                              disabled={totalResumes <= 1}
                              className="flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:bg-red-50 hover:text-red-600 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed ml-auto"
                              title={totalResumes <= 1 ? '至少保留一份简历' : '删除'}
                            >
                              <Trash2 size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 底部状态栏 */}
          <div className="px-6 py-3 border-t border-gray-100 shrink-0 flex items-center justify-between text-xs text-gray-500">
            <span>
              显示 {filteredResumes.length} / {totalResumes} 份简历
            </span>
            <span>点击简历卡片即可切换编辑</span>
          </div>
        </div>
      </div>

      {/* 创建简历对话框 */}
      {showCreateDialog && (
        <CreateResumeDialog
          onClose={() => setShowCreateDialog(false)}
          onCreated={() => {
            // 只关闭创建对话框，保持管理面板打开
            // 新简历会自动出现在列表中（collection 已更新）
            setShowCreateDialog(false);
          }}
        />
      )}
    </>
  );
}
