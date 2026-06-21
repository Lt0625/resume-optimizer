export interface BasicInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  avatar: string;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  tech: string[];
}

export interface SkillItem {
  id: string;
  name: string;
  level: number;
}

export type TemplateId = 'classic' | 'minimal' | 'creative';
export type FontStyle = 'sans' | 'serif';
export type LayoutMode = 'auto' | 'manual';
export type LayoutLevel = 'relaxed' | 'standard' | 'compact' | 'extra-compact';
export type AvatarShape = 'square' | 'circle';

export interface LayoutConfig {
  fontSize: string;
  lineHeight: number;
  sectionGap: string;
  padding: string;
}

export interface Layout {
  mode: LayoutMode;
  level: LayoutLevel;
  manual: LayoutConfig;
}

export type ModuleName = 'education' | 'experience' | 'projects' | 'skills';

export interface Resume {
  title: string;
  template: TemplateId;
  themeColor: string;
  fontStyle: FontStyle;
  showAvatar: boolean;
  avatarShape: AvatarShape;
  layout: Layout;
  basic_info: BasicInfo;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  moduleOrder: ModuleName[];
  updatedAt: number;
}

export interface ContentScore {
  score: number;
  issues: string[];
}
