import { Trash2 } from 'lucide-react';
import { useResume } from '../store/ResumeContext';
import { AIEnhanceButton } from './AIEnhanceModal';

const inputClass =
  'w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';

export function EducationForm() {
  const { resume, dispatch } = useResume();

  return (
    <div className="space-y-5">
      {resume.education.map((edu) => (
        <div key={edu.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100 relative">
          <button
            onClick={() => dispatch({ type: 'REMOVE_EDUCATION', id: edu.id })}
            className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-1 rounded text-xs"
            title="删除"
          >
            <Trash2 size={14} />
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">学校</span>
              <input
                className={inputClass}
                value={edu.school}
                onChange={(e) => dispatch({ type: 'UPDATE_EDUCATION', id: edu.id, field: 'school', value: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">学历</span>
              <input
                className={inputClass}
                value={edu.degree}
                onChange={(e) => dispatch({ type: 'UPDATE_EDUCATION', id: edu.id, field: 'degree', value: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">专业</span>
              <input
                className={inputClass}
                value={edu.major}
                onChange={(e) => dispatch({ type: 'UPDATE_EDUCATION', id: edu.id, field: 'major', value: e.target.value })}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-600 font-medium">开始时间</span>
                <input
                  className={inputClass}
                  placeholder="2018.09"
                  value={edu.startDate}
                  onChange={(e) => dispatch({ type: 'UPDATE_EDUCATION', id: edu.id, field: 'startDate', value: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-600 font-medium">结束时间</span>
                <input
                  className={inputClass}
                  placeholder="2022.06"
                  value={edu.endDate}
                  onChange={(e) => dispatch({ type: 'UPDATE_EDUCATION', id: edu.id, field: 'endDate', value: e.target.value })}
                />
              </label>
            </div>
          </div>
          <label className="flex flex-col gap-1 mt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">描述（可选）</span>
              <AIEnhanceButton
                text={edu.description}
                type="education"
                autoEnhance={true}
                position={resume.basic_info.title}
                onApply={(enhanced) =>
                  dispatch({ type: 'UPDATE_EDUCATION', id: edu.id, field: 'description', value: enhanced })
                }
              />
            </div>
            <textarea
              className={inputClass + ' resize-y'}
              rows={2}
              value={edu.description}
              onChange={(e) =>
                dispatch({ type: 'UPDATE_EDUCATION', id: edu.id, field: 'description', value: e.target.value })
              }
              placeholder="描述在校期间的获奖、GPA、主修课程等"
            />
          </label>
        </div>
      ))}
      {resume.education.length === 0 && (
        <p className="text-sm text-gray-400 italic text-center py-2">暂无教育经历，点击上方"添加一条"开始</p>
      )}
    </div>
  );
}
