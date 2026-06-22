import { useState } from 'react';
import { X, AlertCircle, CheckCircle, TrendingUp } from 'lucide-react';
import { useResume } from '../store/useResume';
import { calculateHealthScore } from '../utils/healthScore';

interface HealthReportProps {
  onClose: () => void;
}

export function HealthReport({ onClose }: HealthReportProps) {
  const { resume } = useResume();
  // 直接计算分数，不需要 useEffect
  const score = calculateHealthScore(resume);

  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-green-500';
    if (value >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (value: number) => {
    if (value >= 80) return 'bg-green-100 dark:bg-green-900/30';
    if (value >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">简历健康度报告</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {/* 总分 */}
          <div className="text-center mb-6">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full ${getScoreBg(score.total)}`}>
              <span className={`text-3xl font-bold ${getScoreColor(score.total)}`}>{score.total}</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              {score.total >= 80 ? '简历质量优秀' : score.total >= 60 ? '简历质量良好，有改进空间' : '简历需要优化'}
            </p>
          </div>

          {/* 各维度得分 */}
          <div className="space-y-3 mb-6">
            <ScoreBar label="完整度" score={score.completeness} weight="30%" />
            <ScoreBar label="内容质量" score={score.contentQuality} weight="40%" />
            <ScoreBar label="排版规范" score={score.layout} weight="20%" />
            <ScoreBar label="关键词覆盖" score={score.keywords} weight="10%" />
          </div>

          {/* 改进建议 */}
          {score.suggestions.length > 0 && (
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={16} className="text-blue-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">优先改进建议</span>
              </div>
              <ul className="space-y-2">
                {score.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <AlertCircle size={14} className="text-orange-500 mt-0.5 shrink-0" />
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 无建议 */}
          {score.suggestions.length === 0 && (
            <div className="bg-green-50 dark:bg-green-900/30 rounded-lg p-4 text-center">
              <CheckCircle size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm text-green-700 dark:text-green-400">简历各项指标良好，继续保持！</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ label, score, weight }: { label: string; score: number; weight: string }) {
  const getBarColor = (value: number) => {
    if (value >= 80) return 'bg-green-500';
    if (value >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="flex items-center gap-3">
      <div className="w-24 text-sm text-gray-600 dark:text-gray-400">{label}</div>
      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${getBarColor(score)} transition-all duration-300`}
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="w-16 text-right">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{score}</span>
        <span className="text-xs text-gray-400 ml-1">({weight})</span>
      </div>
    </div>
  );
}