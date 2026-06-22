import type { Resume, ExperienceItem, ProjectItem, SkillItem, TemplateId } from '../types/resume';
import type { ResumeCollection } from '../types/resumeStore';
import { newId, createBlankResume, duplicateResume } from '../utils/defaultResume';
import type { ParsedResume } from '../utils/resumeParser';

type ResumeAction =
  // === 现有 24 种 Action（签名不变，操作 active 简历）===
  | { type: 'UPDATE_BASIC'; field: keyof Resume['basic_info']; value: string }
  | { type: 'ADD_EDUCATION' }
  | { type: 'UPDATE_EDUCATION'; id: string; field: keyof Resume['education'][0]; value: string }
  | { type: 'REMOVE_EDUCATION'; id: string }
  | { type: 'ADD_EXPERIENCE' }
  | { type: 'UPDATE_EXPERIENCE'; id: string; field: keyof ExperienceItem; value: ExperienceItem[keyof ExperienceItem] }
  | { type: 'REMOVE_EXPERIENCE'; id: string }
  | { type: 'ADD_PROJECT' }
  | { type: 'UPDATE_PROJECT'; id: string; field: keyof ProjectItem; value: ProjectItem[keyof ProjectItem] }
  | { type: 'REMOVE_PROJECT'; id: string }
  | { type: 'ADD_SKILL' }
  | { type: 'UPDATE_SKILL'; id: string; field: keyof SkillItem; value: SkillItem[keyof SkillItem] }
  | { type: 'REMOVE_SKILL'; id: string }
  | { type: 'SET_TEMPLATE'; template: Resume['template'] }
  | { type: 'SET_THEME_COLOR'; color: string }
  | { type: 'SET_FONT_STYLE'; style: Resume['fontStyle'] }
  | { type: 'TOGGLE_AVATAR' }
  | { type: 'SET_AVATAR_SHAPE'; shape: Resume['avatarShape'] }
  | { type: 'SET_LAYOUT_MODE'; mode: Resume['layout']['mode'] }
  | { type: 'SET_LAYOUT_LEVEL'; level: Resume['layout']['level'] }
  | { type: 'SET_LAYOUT_MANUAL'; config: Resume['layout']['manual'] }
  | { type: 'REORDER_MODULES'; order: Resume['moduleOrder'] }
  | { type: 'IMPORT_RESUME'; data: ParsedResume; mode: 'replace' | 'merge' }
  | { type: 'RESET' }
  // === 新增 6 种 Action（集合管理）===
  | { type: 'CREATE_RESUME'; title?: string; template?: TemplateId; fromResumeId?: string; category?: string }
  | { type: 'SWITCH_RESUME'; id: string }
  | { type: 'DELETE_RESUME'; id: string }
  | { type: 'DUPLICATE_RESUME'; id: string }
  | { type: 'RENAME_RESUME'; id: string; title: string }
  | { type: 'SET_RESUME_CATEGORY'; id: string; category: string }
  | { type: 'IMPORT_COLLECTION'; collection: ResumeCollection };

export type { ResumeAction };

/**
 * 辅助函数：更新 active 简历并写回 resumes 字典
 */
function updateActive(
  state: ResumeCollection,
  updater: (active: Resume) => Resume,
): ResumeCollection {
  const active = state.resumes[state.activeId];
  const updated = updater(active);
  return {
    ...state,
    resumes: { ...state.resumes, [state.activeId]: updated },
  };
}

