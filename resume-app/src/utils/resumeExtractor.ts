/**
 * 简历信息提取器 - 从纯文本中提取结构化简历数据
 * 基于关键词匹配 + 正则表达式，每个提取步骤均有详细日志
 */

import type { ParsedResume } from './resumeParser';

// ============ 日志工具 ============

function log(tag: string, msg: string, data?: unknown) {
  const prefix = `[ResumeExtractor][${tag}]`;
  if (data !== undefined) {
    console.log(`${prefix} ${msg}`, data);
  } else {
    console.log(`${prefix} ${msg}`);
  }
}

function logWarn(tag: string, msg: string) {
  console.warn(`[ResumeExtractor][${tag}] ⚠️ ${msg}`);
}

// ============ 正则模式库 ============

const PATTERNS = {
  // 基本信息 - 支持各种分隔符
  phone: /1[3-9]\d[\s\-]?\d{4}[\s\-]?\d{4}/,
  email: /[\w.-]+@[\w.-]+\.\w+/,
};

// 章节标题关键词
const SECTION_HEADERS = {
  experience: [
    /工作经历/, /工作经验/, /工作履历/, /任职经历/,
    /实习经历/, /实习经验/,
  ],
  projects: [
    /项目经历/, /项目经验/, /项目描述/,
  ],
  education: [
    /教育经历/, /教育背景/, /学历/, /学习经历/,
  ],
  skills: [
    /专业技能/, /技能清单/, /技能特长/, /技术技能/, /个人技能/,
  ],
};

// 学历关键词
const DEGREE_KEYWORDS = ['博士', '硕士', '本科', '大专', '高中', '中专'];

// ============ 章节分割 ============

interface TextSection {
  title: string;
  content: string;
  startIndex: number;
  endIndex: number;
}

/**
 * 将文本按章节标题分割
 */
function splitIntoSections(text: string): TextSection[] {
  log('splitSections', `开始分割文本章节，文本长度: ${text.length}`);

  // 收集所有匹配的章节标题位置
  const matches: { index: number; title: string; type: string }[] = [];

  for (const [type, patterns] of Object.entries(SECTION_HEADERS)) {
    for (const pattern of patterns) {
      const regex = new RegExp(pattern.source, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
        matches.push({ index: match.index, title: match[0], type });
      }
    }
  }

  // 按位置排序，去重（同一位置只保留第一个）
  matches.sort((a, b) => a.index - b.index);
  const unique: typeof matches = [];
  const seen = new Set<number>();
  for (const m of matches) {
    if (!seen.has(m.index)) {
      seen.add(m.index);
      unique.push(m);
    }
  }

  log('splitSections', `找到 ${unique.length} 个章节标题:`, unique.map((m) => `${m.title}(${m.type})`));

  // 提取每个章节的内容（从当前标题到下一个标题之间）
  const sections: TextSection[] = [];
  for (let i = 0; i < unique.length; i++) {
    const start = unique[i].index;
    const end = i + 1 < unique.length ? unique[i + 1].index : text.length;
    const content = text.slice(start, end).trim();
    sections.push({
      title: unique[i].title,
      content,
      startIndex: start,
      endIndex: end,
    });
    log('splitSections', `章节 "${unique[i].title}" (${unique[i].type}): ${content.length} 字符`);
  }

  return sections;
}

// ============ 基本信息提取 ============

