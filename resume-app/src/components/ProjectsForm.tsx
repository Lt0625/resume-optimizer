import { Plus, Trash2 } from 'lucide-react';
import { useResume } from '../store/ResumeContext';
import { BulletWithScore } from './BulletWithScore';
import { AIEnhanceButton } from './AIEnhanceModal';

const inputClass =
  'w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';

export function ProjectsForm() {
  const { resume, dispatch } = useResume();

  return (
    <div className="space-y-5">
      {resume.projects.map((prj) => (
        <div key={prj.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100 relative">
          <button
            onClick={() => dispatch({ type: 'REMOVE_PROJECT', id: prj.id })}
            className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-1 rounded"
            title="删除"
          >
            <Trash2 size={14} />
          </button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">项目名称</span>
              <input
                className={inputClass}
                value={prj.name}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'name', value: e.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">角色</span>
              <input
                className={inputClass}
                value={prj.role}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'role', value: e.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">开始时间</span>
              <input
                className={inputClass}
                placeholder="2023.03"
                value={prj.startDate}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'startDate', value: e.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-600 font-medium">结束时间</span>
              <input
                className={inputClass}
                placeholder="2023.12"
                value={prj.endDate}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'endDate', value: e.target.value })
                }
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 mb-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-600 font-medium">项目描述</span>
              <AIEnhanceButton
                text={prj.description}
                type="project"
                autoEnhance={true}
                position={resume.basic_info.title}
                onApply={(enhanced) =>
                  dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'description', value: enhanced })
                }
              />
            </div>
            <BulletWithScore
              value={prj.description}
              onChange={(v) =>
                dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'description', value: v })
              }
              rows={3}
              placeholder="描述项目背景、你的职责与产出成果"
            />
          </label>
          <div className="space-y-2">
            <span className="text-xs text-gray-600 font-medium">技术栈</span>
            <div className="flex flex-wrap gap-2">
              {prj.tech.map((t, i) => (
                <div key={i} className="flex items-center gap-1 bg-white border border-gray-200 rounded-md pl-2">
                  <input
                    className="text-sm py-1 bg-transparent focus:outline-none w-24"
                    value={t}
                    onChange={(e) => {
                      const newTech = [...prj.tech];
                      newTech[i] = e.target.value;
                      dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'tech', value: newTech });
                    }}
                  />
                  <button
                    onClick={() => {
                      const newTech = prj.tech.filter((_, idx) => idx !== i);
                      dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'tech', value: newTech });
                    }}
                    className="text-red-500 hover:bg-red-50 px-2 py-1 text-sm rounded"
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                onClick={() => {
                  const newTech = [...prj.tech, ''];
                  dispatch({ type: 'UPDATE_PROJECT', id: prj.id, field: 'tech', value: newTech });
                }}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 px-2 py-1 rounded hover:bg-blue-50"
              >
                <Plus size={14} />
                添加
              </button>
            </div>
          </div>
        </div>
      ))}
      {resume.projects.length === 0 && (
        <p className="text-sm text-gray-400 italic text-center py-2">暂无项目经历，点击"添加一条"开始</p>
      )}
    </div>
  );
}
