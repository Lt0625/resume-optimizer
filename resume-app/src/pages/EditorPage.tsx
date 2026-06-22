import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FormSection } from '../components/FormSection';
import { BasicInfoForm } from '../components/BasicInfoForm';
import { EducationForm } from '../components/EducationForm';
import { ExperienceForm } from '../components/ExperienceForm';
import { ProjectsForm } from '../components/ProjectsForm';
import { SkillsForm } from '../components/SkillsForm';
import { ModuleOrderDnd } from '../components/ModuleOrderDnd';
import { useResume } from '../store/useResume';
import { ResumePreview } from '../components/ResumePreview';
import { EditorToolbar } from '../components/EditorToolbar';
import { OnboardingModal } from '../components/OnboardingModal';
import { useToast } from '../components/Toast';
import { ZoomIn, ZoomOut } from 'lucide-react';

type MobileTab = 'form' | 'preview';

export default function EditorPage() {
  const { collection, dispatch, undoCount, redoCount } = useResume();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { resumeId } = useParams<{ resumeId: string }>();

  const [mobileTab, setMobileTab] = useState<MobileTab>('form');
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem('onboarding-done') !== '1'
  );
  const [zoom, setZoom] = useState(100);

  // URL 参数变化时同步 active 简历
  useEffect(() => {
    if (!resumeId) return;
    if (resumeId !== collection.activeId) {
      if (collection.resumes[resumeId]) {
        // 简历存在，切换
        dispatch({ type: 'SWITCH_RESUME', id: resumeId });
      } else {
        // 无效 ID，重定向到 active 简历
        navigate(`/editor/${collection.activeId}`, { replace: true });
        showToast('简历不存在，已切换到默认简历', 'info');
      }
    }
    // 只在 resumeId 变化时触发，避免循环
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key === 's') { e.preventDefault(); showToast('内容已自动保存', 'success'); }
      if (ctrl && e.key === 'p') { e.preventDefault(); showToast('已打开打印预览', 'info'); window.print(); }
      if (ctrl && e.key === 'e') { e.preventDefault(); showToast('PDF 导出准备就绪，请在打印对话框中选择保存', 'success'); window.print(); }
      // 撤销快捷键 Ctrl+Z
      if (ctrl && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (undoCount > 0) {
          dispatch({ type: 'UNDO' });
        }
      }
      // 重做快捷键 Ctrl+Y 或 Ctrl+Shift+Z
      if (ctrl && e.key === 'y' || (ctrl && e.shiftKey && e.key === 'z')) {
        e.preventDefault();
        if (redoCount > 0) {
          dispatch({ type: 'REDO' });
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showToast, dispatch, undoCount, redoCount]);

  return (
    <div className="min-h-screen bg-slate-100">
      <EditorToolbar />

      {/* Mobile tab switcher */}
      <div className="lg:hidden flex border-b border-gray-200 bg-white sticky top-12 z-10">
        <button
          onClick={() => setMobileTab('form')}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            mobileTab === 'form'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          填写信息
        </button>
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex-1 py-3 text-sm font-medium transition-colors ${
            mobileTab === 'preview'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          预览简历
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 p-4 max-w-[1600px] mx-auto">
        {/* Left: form area */}
        <div className={`w-full lg:w-2/5 space-y-3 no-print flex-shrink-0 ${mobileTab === 'preview' ? 'hidden lg:block' : ''}`}>
          <FormSection title="基本信息" subtitle="姓名、联系方式、个人简介">
            <BasicInfoForm />
          </FormSection>

          <FormSection
            title="工作 / 实习经历"
            subtitle="项目描述可实时查看质量评分"
            onAdd={() => dispatch({ type: 'ADD_EXPERIENCE' })}
          >
            <ExperienceForm />
          </FormSection>

          <FormSection
            title="项目经历"
            onAdd={() => dispatch({ type: 'ADD_PROJECT' })}
          >
            <ProjectsForm />
          </FormSection>

          <FormSection
            title="教育经历"
            onAdd={() => dispatch({ type: 'ADD_EDUCATION' })}
          >
            <EducationForm />
          </FormSection>

          <FormSection
            title="专业技能"
            onAdd={() => dispatch({ type: 'ADD_SKILL' })}
          >
            <SkillsForm />
          </FormSection>

          <FormSection title="模块顺序" subtitle="拖动调整简历中各模块的顺序">
            <ModuleOrderDnd />
          </FormSection>

          <div className="text-center text-xs text-gray-500 py-4">
            💾 内容自动保存到浏览器本地 · Ctrl+S 可手动触发
          </div>
        </div>

        {/* Right: preview area */}
        <div className={`w-full lg:w-3/5 lg:sticky lg:top-16 lg:self-start ${mobileTab === 'form' ? 'hidden lg:block' : ''}`}>
          {/* Zoom controls */}
          <div className="hidden lg:flex items-center justify-end gap-2 mb-2 bg-white rounded-lg px-3 py-2 shadow-sm">
            <button
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
              className="p-1 rounded hover:bg-gray-100 text-gray-500"
              disabled={zoom <= 50}
            >
              <ZoomOut size={16} />
            </button>
            <input
              type="range"
              min={50}
              max={200}
              step={10}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-24 h-1 accent-blue-600"
            />
            <button
              onClick={() => setZoom((z) => Math.min(200, z + 10))}
              className="p-1 rounded hover:bg-gray-100 text-gray-500"
              disabled={zoom >= 200}
            >
              <ZoomIn size={16} />
            </button>
            <span className="text-xs text-gray-400 w-10 text-right tabular-nums">{zoom}%</span>
          </div>

          <div className="overflow-auto rounded-lg shadow-sm bg-white p-4 lg:p-6">
            <div
              className="min-w-[210mm] flex justify-center py-2 origin-top transition-transform"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <ResumePreview />
            </div>
          </div>
        </div>
      </div>

      {showOnboarding && (
        <OnboardingModal onDismiss={() => setShowOnboarding(false)} />
      )}
    </div>
  );
}
