import { useResume } from '../store/ResumeContext';
import { AvatarUploader } from './AvatarUploader';
import { AIEnhanceButton } from './AIEnhanceModal';

const inputClass =
  'w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';

export function BasicInfoForm() {
  const { resume, dispatch } = useResume();
  const { basic_info } = resume;

  const field = (label: string, key: keyof typeof basic_info, type: string = 'text', extra: string = '') => (
    <label className="flex flex-col gap-1">
      <span className="text-xs text-gray-600 font-medium">{label}</span>
      <input
        type={type}
        value={basic_info[key] as string}
        onChange={(e) => dispatch({ type: 'UPDATE_BASIC', field: key, value: e.target.value })}
        className={`${inputClass} ${extra}`}
      />
    </label>
  );

  return (
    <div className="space-y-4">
      <AvatarUploader />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {field('姓名', 'name')}
        {field('求职意向 / 职位', 'title')}
        {field('邮箱', 'email', 'email')}
        {field('电话', 'phone')}
        {field('所在地', 'location')}
      </div>
      <label className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 font-medium">个人简介</span>
          <AIEnhanceButton
            text={basic_info.summary}
            type="summary"
            autoEnhance={true}
            position={basic_info.title}
            onApply={(text) => dispatch({ type: 'UPDATE_BASIC', field: 'summary', value: text })}
          />
        </div>
        <textarea
          value={basic_info.summary}
          onChange={(e) => dispatch({ type: 'UPDATE_BASIC', field: 'summary', value: e.target.value })}
          rows={3}
          className={inputClass + ' resize-y'}
          placeholder="一句话介绍你的核心优势与求职方向"
        />
      </label>
    </div>
  );
}
