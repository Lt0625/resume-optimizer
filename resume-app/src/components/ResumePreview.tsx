import { useResume } from '../store/useResume';
import { computeLayout, layoutToCSSVars, getLayoutLabel, computeLevel, totalContentLength } from '../utils/autoLayout';
import { ClassicTemplate, MinimalTemplate, CreativeTemplate, TechBlueTemplate, ExecutiveTemplate } from './Templates';
import { StylePanel } from './StylePanel';
import { useState } from 'react';
import type { Resume } from '../types/resume';

interface ResumePreviewProps {
  /** 外部传入的简历数据（用于首页模板预览，不修改实际数据） */
  externalResume?: Resume;
  /** 仅预览模式：隐藏样式面板和排版信息 */
  previewOnly?: boolean;
}

export function ResumePreview({ externalResume, previewOnly = false }: ResumePreviewProps) {
  const ctx = useResume();
  const resume = externalResume ?? ctx.resume;
  const layoutConfig = computeLayout(resume);
  const styleVars = layoutToCSSVars(layoutConfig);
  const fontStack =
    resume.fontStyle === 'serif'
      ? 'Georgia, "Source Han Serif SC", "Noto Serif CJK SC", serif'
      : '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';

  const [showStylePanel, setShowStylePanel] = useState(false);

  let templateNode: React.ReactNode;
  switch (resume.template) {
    case 'minimal':
      templateNode = <MinimalTemplate resume={resume} color={resume.themeColor} />;
      break;
    case 'creative':
      templateNode = <CreativeTemplate resume={resume} color={resume.themeColor} />;
      break;
    case 'tech-blue':
      templateNode = <TechBlueTemplate resume={resume} color={resume.themeColor} />;
      break;
    case 'executive':
      templateNode = <ExecutiveTemplate resume={resume} color={resume.themeColor} />;
      break;
    case 'classic':
    default:
      templateNode = <ClassicTemplate resume={resume} color={resume.themeColor} />;
  }

  const autoLevel = resume.layout.mode === 'auto' ? computeLevel(resume) : resume.layout.level;
  const contentLen = totalContentLength(resume);
  const exceedsLimit = contentLen > 2500;

  return (
    <>
      <div className="flex flex-col items-center gap-2">
        {!previewOnly && (
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <button
              onClick={() => setShowStylePanel(!showStylePanel)}
              className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border transition-colors ${
                showStylePanel
                  ? 'bg-blue-50 border-blue-400 text-blue-700'
                  : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full border border-gray-300"
                style={{ background: resume.themeColor }}
              />
              样式
            </button>
            <span>
              排版：<span className="font-medium text-gray-700">{getLayoutLabel(autoLevel)}</span>
            </span>
            <span>·</span>
            <span>
              字号 <span className="font-medium text-gray-700">{layoutConfig.fontSize}</span>
            </span>
            <span>·</span>
            <span>
              行距 <span className="font-medium text-gray-700">{layoutConfig.lineHeight}</span>
            </span>
          </div>
        )}

        {exceedsLimit && !previewOnly && (
          <div className="w-full max-w-[600px] bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
            <div className="flex items-start gap-2">
              <span className="font-bold">⚠️</span>
              <div>
                <p className="font-medium">内容超量提示</p>
                <p className="mt-1">当前内容共 {contentLen} 字，已超过建议上限（2500字）。系统已自动切换至「超量」排版模式。</p>
                <p className="mt-1">建议精简内容：</p>
                <ul className="mt-1 list-disc list-inside text-[11px] space-y-0.5">
                  <li>删除重复或不重要的描述</li>
                  <li>将长描述拆分为更精炼的要点</li>
                  <li>去除冗余的修饰词</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* A4 容器 */}
        <div
          className="a4-paper print-area"
          style={{
            ...styleVars,
            fontFamily: fontStack,
            ['--page-padding' as string]: layoutConfig.padding,
          }}
        >
          {templateNode}
        </div>
      </div>

      {/* Side Style Panel — 仅在非预览模式显示 */}
      {!previewOnly && showStylePanel && (
        <div className="no-print fixed top-16 right-4 w-72 bg-white rounded-lg border border-gray-200 shadow-xl p-4 z-40 max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800">样式设置</h3>
            <button
              onClick={() => setShowStylePanel(false)}
              className="text-gray-500 hover:text-gray-800 text-sm px-2 py-1 rounded hover:bg-gray-100"
            >
              ×
            </button>
          </div>
          <StylePanel />
        </div>
      )}

      {!previewOnly && showStylePanel && (
        <div
          className="no-print fixed inset-0 bg-black/20 z-30"
          onClick={() => setShowStylePanel(false)}
          style={{ pointerEvents: 'none' }}
        />
      )}
    </>
  );
}
