import type { Resume } from '../types/resume';

export const defaultResume: Resume = {
  title: '我的简历',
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
  updatedAt: Date.now(),
};

export function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
