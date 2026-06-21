import { useResume } from '../store/ResumeContext';
import { LAYOUT_PRESETS, computeLevel, totalContentLength } from '../utils/autoLayout';
import type { FontStyle, TemplateId } from '../types/resume';

const THEME_COLORS = [
  { value: '#1e40af', label: '深蓝' },
  { value: '#047857', label: '墨绿' },
  { value: '#7c2d12', label: '深棕' },
  { value: '#6b21a8', label: '紫色' },
  { value: '#be123c', label: '玫红' },
  { value: '#374151', label: '深灰' },
];

const TEMPLATE_OPTIONS: { value: TemplateId; label: string }[] = [
  { value: 'classic', label: '经典' },
  { value: 'minimal', label: '简约' },
  { value: 'creative', label: '创意' },
];

export function StylePanel() {
  const { resume, dispatch } = useResume();
  const autoLevel = computeLevel(resume);
  const contentLen = totalContentLength(resume);

  return (
    <div className="space-y-4">
      {/* 模板 */}
      <div>
        <label className="text-xs text-gray-600 font-medium block mb-2">模板样式</label>
        <div className="grid grid-cols-3 gap-2">
          {TEMPLATE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => dispatch({ type: 'SET_TEMPLATE', template: opt.value })}
              className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                resume.template === opt.value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 主题色 */}
      <div>
        <label className="text-xs text-gray-600 font-medium block mb-2">主题色</label>
        <div className="flex flex-wrap gap-2">
          {THEME_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => dispatch({ type: 'SET_THEME_COLOR', color: c.value })}
              title={c.label}
              className={`w-8 h-8 rounded-full border-2 transition-all ${
                resume.themeColor === c.value ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
              }`}
              style={{ background: c.value, borderColor: c.value }}
            />
          ))}
        </div>
      </div>

      {/* 字体 */}
      <div>
        <label className="text-xs text-gray-600 font-medium block mb-2">字体</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => dispatch({ type: 'SET_FONT_STYLE', style: 'sans' as FontStyle })}
            className={`px-3 py-2 text-sm rounded-md border ${
              resume.fontStyle === 'sans'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
            }`}
          >
            无衬线
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_FONT_STYLE', style: 'serif' as FontStyle })}
            className={`px-3 py-2 text-sm rounded-md border font-serif ${
              resume.fontStyle === 'serif'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
            }`}
          >
            衬线
          </button>
        </div>
      </div>

      {/* 头像显示开关 */}
      <div className="flex items-center justify-between">
        <label className="text-xs text-gray-600 font-medium">简历中显示头像</label>
        <button
          onClick={() => dispatch({ type: 'TOGGLE_AVATAR' })}
          className={`relative w-10 h-5 rounded-full transition-colors ${
            resume.showAvatar ? 'bg-blue-600' : 'bg-gray-300'
          }`}
        >
          <span
            className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
              resume.showAvatar ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* 头像形状 */}
      <div>
        <label className="text-xs text-gray-600 font-medium block mb-2">头像形状</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => dispatch({ type: 'SET_AVATAR_SHAPE', shape: 'square' })}
            className={`px-3 py-2 text-sm rounded-md border flex items-center justify-center gap-2 ${
              resume.avatarShape === 'square'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
            }`}
          >
            <span className="w-4 h-4 border border-current rounded-sm" />
            方形
          </button>
          <button
            onClick={() => dispatch({ type: 'SET_AVATAR_SHAPE', shape: 'circle' })}
            className={`px-3 py-2 text-sm rounded-md border flex items-center justify-center gap-2 ${
              resume.avatarShape === 'circle'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
            }`}
          >
            <span className="w-4 h-4 border border-current rounded-full" />
            圆形
          </button>
        </div>
      </div>

      {/* 自动排版挡位 */}
      <div>
        <label className="text-xs text-gray-600 font-medium block mb-2">
          自动排版 · 内容 {contentLen} 字
        </label>
        <div className="grid grid-cols-4 gap-1">
          {LAYOUT_PRESETS.map((preset) => (
            <button
              key={preset.level}
              onClick={() => {
                dispatch({ type: 'SET_LAYOUT_MODE', mode: 'auto' });
                dispatch({ type: 'SET_LAYOUT_LEVEL', level: preset.level });
              }}
              className={`px-2 py-2 text-xs rounded-md border transition-colors flex flex-col items-center ${
                resume.layout.mode === 'auto' && resume.layout.level === preset.level
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
              } ${autoLevel === preset.level && resume.layout.mode === 'auto' ? 'ring-2 ring-blue-300' : ''}`}
            >
              <span>{preset.label}</span>
              <span className="text-[10px] opacity-70 mt-0.5">{preset.config.fontSize}</span>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-gray-500 mt-2">
          系统根据内容长度自动选择挡位，也可手动切换
        </p>
      </div>

      {/* 手动模式 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs text-gray-600 font-medium">手动模式</label>
          <button
            onClick={() =>
              dispatch({
                type: 'SET_LAYOUT_MODE',
                mode: resume.layout.mode === 'manual' ? 'auto' : 'manual',
              })
            }
            className={`text-xs px-2 py-1 rounded border transition-colors ${
              resume.layout.mode === 'manual'
                ? 'bg-orange-600 text-white border-orange-600'
                : 'bg-white text-gray-600 border-gray-300'
            }`}
          >
            {resume.layout.mode === 'manual' ? '已启用' : '启用'}
          </button>
        </div>
        {resume.layout.mode === 'manual' && (
          <div className="space-y-2 p-2 bg-orange-50 rounded-md border border-orange-100">
            <label className="flex items-center justify-between text-xs text-gray-700 gap-2">
              <span>字号</span>
              <select
                className="border border-gray-300 rounded px-2 py-1 text-xs"
                value={resume.layout.manual.fontSize}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_LAYOUT_MANUAL',
                    config: { ...resume.layout.manual, fontSize: e.target.value },
                  })
                }
              >
                <option value="9pt">9pt</option>
                <option value="9.5pt">9.5pt</option>
                <option value="10pt">10pt</option>
                <option value="10.5pt">10.5pt</option>
                <option value="11pt">11pt</option>
                <option value="12pt">12pt</option>
              </select>
            </label>
            <label className="flex items-center justify-between text-xs text-gray-700 gap-2">
              <span>行距</span>
              <input
                type="range"
                min="1.2"
                max="1.8"
                step="0.05"
                value={resume.layout.manual.lineHeight}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_LAYOUT_MANUAL',
                    config: { ...resume.layout.manual, lineHeight: Number(e.target.value) },
                  })
                }
                className="flex-1"
              />
              <span className="tabular-nums w-10 text-right">{resume.layout.manual.lineHeight.toFixed(2)}</span>
            </label>
            <label className="flex items-center justify-between text-xs text-gray-700 gap-2">
              <span>模块间距</span>
              <select
                className="border border-gray-300 rounded px-2 py-1 text-xs"
                value={resume.layout.manual.sectionGap}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_LAYOUT_MANUAL',
                    config: { ...resume.layout.manual, sectionGap: e.target.value },
                  })
                }
              >
                <option value="0.3em">0.3em</option>
                <option value="0.5em">0.5em</option>
                <option value="0.7em">0.7em</option>
                <option value="0.9em">0.9em</option>
                <option value="1.2em">1.2em</option>
                <option value="1.5em">1.5em</option>
              </select>
            </label>
            <label className="flex items-center justify-between text-xs text-gray-700 gap-2">
              <span>页面内边距</span>
              <select
                className="border border-gray-300 rounded px-2 py-1 text-xs"
                value={resume.layout.manual.padding}
                onChange={(e) =>
                  dispatch({
                    type: 'SET_LAYOUT_MANUAL',
                    config: { ...resume.layout.manual, padding: e.target.value },
                  })
                }
              >
                <option value="8mm">8mm</option>
                <option value="10mm">10mm</option>
                <option value="12mm">12mm</option>
                <option value="15mm">15mm</option>
                <option value="18mm">18mm</option>
                <option value="20mm">20mm</option>
              </select>
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
