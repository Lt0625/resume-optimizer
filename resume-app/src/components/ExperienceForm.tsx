import { Plus, Trash2 } from 'lucide-react';
import { useResume } from '../store/ResumeContext';
import { BulletWithScore } from './BulletWithScore';
import { AIEnhanceButton } from './AIEnhanceModal';

const inputClass =
  'w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';

export function ExperienceForm() {
  const { resume, dispatch } = useResume();

  return (
    <div className="space-y-5">
      {resume.experience.map((exp) => (
        <div key={exp.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100 relative">
          <button
            onClick={() => dispatch({ type: 'REMOVE_EXPERIENCE', id: exp.id })}
            className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-1 rounded"
            title="删除"
          >
            <Trash2 size={14} />
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">公司</span>
              <input
                className={inputClass}
                value={exp.company}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'company', value: e.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">职位</span>
              <input
                className={inputClass}
                value={exp.position}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'position', value: e.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">开始时间</span>
              <input
                className={inputClass}
                placeholder="2022.07"
                value={exp.startDate}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'startDate', value: e.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">结束时间</span>
              <input
                className={inputClass}
                placeholder="至今"
                value={exp.endDate}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'endDate', value: e.target.value })
                }
              />
            </label>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">工作成果描述（每条一行）</span>
            </div>
            {exp.bullets.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <div className="flex-1">
                  <BulletWithScore
                    value={bullet}
                    onChange={(v) => {
                      const newBullets = [...exp.bullets];
                      newBullets[idx] = v;
                      dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'bullets', value: newBullets });
                    }}
                    onRemove={
                      exp.bullets.length > 1
                        ? () => {
                            const newBullets = exp.bullets.filter((_, i) => i !== idx);
                            dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'bullets', value: newBullets });
                          }
                        : undefined
                    }
                  />
                </div>
                <div className="pt-2 shrink-0">
                  <AIEnhanceButton
                    text={bullet}
                    type="experience"
                    autoEnhance={true}
                    position={resume.basic_info.title}
                    onApply={(enhanced) => {
                      const newBullets = [...exp.bullets];
                      newBullets[idx] = enhanced;
                      dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'bullets', value: newBullets });
                    }}
                  />
                </div>
              </div>
            ))}
            <button
              onClick={() => {
                const newBullets = [...exp.bullets, ''];
                dispatch({ type: 'UPDATE_EXPERIENCE', id: exp.id, field: 'bullets', value: newBullets });
              }}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50"
            >
              <Plus size={14} />
              添加一条成果
            </button>
          </div>
        </div>
      ))}
      {resume.experience.length === 0 && (
        <p className="text-sm text-gray-400 italic text-center py-2">暂无工作经历，点击"添加一条"开始</p>
      )}
    </div>
  );
}
