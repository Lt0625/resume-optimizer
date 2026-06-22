import { useState, useCallback } from 'react';
import { useResume } from '../store/useResume';
import { AvatarUploader } from './AvatarUploader';
import { AIEnhanceButton } from './AIEnhanceModal';
import { validateName, validateEmail, validatePhone, type ValidationErrors } from '../utils/validation';

const inputClass =
  'w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500';

export function BasicInfoForm() {
  const { resume, dispatch } = useResume();
  const { basic_info } = resume;
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validate = useCallback((field: string, value: string) => {
    let err: string | undefined;
    switch (field) {
      case 'name': err = validateName(value); break;
      case 'email': err = validateEmail(value); break;
      case 'phone': err = validatePhone(value); break;
    }
    setErrors((prev) => ({ ...prev, [field]: err }));
  }, []);

  const field = (label: string, key: 'name' | 'email' | 'phone' | 'title' | 'location', type: string = 'text') => {
    const isRequired = key === 'name';
    return (
      <label className="flex flex-col gap-1">
        <span className="text-xs text-gray-600 font-medium">
          {label}
          {isRequired && <span className="text-red-500 ml-0.5">*</span>}
        </span>
        <input
          type={type}
          value={basic_info[key] as string}
          onChange={(e) => {
            dispatch({ type: 'UPDATE_BASIC', field: key, value: e.target.value });
            validate(key, e.target.value);
          }}
          onBlur={(e) => validate(key, e.target.value)}
          className={`${inputClass} ${errors[key] ? 'border-red-400 focus:border-red-500 focus:ring-red-500' : ''}`}
        />
        {errors[key] && (
          <span className="text-xs text-red-500">{errors[key]}</span>
        )}
      </label>
    );
  };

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