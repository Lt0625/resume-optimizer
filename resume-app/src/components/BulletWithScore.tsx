import { scoreContent } from '../utils/contentScore';

interface BulletWithScoreProps {
  value: string;
  onChange: (v: string) => void;
  onRemove?: () => void;
  placeholder?: string;
  rows?: number;
  showScore?: boolean;
}

export function BulletWithScore({
  value,
  onChange,
  onRemove,
  placeholder = '描述一条工作成果，例如：主导 XX 模块重构...',
  rows = 2,
  showScore = true,
}: BulletWithScoreProps) {
  const { score, issues } = showScore ? scoreContent(value) : { score: 100, issues: [] };

  const scoreColor = score >= 80 ? 'bg-green-500' : score >= 50 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div className="space-y-1">
      <div className="flex gap-2">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder}
          className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
        />
        {onRemove && (
          <button
            onClick={onRemove}
            className="px-2 text-red-500 hover:bg-red-50 rounded-md text-lg shrink-0"
            title="删除"
          >
            ×
          </button>
        )}
      </div>
      {showScore && value.trim().length > 0 && (
        <div className="pl-2">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${scoreColor}`}
                style={{ width: `${score}%` }}
              />
            </div>
            <span className="text-xs text-gray-500 w-8 text-right tabular-nums">{score}</span>
          </div>
          {issues.length > 0 && (
            <ul className="mt-1 text-xs text-amber-700 space-y-0.5 pl-3 list-disc">
              {issues.map((issue, i) => (
                <li key={i}>{issue}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
