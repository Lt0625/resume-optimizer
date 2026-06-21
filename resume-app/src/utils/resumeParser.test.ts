/**
 * 简历解析器本地测试脚本
 * 使用 mock-resumes 目录下的模拟文件验证解析逻辑
 * 
 * 运行方式: cd resume-app && npx vitest run src/utils/resumeParser.test.ts --reporter=verbose
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import mammoth from 'mammoth';
import { extractResumeInfo } from './resumeExtractor';
import { detectFormat, validateFileSize } from './resumeParser';

const MOCK_DIR = join(process.cwd(), '..', 'mock-resumes');

// ============ 辅助函数 ============

function readTXT(filePath: string): string {
  return readFileSync(filePath, 'utf-8');
}

async function readDOCX(filePath: string): Promise<string> {
  const buffer = readFileSync(filePath);
  const result = await mammoth.convertToHtml({ buffer });
  // 将 HTML 转为纯文本（与 resumeParser.ts 中 htmlToText 逻辑一致）
  return result.value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<h[1-6][^>]*>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ============ 测试用例 ============

describe('简历解析器 - 格式检测', () => {
  it('应该正确识别 .txt 格式', () => {
    expect(detectFormat('resume.txt')).toBe('.txt');
  });

  it('应该正确识别 .docx 格式', () => {
    expect(detectFormat('resume.docx')).toBe('.docx');
  });

  it('应该正确识别 .pdf 格式', () => {
    expect(detectFormat('resume.pdf')).toBe('.pdf');
  });

  it('应该拒绝不支持的格式', () => {
    expect(detectFormat('resume.xlsx')).toBeNull();
    expect(detectFormat('resume.jpg')).toBeNull();
  });

  it('应该校验文件大小', () => {
    expect(validateFileSize(0).ok).toBe(false);
    expect(validateFileSize(1024).ok).toBe(true);
    expect(validateFileSize(6 * 1024 * 1024).ok).toBe(false);
  });
});

describe('简历解析器 - TXT 文件解析', () => {
  let text: string;

  beforeAll(() => {
    text = readTXT(join(MOCK_DIR, '黎涛_高级前端工程师.txt'));
  });

  it('应该成功读取 TXT 文件', () => {
    expect(text.length).toBeGreaterThan(100);
    console.log(`\n📄 TXT 文件读取成功，${text.length} 字符`);
  });

  it('应该正确提取基本信息', () => {
    const data = extractResumeInfo(text);

    console.log('\n========== TXT 解析结果 ==========');
    console.log('姓名:', data.basic_info.name);
    console.log('职位:', data.basic_info.title);
    console.log('电话:', data.basic_info.phone);
    console.log('邮箱:', data.basic_info.email);
    console.log('城市:', data.basic_info.location);
    console.log('简介长度:', data.basic_info.summary.length, '字符');

    expect(data.basic_info.name).toBe('黎涛');
    expect(data.basic_info.title).toBe('高级前端工程师');
    expect(data.basic_info.phone).toBe('139-1234-5678');
    expect(data.basic_info.email).toBe('liming.dev@email.com');
    expect(data.basic_info.location).toBe('北京');
  });

  it('应该正确提取工作经历', () => {
    const data = extractResumeInfo(text);

    console.log('\n工作经历详情:');
    data.experience.forEach((exp, i) => {
      console.log(`  ${i + 1}. ${exp.company} - ${exp.position} (${exp.bullets.length} 条)`);
    });

    expect(data.experience.length).toBeGreaterThanOrEqual(2);

    const byteDance = data.experience.find((e) => e.company.includes('字节'));
    expect(byteDance).toBeDefined();
    expect(byteDance!.position).toBe('高级前端工程师');
    expect(byteDance!.bullets.length).toBeGreaterThan(0);

    const alibaba = data.experience.find((e) => e.company.includes('阿里'));
    expect(alibaba).toBeDefined();
    expect(alibaba!.position).toBe('前端开发工程师');
  });

  it('应该正确提取项目经历和技术栈', () => {
    const data = extractResumeInfo(text);

    console.log('\n项目经历详情:');
    data.projects.forEach((proj, i) => {
      console.log(`  ${i + 1}. ${proj.name} - ${proj.role}`);
      console.log(`     技术栈: ${proj.tech.join(', ')}`);
    });

    expect(data.projects.length).toBeGreaterThanOrEqual(2);

    const douyin = data.projects.find((p) => p.name.includes('抖音'));
    expect(douyin).toBeDefined();
    expect(douyin!.role).toBe('技术负责人');
    expect(douyin!.tech).toContain('React');
    expect(douyin!.tech).toContain('TypeScript');
  });

  it('应该正确提取教育经历', () => {
    const data = extractResumeInfo(text);

    console.log('\n教育经历详情:');
    data.education.forEach((edu, i) => {
      console.log(`  ${i + 1}. ${edu.school} - ${edu.degree} - ${edu.major}`);
    });

    expect(data.education.length).toBeGreaterThanOrEqual(1);

    const pku = data.education.find((e) => e.school.includes('北京'));
    expect(pku).toBeDefined();
    expect(pku!.degree).toBe('本科');
    expect(pku!.major).toBe('计算机科学与技术');
  });

  it('应该正确提取技能清单', () => {
    const data = extractResumeInfo(text);

    console.log('\n技能清单:');
    data.skills.forEach((skill, i) => {
      console.log(`  ${i + 1}. ${skill.name} (熟练度: ${skill.level})`);
    });

    expect(data.skills.length).toBeGreaterThan(0);

    const reactSkill = data.skills.find((s) => s.name.includes('React'));
    expect(reactSkill).toBeDefined();
  });
});

describe('简历解析器 - Word 文件解析', () => {
  let text: string;

  beforeAll(async () => {
    text = await readDOCX(join(MOCK_DIR, '黎涛_高级前端工程师.docx'));
  });

  it('应该成功解析 Word 文件', () => {
    expect(text.length).toBeGreaterThan(100);
    console.log(`\n📄 Word 文件解析成功，${text.length} 字符`);
  });

  it('应该从 Word 中提取基本信息', () => {
    const data = extractResumeInfo(text);

    console.log('\n========== Word 解析结果 ==========');
    console.log('姓名:', data.basic_info.name);
    console.log('职位:', data.basic_info.title);
    console.log('电话:', data.basic_info.phone);
    console.log('邮箱:', data.basic_info.email);
    console.log('城市:', data.basic_info.location);
    console.log('教育经历:', data.education.length, '条');
    console.log('工作经历:', data.experience.length, '条');
    console.log('项目经历:', data.projects.length, '条');
    console.log('技能清单:', data.skills.length, '项');

    expect(data.basic_info.name).toBe('黎涛');
    expect(data.basic_info.title).toBe('高级前端工程师');
  });

  it('应该从 Word 中提取工作经历', () => {
    const data = extractResumeInfo(text);
    expect(data.experience.length).toBeGreaterThanOrEqual(1);

    const byteDance = data.experience.find((e) => e.company.includes('字节'));
    if (byteDance) {
      console.log(`\n  Word 工作经历: ${byteDance.company} - ${byteDance.position} (${byteDance.bullets.length} 条)`);
    }
  });
});

describe('简历解析器 - PDF 文件解析', () => {
  it('应该能读取 PDF 文件（文本提取需 pdfjs）', () => {
    const filePath = join(MOCK_DIR, '黎涛_高级前端工程师.pdf');
    const buffer = readFileSync(filePath);
    expect(buffer.length).toBeGreaterThan(0);
    console.log(`\n📄 PDF 文件大小: ${(buffer.length / 1024).toFixed(1)} KB`);
    // 注：PDF 文本提取依赖 pdfjs-dist，在 Node.js 中需要额外配置
    // 此处仅验证文件可读性，完整解析在浏览器环境中测试
  });
});

describe('简历解析器 - 异常处理', () => {
  it('应该拒绝不支持的文件格式', () => {
    expect(detectFormat('resume.xlsx')).toBeNull();
    expect(detectFormat('resume.jpg')).toBeNull();
    expect(detectFormat('resume.pptx')).toBeNull();
    console.log('\n✅ 正确识别不支持的格式');
  });

  it('应该拒绝空文件', () => {
    const result = validateFileSize(0);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('文件为空');
    console.log('✅ 正确拒绝空文件');
  });

  it('应该拒绝超大文件', () => {
    const result = validateFileSize(10 * 1024 * 1024);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('文件过大');
    console.log('✅ 正确拒绝超大文件');
  });

  it('应该处理空文本提取', () => {
    const data = extractResumeInfo('');
    expect(data.basic_info.name).toBe('');
    expect(data.experience.length).toBe(0);
    console.log('✅ 正确处理空文本');
  });

  it('应该处理无结构文本', () => {
    const data = extractResumeInfo('这是一段没有结构的普通文本，没有任何简历信息。');
    // 不应崩溃，返回空数据
    expect(data).toBeDefined();
    console.log('✅ 正确处理无结构文本');
  });
});