function extractBasicInfo(text: string, sections: TextSection[]): ParsedResume['basic_info'] {
  log('extractBasicInfo', '开始提取基本信息...');

  const info: ParsedResume['basic_info'] = {
    name: '',
    title: '',
    email: '',
    phone: '',
    location: '',
    summary: '',
  };

  // 1. 提取姓名和职位（通常在文档最开头）
  const headerText = text.slice(0, sections.length > 0 ? sections[0].startIndex : 500);
  const headerLines = headerText.split('\n').map((l) => l.trim()).filter(Boolean);

  if (headerLines.length >= 1) {
    info.name = headerLines[0].replace(/^(姓名[：:]?\s*)/i, '');
    log('extractBasicInfo', `提取姓名: "${info.name}"`);
  }

  if (headerLines.length >= 2) {
    info.title = headerLines[1].replace(/^(职位[：:]?\s*|求职意向[：:]?\s*)/i, '');
    log('extractBasicInfo', `提取职位: "${info.title}"`);
  }

  // 2. 提取联系方式（电话、邮箱、地址通常在第二/三行）
  const contactLine = headerLines.slice(1, 4).join(' ');

  const phoneMatch = contactLine.match(PATTERNS.phone);
  if (phoneMatch) {
    info.phone = phoneMatch[0];
    log('extractBasicInfo', `提取电话: "${info.phone}"`);
  } else {
    logWarn('extractBasicInfo', '未找到电话号码');
  }

  const emailMatch = contactLine.match(PATTERNS.email);
  if (emailMatch) {
    info.email = emailMatch[0];
    log('extractBasicInfo', `提取邮箱: "${info.email}"`);
  } else {
    logWarn('extractBasicInfo', '未找到邮箱地址');
  }

  // 3. 提取地址（常见城市名）
  const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '南京', '武汉', '西安', '重庆', '天津', '苏州'];
  for (const city of cities) {
    if (contactLine.includes(city)) {
      info.location = city;
      log('extractBasicInfo', `提取城市: "${info.location}"`);
      break;
    }
  }
  if (!info.location) {
    logWarn('extractBasicInfo', '未找到城市信息');
  }

  // 4. 提取个人简介（通常在基本信息之后、第一个章节标题之前）
  const summaryText = headerText
    .replace(headerLines.slice(0, 3).join('\n'), '')
    .trim();
  if (summaryText.length > 10) {
    info.summary = summaryText;
    log('extractBasicInfo', `提取个人简介: ${summaryText.length} 字符`);
  } else {
    logWarn('extractBasicInfo', '未找到个人简介或内容过短');
  }

  return info;
}

// ============ 教育经历提取 ============

function extractEducation(sections: TextSection[]): ParsedResume['education'] {
  log('extractEducation', '开始提取教育经历...');

  const eduSection = sections.find((s) => s.title.match(/教育经历|教育背景|学历|学习经历/));
  if (!eduSection) {
    logWarn('extractEducation', '未找到教育经历章节');
    return [];
  }

  const education: ParsedResume['education'] = [];
  const lines = eduSection.content.split('\n').map((l) => l.trim()).filter(Boolean);

  log('extractEducation', `教育章节共 ${lines.length} 行`);

  // 尝试按行解析教育经历
  for (const line of lines) {
    // 跳过章节标题行
    if (line.match(/教育经历|教育背景|学历/)) continue;

    // 匹配格式：学校 - 学历 - 专业  时间（第二组用贪婪匹配 + 日期前瞻，避免惰性量词过早停止）
    const eduMatch = line.match(/(.+?)\s*[–—\-]\s*(博士|硕士|本科|大专|高中|中专)\s*[–—\-]\s*(.+?)(?=\s*\d{4}[.\-/]|\s*$)/);

    if (eduMatch) {
      // 提取日期（从原始行中单独匹配）
      const dateMatch = line.match(/(\d{4})[.\-/](\d{1,2})\s*[-–—至到]\s*(\d{4})[.\-/](\d{1,2}|至今)/);
      education.push({
        school: eduMatch[1].trim(),
        degree: eduMatch[2].trim(),
        major: eduMatch[3].trim(),
        startDate: dateMatch ? `${dateMatch[1]}.${dateMatch[2].padStart(2, '0')}` : '',
        endDate: dateMatch ? `${dateMatch[3]}.${String(dateMatch[4]).padStart(2, '0')}` : '',
        description: '',
      });
      log('extractEducation', `✅ 提取教育经历: ${eduMatch[1]} - ${eduMatch[2]} - ${eduMatch[3]}`);
    }
  }

  // 如果没有按行匹配成功，尝试整段匹配
  if (education.length === 0) {
    const fullMatch = eduSection.content.match(/(.+?)[\s\-–—]+(博士|硕士|本科|大专)[\s\-–—]+(.+?)[\s\n]+(\d{4})[.\-/](\d{1,2})\s*[-–—至到]\s*(\d{4})[.\-/](\d{1,2}|至今)/);
    if (fullMatch) {
      education.push({
        school: fullMatch[1].trim(),
        degree: fullMatch[2].trim(),
        major: fullMatch[3].trim(),
        startDate: `${fullMatch[4]}.${fullMatch[5].padStart(2, '0')}`,
        endDate: `${fullMatch[6]}.${String(fullMatch[7]).padStart(2, '0')}`,
        description: '',
      });
      log('extractEducation', `✅ 整段匹配教育经历: ${fullMatch[1]}`);
    }
  }

  if (education.length === 0) {
    logWarn('extractEducation', '未能从教育章节中提取到结构化数据');
  }

  return education;
}

