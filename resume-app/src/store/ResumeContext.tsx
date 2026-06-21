import React, { createContext, useContext, useEffect, useReducer } from 'react';
import type {
  Resume, BasicInfo, EducationItem, ExperienceItem,
  ProjectItem, SkillItem, TemplateId, FontStyle,
  LayoutMode, LayoutLevel, LayoutConfig, ModuleName, AvatarShape,
} from '../types/resume';
import { loadResume, saveResume } from '../utils/storage';
import { defaultResume, newId } from '../utils/defaultResume';
import type { ParsedResume } from '../utils/resumeParser';

type ResumeAction =
  | { type: 'UPDATE_BASIC'; field: keyof BasicInfo; value: string }
  | { type: 'ADD_EDUCATION' }
  | { type: 'UPDATE_EDUCATION'; id: string; field: keyof EducationItem; value: string }
  | { type: 'REMOVE_EDUCATION'; id: string }
  | { type: 'ADD_EXPERIENCE' }
  | { type: 'UPDATE_EXPERIENCE'; id: string; field: keyof ExperienceItem; value: any }
  | { type: 'REMOVE_EXPERIENCE'; id: string }
  | { type: 'ADD_PROJECT' }
  | { type: 'UPDATE_PROJECT'; id: string; field: keyof ProjectItem; value: any }
  | { type: 'REMOVE_PROJECT'; id: string }
  | { type: 'ADD_SKILL' }
  | { type: 'UPDATE_SKILL'; id: string; field: keyof SkillItem; value: any }
  | { type: 'REMOVE_SKILL'; id: string }
  | { type: 'SET_TEMPLATE'; template: TemplateId }
  | { type: 'SET_THEME_COLOR'; color: string }
  | { type: 'SET_FONT_STYLE'; style: FontStyle }
  | { type: 'TOGGLE_AVATAR' }
  | { type: 'SET_AVATAR_SHAPE'; shape: AvatarShape }
  | { type: 'SET_LAYOUT_MODE'; mode: LayoutMode }
  | { type: 'SET_LAYOUT_LEVEL'; level: LayoutLevel }
  | { type: 'SET_LAYOUT_MANUAL'; config: LayoutConfig }
  | { type: 'REORDER_MODULES'; order: ModuleName[] }
  | { type: 'IMPORT_RESUME'; data: ParsedResume; mode: 'replace' | 'merge' }
  | { type: 'RESET' };

