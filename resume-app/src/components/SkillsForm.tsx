import { useResume } from '../store/ResumeContext';

export function SkillsForm() {
  const { resume, dispatch } = useResume();

  return (
    <div className="space-y-2">
      {resume.skills.map((s) => (
        <div key={s.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-md">
          <input
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="技能名称"
            value={s.name}
            onChange={(e) => dispatch({ type: 'UPDATE_SKILL', id: s.id, field: 'name', value: e.target.value })}
          />
          <select
            className="border border-gray-300 rounded-md px-2 py-2 text-sm focus:outline-none focus:border-blue-500"
            value={s.level}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_SKILL', id: s.id, field: 'level', value: Number(e.target.value) })
            }
          >
            <option value={1}>★ 了解</option>
            <option value={2}>★★ 熟悉</option>
            <option value={3}>★★★ 掌握</option>
            <option value={4}>★★★★ 精通</option>
            <option value={5}>★★★★★ 专家</option>
          </select>
          <button
            onClick={() => dispatch({ type: 'REMOVE_SKILL', id: s.id })}
            className="text-red-500 hover:bg-red-50 px-2 py-1 text-sm rounded"
          >
            ×
          </button>
        </div>
      ))}
      {resume.skills.length === 0 && (
        <p className="text-sm text-gray-400 italic text-center py-2">暂无技能，点击"添加一条"开始</p>
      )}
    </div>
  );
}
