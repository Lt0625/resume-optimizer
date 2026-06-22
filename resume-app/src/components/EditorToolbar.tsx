import { Printer, RotateCcw, FileDown, Eye, ChevronRight, Upload, Layers, FileJson, Undo2, Redo2, Activity } from 'lucide-react';
import { useState, useRef } from 'react';
import { useResume } from '../store/useResume';
import { Link } from 'react-router-dom';
import { ResumeImporter } from './ResumeImporter';
import { ResumeSwitcher } from './ResumeSwitcher';
import { ResumeManagerPanel } from './ResumeManagerPanel';
import { HealthReport } from './HealthReport';
import { SaveStatus } from './SaveStatus';
import { useToast } from './Toast';
import { exportToJson, importFromJson } from '../utils/storage';
import type { ParsedResume } from '../utils/resumeParser';

export function EditorToolbar() {
  const { collection, dispatch, undoCount, redoCount } = useResume();
  const { showToast } = useToast();
  const [showImporter, setShowImporter] = useState(false);
  const [showManager, setShowManager] = useState(false);
  const [showHealthReport, setShowHealthReport] = useState(false);
  const [pendingImport, setPendingImport] = useState<ParsedResume | null>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const handlePrint = () => { window.print(); showToast('已打开打印预览，选择"另存为PDF"即可导出', 'info'); };
  const handleExport = () => { window.print(); showToast('PDF 导出准备就绪，请在打印对话框中选择保存', 'success'); };
  const handleReset = () => {
    if (confirm('确定要清空当前简历内容吗？此操作不可恢复。')) {
      dispatch({ type: 'RESET' });
      showToast('简历内容已清空', 'info');
    }
  };

  const handleUndo = () => {
    if (undoCount > 0) {
      dispatch({ type: 'UNDO' });
      showToast('已撤销操作', 'info');
    }
  };
  
  const handleRedo = () => {
    if (redoCount > 0) {
      dispatch({ type: 'REDO' });
      showToast('已重做操作', 'info');
    }
  };

  const handleExportJson = () => {
    const success = exportToJson(collection);
    if (success) {
      showToast('简历数据已导出为 JSON 文件', 'success');
    } else {
      showToast('导出失败，请稍后重试', 'error');
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const result = await importFromJson(file);
    if (result.success && result.data) {
      dispatch({ type: 'IMPORT_COLLECTION', collection: result.data });
      showToast(`已导入 ${Object.keys(result.data.resumes).length} 份简历`, 'success');
    } else {
      showToast(result.error || '导入失败', 'error');
    }
    e.target.value = '';
  };

  const handleImport = (data: ParsedResume) => {
    setPendingImport(data);
  };

  const handleConfirmImport = (mode: 'replace' | 'merge') => {
    if (!pendingImport) return;
    dispatch({ type: 'IMPORT_RESUME', data: pendingImport, mode });
    showToast(mode === 'replace' ? '简历已替换导入' : '简历已合并导入', 'success');
    setPendingImport(null);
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
            <ResumeSwitcher />
          </div>

          <div className="flex items-center gap-2">
            <SaveStatus />
            
            <button
              onClick={handleUndo}
              disabled={undoCount === 0}
              className="flex items-center gap-1 text-sm px-2 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title={`撤销 (${undoCount} 步可用) Ctrl+Z`}
            >
              <Undo2 size={14} />
              {undoCount > 0 && <span className="text-xs text-gray-400">{undoCount}</span>}
            </button>
            <button
              onClick={handleRedo}
              disabled={redoCount === 0}
              className="flex items-center gap-1 text-sm px-2 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title={`重做 (${redoCount} 步可用) Ctrl+Y`}
            >
              <Redo2 size={14} />
              {redoCount > 0 && <span className="text-xs text-gray-400">{redoCount}</span>}
            </button>
            
            <button
              onClick={() => setShowManager(true)}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-colors font-medium"
              title="管理所有简历"
            >
              <Layers size={14} />
              简历管理
            </button>
            <button
              onClick={() => setShowImporter(true)}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:border-blue-400 hover:text-blue-600 transition-colors"
              title="导入简历"
            >
              <Upload size={14} />
              导入简历
            </button>
            <button
              onClick={handleExportJson}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:border-green-400 hover:text-green-600 transition-colors"
              title="导出 JSON 备份"
            >
              <FileJson size={14} />
              导出 JSON
            </button>
            <button
              onClick={() => jsonInputRef.current?.click()}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:border-purple-400 hover:text-purple-600 transition-colors"
              title="导入 JSON 备份"
            >
              <FileJson size={14} />
              导入 JSON
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md bg-gray-700 text-white hover:bg-gray-800 transition-colors"
            >
              <Printer size={14} />
              打印
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow"
            >
              <FileDown size={14} />
              导出 PDF
            </button>
            <button
              onClick={() => setShowHealthReport(true)}
              className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-700 hover:border-green-400 hover:text-green-600 transition-colors"
              title="查看简历健康度报告"
            >
              <Activity size={14} />
              健康度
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
      {showManager && (
        <ResumeManagerPanel onClose={() => setShowManager(false)} />
      )}
      {showHealthReport && (
        <HealthReport onClose={() => setShowHealthReport(false)} />
      )}

      {pendingImport && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50"
          onClick={() => setPendingImport(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5">
              <h3 className="text-lg font-bold text-gray-800 mb-2">选择导入模式</h3>
              <p className="text-sm text-gray-500 mb-5">
                简历解析完成，请选择如何处理导入的内容：
              </p>

              <button
                onClick={() => handleConfirmImport('replace')}
                className="w-full flex items-start gap-3 px-4 py-3 mb-3 rounded-lg border-2 border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0 group-hover:bg-blue-200 transition-colors">
                  <FileDown size={18} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-800">替换当前内容</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    清空当前简历内容，用导入的数据完全替换
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleConfirmImport('merge')}
                className="w-full flex items-start gap-3 px-4 py-3 mb-3 rounded-lg border-2 border-gray-200 hover:border-green-400 hover:bg-green-50 transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center shrink-0 group-hover:bg-green-200 transition-colors">
                  <Layers size={18} className="text-green-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-800">合并到现有内容</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    保留当前内容，将导入的数据追加到现有简历中
                  </div>
                </div>
              </button>

              <button
                onClick={() => setPendingImport(null)}
                className="w-full px-4 py-2.5 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消导入
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}