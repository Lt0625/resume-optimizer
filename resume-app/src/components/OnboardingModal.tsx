import { useState } from 'react';
import { Sparkles, ChevronRight, ChevronLeft, CheckCircle, FileText, PenTool, Download } from 'lucide-react';

interface Props {
  onDismiss: () => void;
}

const STEPS = [
  {
    icon: FileText,
    title: '填写信息',
    desc: '在左侧表单区逐项填写基本信息、工作经历、项目经历、教育背景和技能清单。每条工作/项目描述下方会显示质量评分和优化建议。',
  },
  {
    icon: Sparkles,
    title: 'AI 润色优化',
    desc: '每条经历旁边的「AI润色」按钮可以帮你智能优化描述文案——使用强动词、补充量化数据、遵循 STAR 法则，让你的简历更专业。',
  },
  {
    icon: PenTool,
    title: '模板与样式',
    desc: '在右侧预览区上方可以切换模板风格（经典 / 简约 / 创意 / 技术·蓝 / 睿智·高管 5 套模板）、调整主题色和字体。系统会根据内容长度自动调整排版密度。',
  },
  {
    icon: Download,
    title: '导出 PDF',
    desc: '编辑完成后点击顶部「导出 PDF」按钮即可一键生成 A4 格式简历。内容会自动保存在浏览器中，关闭页面不会丢失。',
  },
];

export function OnboardingModal({ onDismiss }: Props) {
  const [step, setStep] = useState(0);

  const isLast = step === STEPS.length - 1;
  const StepIcon = STEPS[step].icon;

  const onNext = () => {
    if (isLast) {
      localStorage.setItem('onboarding-done', '1');
      onDismiss();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Progress */}
        <div className="flex gap-1 px-6 pt-5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="p-6 pt-5 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-blue-50 flex items-center justify-center">
            <StepIcon size={28} className="text-blue-600" />
          </div>
          <div className="text-xs font-medium text-blue-600 mb-2">
            {step + 1} / {STEPS.length}
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {STEPS[step].title}
          </h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            {STEPS[step].desc}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50">
          <button
            onClick={onDismiss}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            跳过引导
          </button>
          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="flex items-center gap-1 text-sm px-3 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-white transition-colors"
              >
                <ChevronLeft size={16} />
                上一步
              </button>
            )}
            <button
              onClick={onNext}
              className="flex items-center gap-1 text-sm px-4 py-2 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
            >
              {isLast ? (
                <>
                  <CheckCircle size={16} />
                  开始使用
                </>
              ) : (
                <>
                  下一步
                  <ChevronRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}