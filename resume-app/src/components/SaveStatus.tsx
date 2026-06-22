import { useState, useEffect } from 'react';
import { Check, Loader2, AlertCircle } from 'lucide-react';

type SaveStatus = 'saving' | 'saved' | 'error';

/**
 * 保存状态指示器组件
 * 显示当前数据保存状态：保存中 / 已保存 / 保存失败
 */
export function SaveStatus() {
  const [status, setStatus] = useState<SaveStatus>('saved');

  useEffect(() => {
    // 监听保存状态变化事件
    const handleSaving = () => setStatus('saving');
    const handleSaved = () => setStatus('saved');
    const handleError = () => setStatus('error');

    window.addEventListener('resume-saving', handleSaving);
    window.addEventListener('resume-saved', handleSaved);
    window.addEventListener('resume-save-error', handleError);

    return () => {
      window.removeEventListener('resume-saving', handleSaving);
      window.removeEventListener('resume-saved', handleSaved);
      window.removeEventListener('resume-save-error', handleError);
    };
  }, []);

  return (
    <div className="flex items-center gap-1.5 text-sm px-2 py-1 rounded transition-all duration-300">
      {status === 'saving' && (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
          <span className="text-blue-600">保存中...</span>
        </>
      )}
      {status === 'saved' && (
        <>
          <Check className="w-3.5 h-3.5 text-green-500" />
          <span className="text-green-600">已保存</span>
        </>
      )}
      {status === 'error' && (
        <>
          <AlertCircle className="w-3.5 h-3.5 text-red-500" />
          <span className="text-red-600">保存失败</span>
        </>
      )}
    </div>
  );
}