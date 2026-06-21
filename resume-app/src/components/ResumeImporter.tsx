import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { parseResumeFile } from '../utils/resumeParser';
import { extractResumeInfo } from '../utils/resumeExtractor';
import type { ParsedResume } from '../utils/resumeParser';
import { enhanceBulletPoints, enhanceResumeContent } from '../services/aiService';

interface ResumeImporterProps {
  onImport: (data: ParsedResume) => void;
  onClose: () => void;
}

type ImportStep = 'upload' | 'parsing' | 'done' | 'error';

export function ResumeImporter({ onImport, onClose }: ResumeImporterProps) {
  const [step, setStep] = useState<ImportStep>('upload');
  const [error, setError] = useState('');
  const [parsedData, setParsedData] = useState<ParsedResume | null>(null);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceProgress, setEnhanceProgress] = useState('');

  const SUPPORTED_TYPES = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ];
  const MAX_SIZE = 5 * 1024 * 1024;

  const handleFile = useCallback(
    async (file: File) => {
      setError('');
      setFileName(file.name);

      // 格式验证
      if (!SUPPORTED_TYPES.includes(file.type) && !file.name.match(/\.(pdf|docx|txt)$/i)) {
        setError('不支持的文件格式，请上传 PDF、Word(.docx) 或 TXT 文件');
        setStep('error');
        return;
      }

      // 大小验证
      if (file.size > MAX_SIZE) {
        setError(`文件过大（${(file.size / 1024 / 1024).toFixed(1)}MB），请上传 5MB 以内的文件`);
        setStep('error');
        return;
      }

      if (file.size === 0) {
        setError('文件为空，请检查文件是否损坏');
        setStep('error');
        return;
      }

      setStep('parsing');

      try {
        const { text } = await parseResumeFile(file);
        const data = extractResumeInfo(text);
        setParsedData(data);
        setStep('done');
      } catch (err) {
        const msg = err instanceof Error ? err.message : '解析失败，请检查文件是否损坏';
        setError(msg);
        setStep('error');
      }
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleConfirm = async () => {
    if (!parsedData) return;

    // AI 润色导入的内容
    setIsEnhancing(true);
    setEnhanceProgress('正在AI润色工作经历...');

    try {
      // 润色工作经历 bullet
      const enhancedExperience = [...parsedData.experience];
      for (let i = 0; i < enhancedExperience.length; i++) {
        const exp = enhancedExperience[i];
        if (exp.bullets.length > 0) {
          const results = await enhanceBulletPoints(exp.bullets.filter(b => b.trim()));
          const emptyCount = exp.bullets.length - results.length;
          enhancedExperience[i] = {
            ...exp,
            bullets: [...results.map(r => r.text), ...Array(emptyCount).fill('')],
          };
        }
        setEnhanceProgress(`正在AI润色工作经历 (${i + 1}/${enhancedExperience.length})...`);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // 润色项目描述
      setEnhanceProgress('正在AI润色项目经历...');
      const enhancedProjects = [...parsedData.projects];
      for (let i = 0; i < enhancedProjects.length; i++) {
        const prj = enhancedProjects[i];
        if (prj.description.trim()) {
          const response = await enhanceResumeContent({ text: prj.description, type: 'project' });
          if (response.success) {
            enhancedProjects[i] = { ...prj, description: response.enhancedText };
          }
        }
        setEnhanceProgress(`正在AI润色项目经历 (${i + 1}/${enhancedProjects.length})...`);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      // 润色个人简介
      setEnhanceProgress('正在AI润色个人简介...');
      let enhancedSummary = parsedData.basic_info.summary;
      if (enhancedSummary.trim()) {
        const response = await enhanceResumeContent({ text: enhancedSummary, type: 'summary' });
        if (response.success) {
          enhancedSummary = response.enhancedText;
        }
      }

      const finalData = {
        ...parsedData,
        experience: enhancedExperience,
        projects: enhancedProjects,
        basic_info: { ...parsedData.basic_info, summary: enhancedSummary },
      };

      onImport(finalData);
      onClose();
    } catch (err) {
      console.error('[ResumeImporter] AI润色失败，使用原始数据导入:', err);
      // 润色失败时使用原始数据
      onImport(parsedData);
      onClose();
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 max-h-[80vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">导入简历</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {/* Step 1: Upload */}
          {step === 'upload' && (
            <div>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                }`}
              >
                <Upload size={40} className="mx-auto text-gray-400 mb-3" />
                <p className="text-gray-700 font-medium mb-1">
                  {isDragging ? '松开鼠标上传文件' : '拖拽文件到此处，或点击选择文件'}
                </p>
                <p className="text-sm text-gray-500">支持 PDF、Word(.docx)、TXT 格式，最大 5MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleInputChange}
                className="hidden"
              />
              <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
                <AlertCircle size={14} />
                <span>导入的简历内容将填充到编辑器表单中，您可以继续修改完善</span>
              </div>
            </div>
          )}

          {/* Step 2: Parsing */}
          {step === 'parsing' && (
            <div className="text-center py-10">
              <div className="animate-spin w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-4" />
              <p className="text-gray-700 font-medium">正在解析 {fileName}...</p>
              <p className="text-sm text-gray-500 mt-1">正在提取简历内容，请稍候</p>
            </div>
          )}

          {/* Step 3: Done - Preview */}
          {step === 'done' && parsedData && (
            <div>
              <div className="flex items-center gap-2 mb-4 text-green-600">
                <FileText size={20} />
                <span className="font-medium">解析成功：{fileName}</span>
              </div>

              {/* 解析结果预览 */}
              <div className="space-y-3 text-sm">
                {/* 基本信息 */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="font-medium text-gray-700 mb-2">基本信息</div>
                  <div className="grid grid-cols-2 gap-2 text-gray-600">
                    <div>姓名：{parsedData.basic_info.name || '—'}</div>
                    <div>职位：{parsedData.basic_info.title || '—'}</div>
                    <div>电话：{parsedData.basic_info.phone || '—'}</div>
                    <div>邮箱：{parsedData.basic_info.email || '—'}</div>
                    <div>城市：{parsedData.basic_info.location || '—'}</div>
                  </div>
                  {parsedData.basic_info.summary && (
                    <div className="mt-2 text-gray-600">
                      简介：{parsedData.basic_info.summary.slice(0, 80)}
                      {parsedData.basic_info.summary.length > 80 ? '...' : ''}
                    </div>
                  )}
                </div>

                {/* 统计 */}
                <div className="grid grid-cols-4 gap-2">
                  <StatCard label="工作经历" value={parsedData.experience.length} />
                  <StatCard label="项目经历" value={parsedData.projects.length} />
                  <StatCard label="教育经历" value={parsedData.education.length} />
                  <StatCard label="技能" value={parsedData.skills.length} />
                </div>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  onClick={handleConfirm}
                  disabled={isEnhancing}
                  className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isEnhancing ? 'AI润色中...' : '确认导入（含AI润色）'}
                </button>
                <button
                  onClick={onClose}
                  disabled={isEnhancing}
                  className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  取消
                </button>
              </div>
              {isEnhancing && (
                <div className="mt-3 text-center">
                  <div className="animate-spin w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-2" />
                  <p className="text-sm text-blue-600">{enhanceProgress}</p>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Error */}
          {step === 'error' && (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-3">
                <X size={24} className="text-red-500" />
              </div>
              <p className="text-gray-700 font-medium mb-1">解析失败</p>
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={() => setStep('upload')}
                className="mt-4 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
              >
                重新选择文件
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-blue-50 rounded-lg p-3 text-center">
      <div className="text-xl font-bold text-blue-600">{value}</div>
      <div className="text-xs text-gray-600">{label}</div>
    </div>
  );
}