export function resumeReducer(state: ResumeCollection, action: ResumeAction): ResumeCollection {
  switch (action.type) {
    case 'UPDATE_BASIC':
      return updateActive(state, (active) => ({
        ...active,
        basic_info: { ...active.basic_info, [action.field]: action.value },
        updatedAt: Date.now(),
      }));

    case 'ADD_EDUCATION':
      return updateActive(state, (active) => ({
        ...active,
        education: [
          ...active.education,
          { id: newId('edu'), school: '', degree: '', major: '', startDate: '', endDate: '', description: '' },
        ],
        updatedAt: Date.now(),
      }));

    case 'UPDATE_EDUCATION':
      return updateActive(state, (active) => ({
        ...active,
        education: active.education.map((e) =>
          e.id === action.id ? { ...e, [action.field]: action.value } : e,
        ),
        updatedAt: Date.now(),
      }));

    case 'REMOVE_EDUCATION':
      return updateActive(state, (active) => ({
        ...active,
        education: active.education.filter((e) => e.id !== action.id),
        updatedAt: Date.now(),
      }));

    case 'ADD_EXPERIENCE':
      return updateActive(state, (active) => ({
        ...active,
        experience: [
          ...active.experience,
          {
            id: newId('exp'),
            company: '',
            position: '',
            startDate: '',
            endDate: '',
            bullets: ['', ''],
          },
        ],
        updatedAt: Date.now(),
      }));

    case 'UPDATE_EXPERIENCE':
      return updateActive(state, (active) => ({
        ...active,
        experience: active.experience.map((e) =>
          e.id === action.id ? { ...e, [action.field]: action.value } : e,
        ),
        updatedAt: Date.now(),
      }));

    case 'REMOVE_EXPERIENCE':
      return updateActive(state, (active) => ({
        ...active,
        experience: active.experience.filter((e) => e.id !== action.id),
        updatedAt: Date.now(),
      }));

    case 'ADD_PROJECT':
      return updateActive(state, (active) => ({
        ...active,
        projects: [
          ...active.projects,
          { id: newId('prj'), name: '', role: '', startDate: '', endDate: '', description: '', tech: [] },
        ],
        updatedAt: Date.now(),
      }));

    case 'UPDATE_PROJECT':
      return updateActive(state, (active) => ({
        ...active,
        projects: active.projects.map((p) =>
          p.id === action.id ? { ...p, [action.field]: action.value } : p,
        ),
        updatedAt: Date.now(),
      }));

    case 'REMOVE_PROJECT':
      return updateActive(state, (active) => ({
        ...active,
        projects: active.projects.filter((p) => p.id !== action.id),
        updatedAt: Date.now(),
      }));

    case 'ADD_SKILL':
      return updateActive(state, (active) => ({
        ...active,
        skills: [...active.skills, { id: newId('sk'), name: '', level: 3 }],
        updatedAt: Date.now(),
      }));

    case 'UPDATE_SKILL':
      return updateActive(state, (active) => ({
        ...active,
        skills: active.skills.map((s) => (s.id === action.id ? { ...s, [action.field]: action.value } : s)),
        updatedAt: Date.now(),
      }));

    case 'REMOVE_SKILL':
      return updateActive(state, (active) => ({
        ...active,
        skills: active.skills.filter((s) => s.id !== action.id),
        updatedAt: Date.now(),
      }));

    case 'SET_TEMPLATE':
      return updateActive(state, (active) => ({
        ...active,
        template: action.template,
        updatedAt: Date.now(),
      }));

    case 'SET_THEME_COLOR':
      return updateActive(state, (active) => ({
        ...active,
        themeColor: action.color,
        updatedAt: Date.now(),
      }));

    case 'SET_FONT_STYLE':
      return updateActive(state, (active) => ({
        ...active,
        fontStyle: action.style,
        updatedAt: Date.now(),
      }));

    case 'TOGGLE_AVATAR':
      return updateActive(state, (active) => ({
        ...active,
        showAvatar: !active.showAvatar,
        updatedAt: Date.now(),
      }));

    case 'SET_AVATAR_SHAPE':
      return updateActive(state, (active) => ({
        ...active,
        avatarShape: action.shape,
        updatedAt: Date.now(),
      }));

    case 'SET_LAYOUT_MODE':
      return updateActive(state, (active) => ({
        ...active,
        layout: { ...active.layout, mode: action.mode },
        updatedAt: Date.now(),
      }));

    case 'SET_LAYOUT_LEVEL':
      return updateActive(state, (active) => ({
        ...active,
        layout: { ...active.layout, level: action.level },
        updatedAt: Date.now(),
      }));

    case 'SET_LAYOUT_MANUAL':
      return updateActive(state, (active) => ({
        ...active,
        layout: { ...active.layout, manual: action.config },
        updatedAt: Date.now(),
      }));

    case 'REORDER_MODULES':
      return updateActive(state, (active) => ({
        ...active,
        moduleOrder: action.order,
        updatedAt: Date.now(),
      }));

    case 'IMPORT_RESUME': {
      const { data, mode } = action;
      return updateActive(state, (active) => {
        if (mode === 'replace') {
          return {
            ...active,
            basic_info: {
              ...active.basic_info,
              ...data.basic_info,
            },
            education: data.education.map((e) => ({ ...e, id: newId('edu') })),
            experience: data.experience.map((e) => ({ ...e, id: newId('exp') })),
            projects: data.projects.map((p) => ({ ...p, id: newId('prj') })),
            skills: data.skills.map((s) => ({ ...s, id: newId('sk') })),
            updatedAt: Date.now(),
          };
        } else {
          return {
            ...active,
            basic_info: {
              ...active.basic_info,
              ...Object.fromEntries(
                Object.entries(data.basic_info).filter((entry) => entry[1] && entry[1].trim())
              ),
            },
            education: [
              ...active.education,
              ...data.education.map((e) => ({ ...e, id: newId('edu') })),
            ],
            experience: [
              ...active.experience,
              ...data.experience.map((e) => ({ ...e, id: newId('exp') })),
            ],
            projects: [
              ...active.projects,
              ...data.projects.map((p) => ({ ...p, id: newId('prj') })),
            ],
            skills: [
              ...active.skills,
              ...data.skills.map((s) => ({ ...s, id: newId('sk') })),
            ],
            updatedAt: Date.now(),
          };
        }
      });
    }

    case 'RESET':
      return updateActive(state, (active) => ({
        ...active,
        basic_info: {
          name: '',
          title: '',
          email: '',
          phone: '',
          location: '',
          summary: '',
          avatar: active.basic_info.avatar, // 保留头像
        },
        education: [],
        experience: [],
        projects: [],
        skills: [],
        updatedAt: Date.now(),
      }));

    // === 新增 5 种 Action（集合管理）===

    case 'CREATE_RESUME': {
      let newResume: Resume;
      if (action.fromResumeId) {
        // 从现有简历复制
        const source = state.resumes[action.fromResumeId];
        if (!source) return state;
        newResume = duplicateResume(source);
        if (action.category) newResume.category = action.category;
      } else {
        // 创建空白简历（可指定模板和分类）
        newResume = createBlankResume(action.template, action.title, action.category);
      }
      return {
        ...state,
        resumes: { ...state.resumes, [newResume.id]: newResume },
        activeId: newResume.id,
      };
    }

    case 'SWITCH_RESUME': {
      // 验证 id 存在
      if (!state.resumes[action.id]) return state;
      return { ...state, activeId: action.id };
    }

    case 'DELETE_RESUME': {
      // Reducer 内不做"至少保留1份"守卫（UI 层负责）
      const { [action.id]: _removed, ...remainingResumes } = state.resumes;
      const remainingIds = Object.keys(remainingResumes);
      if (remainingIds.length === 0) return state; // 安全兜底

      // 如果删的是 activeId，按 updatedAt 降序选新 active
      let newActiveId = state.activeId;
      if (action.id === state.activeId) {
        const sorted = remainingIds
          .map((id) => ({ id, updatedAt: remainingResumes[id].updatedAt }))
          .sort((a, b) => b.updatedAt - a.updatedAt);
        newActiveId = sorted[0].id;
      }

      return {
        ...state,
        resumes: remainingResumes,
        activeId: newActiveId,
      };
    }

    case 'DUPLICATE_RESUME': {
      const source = state.resumes[action.id];
      if (!source) return state;
      const duplicated = duplicateResume(source);
      return {
        ...state,
        resumes: { ...state.resumes, [duplicated.id]: duplicated },
        activeId: duplicated.id,
      };
    }

    case 'RENAME_RESUME': {
      const target = state.resumes[action.id];
      if (!target) return state;
      return {
        ...state,
        resumes: {
          ...state.resumes,
          [action.id]: { ...target, title: action.title, updatedAt: Date.now() },
        },
      };
    }

    case 'SET_RESUME_CATEGORY': {
      const target = state.resumes[action.id];
      if (!target) return state;
      return {
        ...state,
        resumes: {
          ...state.resumes,
          [action.id]: { ...target, category: action.category, updatedAt: Date.now() },
        },
      };
    }

    case 'IMPORT_COLLECTION': {
      // 导入整个简历集合，替换当前数据
      return {
        ...action.collection,
        updatedAt: Date.now(),
      };
    }

    default:
      return state;
  }
}
