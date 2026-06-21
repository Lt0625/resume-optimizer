import { useState, useEffect, useRef } from 'react';
import { Sparkles, X, Copy, CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import { enhanceResumeContent } from '../services/aiService';

interface AIEnhanceModalProps {
  text: string;
  type: 'experience' | 'project' | 'summary' | 'education';
  onApply: (enhancedText: string) => void;
  onClose: () => void;
  industry?: string;
  position?: string;
  level?: 'junior' | 'mid' | 'senior' | 'lead';
}

type ModalState = 'idle' | 'loading' | 'success' | 'error';

const INDUSTRIES = ['互联网', '金融', '制造', '医疗', '教育', '营销', '咨询', '零售', '房地产', '能源'];
const LEVELS: { key: string; value: 'junior' | 'mid' | 'senior' | 'lead'; label: string }[] = [
  { key: 'junior', value: 'junior', label: '初级（应届~2年）' },
  { key: 'mid', value: 'mid', label: '中级（3~5年）' },
  { key: 'senior', value: 'senior', label: '高级（5~8年）' },
  { key: 'senior2', value: 'senior', label: '资深（8~10年）' },
  { key: 'lead', value: 'lead', label: '专家/架构师（10年+）' },
  { key: 'lead2', value: 'lead', label: '管理岗（总监/VP）' },
];
export function AIEnhanceModal({ text, type, onApply, onClose, industry: propIndustry, position: propPosition, level: propLevel }: AIEnhanceModalProps) {
  const [state, setModalState] = useState<ModalState>('idle');
  const [enhancedText, setEnhancedText] = useState('');
  const [alternativeText, setAlternativeText] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState(propIndustry || '');
  const [selectedLevel, setSelectedLevel] = useState<'junior' | 'mid' | 'senior' | 'lead' | ''>(propLevel || '');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeVersion, setActiveVersion] = useState<'main' | 'alt'>('main');

  const typeLabels = {
    experience: '工作经历',
    project: '项目经历',
    summary: '个人简介',
    education: '教育经历',
  };

  // 清理markdown标记
  const cleanMarkdown = (t: string) => t.replace(/\*\*/g, '').trim();

  const handleEnhance = async () => {
    setModalState('loading');
    setError('');

    const response = await enhanceResumeContent({
      text,
      type,
      industry: selectedIndustry || undefined,
      position: propPosition || undefined,
      level: (selectedLevel || undefined) as 'junior' | 'mid' | 'senior' | 'lead' | undefined,
    });

    if (response.success) {
      setEnhancedText(response.enhancedText);
      setAlternativeText(response.alternativeText || '');
      setSuggestions(response.suggestions);
      setKeywords(response.keywords || []);
      setActiveVersion('main');
      setModalState('success');
    } else {
      setError(response.error || '润色失败，请稍后重试');
      setModalState('error');
    }
  };

  const handleCopy = () => {
    const textToCopy = activeVersion === 'main' ? enhancedText : alternativeText;
    navigator.clipboard.writeText(textToCopy);
  };

  const handleApply = () => {
    const textToApply = activeVersion === 'main' ? enhancedText : alternativeText;
    onApply(textToApply);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={(e) => {
        // 防止点击 select 下拉选项时关闭 modal
        // 原生 select 的 dropdown 渲染在 DOM 外部，点击选项时 e.target 可能是 backdrop
        const activeEl = document.activeElement;
        if (activeEl && activeEl.tagName === 'SELECT') return;
        onClose();
      }}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[85vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-purple-500" />
            <h2 className="text-lg font-semibold text-gray-900">AI润色</h2>
            <span className="text-xs bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full">
              {typeLabels[type]}
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* 原文 */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2">原文</div>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 leading-relaxed min-h-[60px]">
              {text || '（空）'}
            </div>
          </div>

          {/* 高级选项（行业/职级选择） */}
          {state === 'idle' && (
            <div>
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
              >
                {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                高级选项（行业/职级）
              </button>
              {showAdvanced && (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-600 font-medium block mb-1">行业</label>
                    <select
                      value={selectedIndustry}
                      onChange={(e) => setSelectedIndustry(e.target.value)}
                      className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">通用</option>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 font-medium block mb-1">职级</label>
                    <select
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value as 'junior' | 'mid' | 'senior' | 'lead' | '')}
                      className="w-full text-sm border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">不限</option>
                      {LEVELS.map((lv) => (
                        <option key={lv.key} value={lv.value}>{lv.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 操作按钮 */}
          {state === 'idle' && (
            <button
              onClick={handleEnhance}
              className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium hover:from-purple-700 hover:to-blue-700 transition-all flex items-center justify-center gap-2 shadow"
            >
              <Sparkles size={18} />
              开始润色
            </button>
          )}

          {/* 加载中 */}
          {state === 'loading' && (
            <div className="text-center py-6">
              <Loader2 size={32} className="animate-spin mx-auto text-purple-500 mb-3" />
              <p className="text-gray-700 font-medium">AI 正在润色中...</p>
              <p className="text-sm text-gray-500 mt-1">
                {selectedIndustry
                  ? `使用${selectedIndustry}行业动词库优化`
                  : '使用 STAR 法则和量化数据优化描述'}
              </p>
            </div>
          )}

          {/* 成功 */}
          {state === 'success' && (
            <>
              {/* 版本切换 */}
              {alternativeText && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveVersion('main')}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                      activeVersion === 'main'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                    }`}
                  >
                    主要版本
                  </button>
                  <button
                    onClick={() => setActiveVersion('alt')}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                      activeVersion === 'alt'
                        ? 'bg-purple-600 text-white border-purple-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-purple-400'
                    }`}
                  >
                    备选版本
                  </button>
                </div>
              )}

              <div>
                <div className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-500" />
                  润色结果
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-gray-800 leading-relaxed min-h-[60px]">
                  {cleanMarkdown(activeVersion === 'main' ? enhancedText : alternativeText)}
                </div>
              </div>

              {/* 关键词标签 */}
              {keywords.length > 0 && (
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">强化关键词</div>
                  <div className="flex flex-wrap gap-1.5">
                    {keywords.map((kw, i) => (
                      <span
                        key={i}
                        className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full"
                      >
                        {cleanMarkdown(kw)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 改进建议 */}
              {suggestions.length > 0 && (
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">改进建议</div>
                  <ul className="space-y-1.5">
                    {suggestions.map((s, i) => (
                      <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-purple-500 mt-0.5 shrink-0">{i + 1}.</span>
                        {cleanMarkdown(s)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={handleApply}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors"
                >
                  应用润色结果
                </button>
                <button
                  onClick={handleCopy}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                >
                  <Copy size={14} />
                  复制
                </button>
                <button
                  onClick={() => setModalState('idle')}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  重新润色
                </button>
              </div>
            </>
          )}

          {/* 错误 */}
          {state === 'error' && (
            <div className="text-center py-4">
              <AlertCircle size={32} className="mx-auto text-red-400 mb-3" />
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={() => setModalState('idle')}
                className="mt-4 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                重试
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * AI 润色触发按钮 - 用于嵌入到各表单组件中
 */
interface AIEnhanceButtonProps {
  text: string;
  type: 'experience' | 'project' | 'summary' | 'education';
  onApply: (enhancedText: string) => void;
  autoEnhance?: boolean;
  industry?: string;
  position?: string;
  level?: 'junior' | 'mid' | 'senior' | 'lead';
}

export function AIEnhanceButton({ text, type, onApply, autoEnhance = false, industry, position, level }: AIEnhanceButtonProps) {
  const [showModal, setShowModal] = useState(false);
  const [hasEnhanced, setHasEnhanced] = useState(false);
  const prevTextRef = useRef('');

  // 当文本变化时，重置润色状态
  useEffect(() => {
    if (text !== prevTextRef.current) {
      setHasEnhanced(false);
      prevTextRef.current = text;
    }
  }, [text]);

  const handleAutoEnhance = () => {
    if (autoEnhance && text.trim() && !hasEnhanced && !showModal) {
      setShowModal(true);
    }
  };

  const handleApply = (enhancedText: string) => {
    onApply(enhancedText);
    setHasEnhanced(true);
    setShowModal(false);
  };

  if (autoEnhance) {
    // 自动模式：始终显示按钮
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          onBlur={handleAutoEnhance}
          className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${
            hasEnhanced
              ? 'text-green-600 bg-green-50'
              : 'text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100'
          }`}
          title={hasEnhanced ? '已AI润色' : 'AI润色'}
        >
          <Sparkles size={12} />
          {hasEnhanced ? '已润色' : 'AI润色'}
        </button>
        {showModal && (
          <AIEnhanceModal
            text={text}
            type={type}
            onApply={handleApply}
            onClose={() => setShowModal(false)}
            industry={industry}
            position={position}
            level={level}
          />
        )}
      </>
    );
  }

  // 手动模式：原有逻辑
  if (!text.trim()) return null;

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="inline-flex items-center gap-1 text-xs text-purple-600 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded transition-colors"
        title="AI润色"
      >
        <Sparkles size={12} />
        AI 润色
      </button>
      {showModal && (
        <AIEnhanceModal
          text={text}
          type={type}
          onApply={onApply}
          onClose={() => setShowModal(false)}
          industry={industry}
          position={position}
          level={level}
        />
      )}
    </>
  );
}
