import { Printer, RotateCcw, FileDown, Eye, ChevronRight, Upload } from 'lucide-react';
import { useState } from 'react';
import { useResume } from '../store/ResumeContext';
import { Link } from 'react-router-dom';
import { ResumeImporter } from './ResumeImporter';
import type { ParsedResume } from '../utils/resumeParser';

export function EditorToolbar() {
  const { dispatch } = useResume();
  const [showImporter, setShowImporter] = useState(false);

  const handlePrint = () => window.print();
  const handleReset = () => {
    if (confirm('确定要清空当前简历内容吗？此操作不可恢复。')) {
      dispatch({ type: 'RESET' });
    }
  };

  const handleImport = (data: ParsedResume) => {
    const mode = confirm(
      '选择导入模式：\n\n点击【确定】= 替换当前内容\n点击【取消】= 合并到现有内容'
    )
      ? 'replace'
      : 'merge';
    dispatch({ type: 'IMPORT_RESUME', data, mode });
  };

  return (
    <>
      <header className="no-print bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2 text-gray-700 hover:text-blue-600">
              <Eye size={20} className="text-blue-600" />
              <span className="font-semibold text-base">自动简历</span>
            </Link>
            <ChevronRight size={14} className="text-gray-400" />
            <span className="text-sm text-gray-600">编辑器</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowImporter(true)}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600 transition-colors"
              title="导入简历"
            >
              <Upload size={14} />
              导入简历
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md bg-gray-700 text-white hover:bg-gray-800 transition-colors"
            >
              <Printer size={14} />
              打印
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow"
            >
              <FileDown size={14} />
              导出 PDF
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-600 transition-colors"
              title="清空当前内容"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>
      </header>

      {showImporter && (
        <ResumeImporter onImport={handleImport} onClose={() => setShowImporter(false)} />
      )}
    </>
  );
}