function reducer(state: Resume, action: ResumeAction): Resume {
  switch (action.type) {
    case 'UPDATE_BASIC':
      return { ...state, basic_info: { ...state.basic_info, [action.field]: action.value } };
    case 'ADD_EDUCATION':
      return {
        ...state,
        education: [
          ...state.education,
          { id: newId('edu'), school: '', degree: '', major: '', startDate: '', endDate: '', description: '' },
        ],
      };
    case 'UPDATE_EDUCATION':
      return {
        ...state,
        education: state.education.map((e) =>
          e.id === action.id ? { ...e, [action.field]: action.value } : e,
        ),
      };
    case 'REMOVE_EDUCATION':
      return { ...state, education: state.education.filter((e) => e.id !== action.id) };

    case 'ADD_EXPERIENCE':
      return {
        ...state,
        experience: [
          ...state.experience,
          {
            id: newId('exp'),
            company: '',
            position: '',
            startDate: '',
            endDate: '',
            bullets: ['', ''],
          },
        ],
      };
    case 'UPDATE_EXPERIENCE':
      return {
        ...state,
        experience: state.experience.map((e) =>
          e.id === action.id ? { ...e, [action.field]: action.value } : e,
        ),
      };
    case 'REMOVE_EXPERIENCE':
      return { ...state, experience: state.experience.filter((e) => e.id !== action.id) };

    case 'ADD_PROJECT':
      return {
        ...state,
        projects: [
          ...state.projects,
          { id: newId('prj'), name: '', role: '', startDate: '', endDate: '', description: '', tech: [] },
        ],
      };
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.id ? { ...p, [action.field]: action.value } : p,
        ),
      };
    case 'REMOVE_PROJECT':
      return { ...state, projects: state.projects.filter((p) => p.id !== action.id) };

    case 'ADD_SKILL':
      return { ...state, skills: [...state.skills, { id: newId('sk'), name: '', level: 3 }] };
    case 'UPDATE_SKILL':
      return {
        ...state,
        skills: state.skills.map((s) => (s.id === action.id ? { ...s, [action.field]: action.value } : s)),
      };
    case 'REMOVE_SKILL':
      return { ...state, skills: state.skills.filter((s) => s.id !== action.id) };

    case 'SET_TEMPLATE':
      return { ...state, template: action.template };
    case 'SET_THEME_COLOR':
      return { ...state, themeColor: action.color };
    case 'SET_FONT_STYLE':
      return { ...state, fontStyle: action.style };
    case 'TOGGLE_AVATAR':
      return { ...state, showAvatar: !state.showAvatar };
    case 'SET_AVATAR_SHAPE':
      return { ...state, avatarShape: action.shape };
    case 'SET_LAYOUT_MODE':
      return { ...state, layout: { ...state.layout, mode: action.mode } };
    case 'SET_LAYOUT_LEVEL':
      return { ...state, layout: { ...state.layout, level: action.level } };
    case 'SET_LAYOUT_MANUAL':
      return { ...state, layout: { ...state.layout, manual: action.config } };
    case 'REORDER_MODULES':
      return { ...state, moduleOrder: action.order };
    case 'IMPORT_RESUME': {
      const { data, mode } = action;
      if (mode === 'replace') {
        // 替换模式：完全使用导入数据
        return {
          ...state,
          basic_info: {
            ...state.basic_info,
            ...data.basic_info,
          },
          education: data.education.map((e) => ({ ...e, id: newId('edu') })),
          experience: data.experience.map((e) => ({ ...e, id: newId('exp') })),
          projects: data.projects.map((p) => ({ ...p, id: newId('prj') })),
          skills: data.skills.map((s) => ({ ...s, id: newId('sk') })),
          updatedAt: Date.now(),
        };
      } else {
        // 合并模式：保留现有数据，追加导入内容
        return {
          ...state,
          basic_info: {
            ...state.basic_info,
            ...Object.fromEntries(
              Object.entries(data.basic_info).filter(([_, v]) => v && v.trim())
            ),
          },
          education: [
            ...state.education,
            ...data.education.map((e) => ({ ...e, id: newId('edu') })),
          ],
          experience: [
            ...state.experience,
            ...data.experience.map((e) => ({ ...e, id: newId('exp') })),
          ],
          projects: [
            ...state.projects,
            ...data.projects.map((p) => ({ ...p, id: newId('prj') })),
          ],
          skills: [
            ...state.skills,
            ...data.skills.map((s) => ({ ...s, id: newId('sk') })),
          ],
          updatedAt: Date.now(),
        };
      }
    }
    case 'RESET':
      return { ...defaultResume, updatedAt: Date.now() };
    default:
      return state;
  }
}

interface ResumeContextValue {
  resume: Resume;
  dispatch: React.Dispatch<ResumeAction>;
}

const ResumeContext = createContext<ResumeContextValue | null>(null);

export function ResumeProvider({ children }: { children: React.ReactNode }) {
  const [resume, dispatch] = useReducer(reducer, defaultResume, (init) => loadResume(init));

  useEffect(() => {
    saveResume(resume);
  }, [resume]);

  return <ResumeContext.Provider value={{ resume, dispatch }}>{children}</ResumeContext.Provider>;
}

export function useResume(): ResumeContextValue {
  const ctx = useContext(ResumeContext);
  if (!ctx) throw new Error('useResume must be used within ResumeProvider');
  return ctx;
}
