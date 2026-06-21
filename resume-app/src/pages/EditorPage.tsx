import { useState } from 'react';
import { FormSection } from '../components/FormSection';
import { BasicInfoForm } from '../components/BasicInfoForm';
import { EducationForm } from '../components/EducationForm';
import { ExperienceForm } from '../components/ExperienceForm';
import { ProjectsForm } from '../components/ProjectsForm';
import { SkillsForm } from '../components/SkillsForm';
import { ModuleOrderDnd } from '../components/ModuleOrderDnd';
import { useResume } from '../store/ResumeContext';
import { ResumePreview } from '../components/ResumePreview';
import { EditorToolbar } from '../components/EditorToolbar';

type MobileTab = 'form' | 'preview';

export default function EditorPage() {
  const { dispatch } = useResume();
  const [mobileTab, setMobileTab] = useState<MobileTab>('form');

  return (
    <div className="min-h-screen bg-slate-100">
      <EditorToolbar />

      {/* 移动端 Tab 切换 */}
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
        {/* 左侧：表单区 */}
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
            💾 内容自动保存到浏览器本地，关闭页面不会丢失
          </div>
        </div>

        {/* 右侧：预览区 */}
        <div className={`w-full lg:w-3/5 lg:sticky lg:top-16 lg:self-start ${mobileTab === 'form' ? 'hidden lg:block' : ''}`}>
          <div className="overflow-auto rounded-lg shadow-sm bg-white p-4 lg:p-6">
            <div className="min-w-[210mm] flex justify-center py-2">
              <ResumePreview />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