// ============ 工作经历提取 ============

function extractExperience(sections: TextSection[]): ParsedResume['experience'] {
  log('extractExperience', '开始提取工作经历...');

  const expSection = sections.find((s) => s.title.match(/工作经历|工作经验|工作履历|实习经历/));
  if (!expSection) {
    logWarn('extractExperience', '未找到工作经历章节');
    return [];
  }

  const experience: ParsedResume['experience'] = [];
  const lines = expSection.content.split('\n').map((l) => l.trim()).filter(Boolean);

  log('extractExperience', `工作经历章节共 ${lines.length} 行`);

  let currentExp: ParsedResume['experience'][0] | null = null;

  for (const line of lines) {
    // 跳过章节标题
    if (line.match(/工作经历|工作经验/)) continue;

    // 检测是否为 bullet 行
    if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
      if (currentExp) {
        const bullet = line.replace(/^[•\-*]\s*/, '').trim();
        if (bullet) currentExp.bullets.push(bullet);
      }
      continue;
    }

    // 尝试匹配"公司 - 职位  日期"格式的行
    // 策略：用 split 按 dash 分割，避免正则惰性量词问题
    const dashParts = line.split(/\s*[–—\-]\s*/);
    if (dashParts.length >= 2) {
      const company = dashParts[0].trim();
      const rest = dashParts.slice(1).join(' - ').trim();

      // 从 rest 中提取职位和日期（用贪婪 + 前瞻避免惰性量词问题）
      const dateMatch = rest.match(/^(.+)\s+(\d{4})[.\-/](\d{1,2})\s*[-–—至到]\s*(\d{4})[.\-/](\d{1,2}|至今)/);
      const position = dateMatch ? dateMatch[1].trim() : rest.replace(/\s+\d{4}[.\-/].*$/, '').trim();
      const startDate = dateMatch ? `${dateMatch[2]}.${dateMatch[3].padStart(2, '0')}` : '';
      const endDate = dateMatch ? `${dateMatch[4]}.${String(dateMatch[5]).padStart(2, '0')}` : '';

      // 保存上一段经历
      if (currentExp) {
        experience.push(currentExp);
        log('extractExperience', `✅ 工作经历: ${currentExp.company} - ${currentExp.position} (${currentExp.bullets.length} 条)`);
      }

      currentExp = { company, position, startDate, endDate, bullets: [] };
    } else if (currentExp && line.length > 5) {
      // 非 bullet 的描述行
      currentExp.bullets.push(line);
    }
  }

  // 保存最后一段经历
  if (currentExp) {
    experience.push(currentExp);
    log('extractExperience', `✅ 工作经历: ${currentExp.company} - ${currentExp.position} (${currentExp.bullets.length} 条)`);
  }

  if (experience.length === 0) {
    logWarn('extractExperience', '未能从工作经历章节中提取到结构化数据');
  }

  return experience;
}

// ============ 项目经历提取 ============

