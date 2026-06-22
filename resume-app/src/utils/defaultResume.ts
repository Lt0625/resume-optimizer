import type { Resume, TemplateId } from '../types/resume';
import type { ResumeCollection } from '../types/resumeStore';

/** 默认简历 ID（固定值，用于初始简历） */
export const DEFAULT_RESUME_ID = 'resume-default';

export const defaultResume: Resume = {
  id: DEFAULT_RESUME_ID,
  title: '我的简历',
  category: '未分类',
  template: 'classic',
  themeColor: '#1e40af',
  fontStyle: 'sans',
  showAvatar: true,
  avatarShape: 'square',
  layout: {
    mode: 'auto',
    level: 'standard',
    manual: { fontSize: '10.5pt', lineHeight: 1.45, sectionGap: '0.9em', padding: '15mm' },
  },
  basic_info: {
    name: '张三',
    title: '前端工程师',
    email: 'zhangsan@example.com',
    phone: '138-0000-0000',
    location: '上海',
    summary: '三年前端开发经验，熟悉 React/Vue 全家桶，关注用户体验与性能优化。',
    avatar: '',
  },
  education: [
    {
      id: 'edu-1',
      school: '某大学',
      degree: '本科',
      major: '计算机科学',
      startDate: '2018.09',
      endDate: '2022.06',
      description: '专业 GPA 3.7/4.0，获校级奖学金 2 次',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      company: '某科技有限公司',
      position: '前端开发工程师',
      startDate: '2022.07',
      endDate: '至今',
      bullets: [
        '主导公司核心业务系统的前端架构设计与落地，引入 Vite + TS，首屏加载从 3.5s 降至 1.2s，提升 66%',
        '独立开发组件库 20+ 组件，沉淀到 3 个业务线，覆盖 50+ 页面，研发效率提升 30%',
        '负责性能监控体系搭建，建立 LCP/CLS 等核心指标看板，告警覆盖率 100%',
      ],
    },
  ],
  projects: [
    {
      id: 'prj-1',
      name: '企业中后台管理系统',
      role: '技术负责人',
      startDate: '2023.03',
      endDate: '2023.12',
      description: '负责从 0 到 1 搭建企业级中后台，支撑公司核心业务流程，日均 PV 10w+',
      tech: ['React 18', 'TypeScript', 'Vite', 'Ant Design', 'Zustand'],
    },
  ],
  skills: [
    { id: 'sk-1', name: 'React / TypeScript', level: 5 },
    { id: 'sk-2', name: 'Vue 3', level: 4 },
    { id: 'sk-3', name: 'Node.js', level: 3 },
    { id: 'sk-4', name: '性能优化', level: 4 },
  ],
  moduleOrder: ['experience', 'projects', 'education', 'skills'],
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

/** 默认简历集合（包含一份 defaultResume） */
export const defaultCollection: ResumeCollection = {
  version: 2,
  resumes: { [DEFAULT_RESUME_ID]: defaultResume },
  activeId: DEFAULT_RESUME_ID,
};

export function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * 创建空白简历 — 所有内容字段为空，保留默认 moduleOrder
 * @param template 模板 ID，默认 'classic'
 * @param title 简历标题，默认 '未命名简历'
 */
export function createBlankResume(template: TemplateId = 'classic', title: string = '未命名简历', category: string = '未分类'): Resume {
  const now = Date.now();
  return {
    id: newId('resume'),
    title,
    category,
    template,
    themeColor: '#1e40af',
    fontStyle: 'sans',
    showAvatar: true,
    avatarShape: 'square',
    layout: {
      mode: 'auto',
      level: 'standard',
      manual: { fontSize: '10.5pt', lineHeight: 1.45, sectionGap: '0.9em', padding: '15mm' },
    },
    basic_info: {
      name: '',
      title: '',
      email: '',
      phone: '',
      location: '',
      summary: '',
      avatar: '',
    },
    education: [],
    experience: [],
    projects: [],
    skills: [],
    moduleOrder: ['experience', 'projects', 'education', 'skills'],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * 复制简历 — 深拷贝源简历，重新生成 resume id 和所有条目 id
 * @param source 源简历
 * @returns 新的 Resume 对象，title 加 " (副本)" 后缀
 */
export function duplicateResume(source: Resume): Resume {
  const now = Date.now();
  return {
    ...source,
    id: newId('resume'),
    title: `${source.title} (副本)`,
    category: source.category,
    // 重新生成所有条目 ID，避免跨简历 ID 冲突
    education: source.education.map((e) => ({ ...e, id: newId('edu') })),
    experience: source.experience.map((e) => ({ ...e, id: newId('exp') })),
    projects: source.projects.map((p) => ({ ...p, id: newId('prj') })),
    skills: source.skills.map((s) => ({ ...s, id: newId('sk') })),
    createdAt: now,
    updatedAt: now,
  };
}