function extractProjects(sections: TextSection[]): ParsedResume['projects'] {
  log('extractProjects', '开始提取项目经历...');

  const projSection = sections.find((s) => s.title.match(/项目经历|项目经验|项目描述/));
  if (!projSection) {
    logWarn('extractProjects', '未找到项目经历章节');
    return [];
  }

  const projects: ParsedResume['projects'] = [];
  const lines = projSection.content.split('\n').map((l) => l.trim()).filter(Boolean);

  log('extractProjects', `项目经历章节共 ${lines.length} 行`);

  let currentProj: ParsedResume['projects'][0] | null = null;

  for (const line of lines) {
    if (line.match(/项目经历|项目经验/)) continue;

    // 跳过技术栈和描述行（由后续分支处理）
    if (line.startsWith('技术栈') || line.startsWith('描述') || line.startsWith('面向') || line.startsWith('企业')) {
      if (currentProj) {
        const techMatch = line.match(/(?:技术栈|技术|技能|工具)[：:]\s*(.+)/i);
        if (techMatch) {
          currentProj.tech = techMatch[1]
            .split(/[、,，·]/)
            .map((t) => t.trim())
            .filter(Boolean);
          log('extractProjects', `  技术栈: ${currentProj.tech.join(', ')}`);
        } else if (line.length > 10 && !currentProj.description) {
          currentProj.description = line;
        }
      }
      continue;
    }

    // 尝试匹配"项目名 - 角色  日期"格式的行（用 split 避免惰性量词问题）
    const dashParts = line.split(/\s*[–—\-·]\s*/);
    if (dashParts.length >= 2) {
      const name = dashParts[0].trim();
      const rest = dashParts.slice(1).join(' - ').trim();

      // 从 rest 中提取角色和日期
      const dateMatch = rest.match(/^(.+)\s+(\d{4})[.\-/](\d{1,2})\s*[-–—至到]\s*(\d{4})[.\-/](\d{1,2}|至今)/);
      const role = dateMatch ? dateMatch[1].trim() : rest.replace(/\s+\d{4}[.\-/].*$/, '').trim();
      const startDate = dateMatch ? `${dateMatch[2]}.${dateMatch[3].padStart(2, '0')}` : '';
      const endDate = dateMatch ? `${dateMatch[4]}.${String(dateMatch[5]).padStart(2, '0')}` : '';

      if (currentProj) {
        projects.push(currentProj);
        log('extractProjects', `✅ 项目: ${currentProj.name} - ${currentProj.role}`);
      }

      currentProj = { name, role, startDate, endDate, description: '', tech: [] };
    }
  }

  if (currentProj) {
    projects.push(currentProj);
    log('extractProjects', `✅ 项目: ${currentProj.name} - ${currentProj.role}`);
  }

  if (projects.length === 0) {
    logWarn('extractProjects', '未能从项目经历章节中提取到结构化数据');
  }

  return projects;
}

// ============ 技能提取 ============

function extractSkills(sections: TextSection[]): ParsedResume['skills'] {
  log('extractSkills', '开始提取技能清单...');

  const skillSection = sections.find((s) => s.title.match(/专业技能|技能清单|技能特长|技术技能|个人技能/));
  if (!skillSection) {
    logWarn('extractSkills', '未找到技能章节');
    return [];
  }

  // 获取技能章节中除标题外的内容
  const content = skillSection.content
    .replace(/专业技能|技能清单|技能特长|技术技能|个人技能/g, '')
    .trim();

  if (!content) {
    logWarn('extractSkills', '技能章节内容为空');
    return [];
  }

  // 按分隔符拆分技能项
  const skillNames = content
    .split(/[、,，·\n]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length < 30);

  const skills = skillNames.map((name) => ({
    name,
    level: 3, // 默认中等熟练度
  }));

  log('extractSkills', `✅ 提取 ${skills.length} 项技能:`, skills.map((s) => s.name));
  return skills;
}

// ============ 主入口 ============

export function extractResumeInfo(text: string): ParsedResume {
  const extractStart = performance.now();
  log('extractResumeInfo', `========== 开始信息提取，文本长度: ${text.length} ==========`);

  // 1. 分割章节
  const sections = splitIntoSections(text);

  // 2. 提取各模块
  const basic_info = extractBasicInfo(text, sections);
  const education = extractEducation(sections);
  const experience = extractExperience(sections);
  const projects = extractProjects(sections);
  const skills = extractSkills(sections);

  const extractEnd = performance.now();

  // 3. 汇总统计
  const result: ParsedResume = { basic_info, education, experience, projects, skills };

  log('extractResumeInfo', '========== 提取结果汇总 ==========');
  log('extractResumeInfo', `姓名: "${basic_info.name}" | 职位: "${basic_info.title}"`);
  log('extractResumeInfo', `电话: "${basic_info.phone}" | 邮箱: "${basic_info.email}" | 城市: "${basic_info.location}"`);
  log('extractResumeInfo', `简介: ${basic_info.summary.length} 字符`);
  log('extractResumeInfo', `教育经历: ${education.length} 条`);
  log('extractResumeInfo', `工作经历: ${experience.length} 条`);
  log('extractResumeInfo', `项目经历: ${projects.length} 条`);
  log('extractResumeInfo', `技能清单: ${skills.length} 项`);
  log('extractResumeInfo', `========== 提取完成，耗时 ${(extractEnd - extractStart).toFixed(0)}ms ==========`);

  return result;
}
