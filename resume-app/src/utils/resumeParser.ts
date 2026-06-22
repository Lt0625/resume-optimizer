/**
 * 简历文件解析器 - 支持 PDF / Word(.docx) / TXT 格式
 * 每个函数均包含详细日志输出，便于排查解析问题
 */

// ============ 类型定义 ============

export interface ParsedResume {
  basic_info: {
    name: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
  };
  education: {
    school: string;
    degree: string;
    major: string;
    startDate: string;
    endDate: string;
    description: string;
  }[];
  experience: {
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    bullets: string[];
  }[];
  projects: {
    name: string;
    role: string;
    startDate: string;
    endDate: string;
    description: string;
    tech: string[];
  }[];
  skills: {
    name: string;
    level: number;
  }[];
}

export interface ParseResult {
  success: boolean;
  format: string;
  textLength: number;
  data: ParsedResume | null;
  errors: string[];
  warnings: string[];
  timing: {
    parse: number;
    extract: number;
    total: number;
  };
}

// ============ 日志工具 ============

function log(tag: string, msg: string, data?: unknown) {
  const prefix = `[ResumeParser][${tag}]`;
  if (data !== undefined) {
    console.log(`${prefix} ${msg}`, data);
  } else {
    console.log(`${prefix} ${msg}`);
  }
}

function logWarn(tag: string, msg: string) {
  console.warn(`[ResumeParser][${tag}] ⚠️ ${msg}`);
}

function logError(tag: string, msg: string, err?: unknown) {
  console.error(`[ResumeParser][${tag}] ❌ ${msg}`, err ?? '');
}

// ============ 格式检测 ============

const SUPPORTED_FORMATS = ['.pdf', '.docx', '.txt'] as const;
type SupportedFormat = (typeof SUPPORTED_FORMATS)[number];

export function detectFormat(filename: string): SupportedFormat | null {
  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  log('detectFormat', `检测文件扩展名: "${ext}"`);
  if (SUPPORTED_FORMATS.includes(ext as SupportedFormat)) {
    log('detectFormat', `✅ 识别为 ${ext} 格式`);
    return ext as SupportedFormat;
  }
  logWarn('detectFormat', `❌ 不支持的格式: "${ext}"，仅支持 ${SUPPORTED_FORMATS.join(', ')}`);
  return null;
}

// ============ 文件大小校验 ============

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function validateFileSize(size: number): { ok: boolean; error?: string } {
  log('validateFileSize', `文件大小: ${(size / 1024).toFixed(1)} KB`);
  if (size === 0) {
    return { ok: false, error: '文件为空，请检查文件是否损坏' };
  }
  if (size > MAX_FILE_SIZE) {
    return { ok: false, error: `文件过大（${(size / 1024 / 1024).toFixed(1)}MB），请上传 5MB 以内的文件` };
  }
  return { ok: true };
}

// ============ 文件内容解析 ============

/**
 * 解析 TXT 文件
 */
export async function parseTXT(file: File): Promise<string> {
  log('parseTXT', `开始解析 TXT 文件: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      log('parseTXT', `✅ TXT 解析成功，文本长度: ${text.length} 字符`);
      resolve(text);
    };
    reader.onerror = () => {
      logError('parseTXT', 'TXT 文件读取失败');
      reject(new Error('TXT 文件读取失败，请检查文件是否损坏'));
    };
    reader.readAsText(file, 'UTF-8');
  });
}

/**
 * 解析 Word(.docx) 文件
 */
export async function parseWord(file: File): Promise<string> {
  log('parseWord', `开始解析 Word 文件: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
  try {
    const mammoth = (await import('mammoth')).default;
    const arrayBuffer = await file.arrayBuffer();
    log('parseWord', '文件已转为 ArrayBuffer，开始调用 mammoth 解析...');

    const result = await mammoth.convertToHtml({ arrayBuffer });
    const html = result.value;
    log('parseWord', `mammoth 转换完成，HTML 长度: ${html.length}`);

    if (result.messages.length > 0) {
      log('parseWord', `mammoth 转换消息 (${result.messages.length} 条):`, result.messages);
    }

    // 将 HTML 转为纯文本
    const text = htmlToText(html);
    log('parseWord', `✅ Word 解析成功，提取文本长度: ${text.length} 字符`);
    return text;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logError('parseWord', `Word 解析失败: ${msg}`);
    if (msg.includes('not a valid docx') || msg.includes('unzip')) {
      throw new Error('文件不是有效的 .docx 格式，请确认文件未损坏且为 Office 2007+ 格式', { cause: err });
    }
    throw new Error(`Word 文件解析失败: ${msg}`, { cause: err });
  }
}

/**
 * 解析 PDF 文件
 */
export async function parsePDF(file: File): Promise<string> {
  log('parsePDF', `开始解析 PDF 文件: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
  try {
    const pdfjsLib = await import('pdfjs-dist');
    const arrayBuffer = await file.arrayBuffer();
    log('parsePDF', '文件已转为 ArrayBuffer，开始加载 PDF...');

    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    log('parsePDF', `PDF 加载成功，共 ${pdf.numPages} 页`);

    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      log('parsePDF', `正在解析第 ${i}/${pdf.numPages} 页...`);
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: { str: string }) => item.str)
        .join(' ');
      fullText += pageText + '\n\n';
      log('parsePDF', `第 ${i} 页提取 ${textContent.items.length} 个文本项，${pageText.length} 字符`);
    }

    log('parsePDF', `✅ PDF 解析成功，总文本长度: ${fullText.length} 字符`);
    return fullText.trim();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logError('parsePDF', `PDF 解析失败: ${msg}`);
    if (msg.includes('Invalid PDF') || msg.includes('corrupt')) {
      throw new Error('PDF 文件已损坏或格式无效，请重新导出后上传', { cause: err });
    }
    throw new Error(`PDF 文件解析失败: ${msg}`, { cause: err });
  }
}

// ============ HTML 转纯文本 ============

function htmlToText(html: string): string {
  // 将 <br>、<p>、<li>、<h1-h6> 替换为换行
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<h[1-6][^>]*>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, '') // 移除剩余 HTML 标签
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n') // 合并多余空行
    .trim();
  return text;
}

// ============ 统一解析入口 ============

export async function parseResumeFile(file: File): Promise<{ text: string; format: string }> {
  log('parseResumeFile', `========== 开始解析文件: ${file.name} ==========`);

  // 1. 格式检测
  const format = detectFormat(file.name);
  if (!format) {
    throw new Error(`不支持的文件格式，仅支持 ${SUPPORTED_FORMATS.join('、')} 文件`);
  }

  // 2. 文件大小校验
  const sizeCheck = validateFileSize(file.size);
  if (!sizeCheck.ok) {
    throw new Error(sizeCheck.error!);
  }

  // 3. 根据格式解析
  let text = '';
  const parseStart = performance.now();
  try {
    switch (format) {
      case '.txt':
        text = await parseTXT(file);
        break;
      case '.docx':
        text = await parseWord(file);
        break;
      case '.pdf':
        text = await parsePDF(file);
        break;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(msg, { cause: err });
  }
  const parseEnd = performance.now();

  if (!text.trim()) {
    throw new Error('文件解析成功但未提取到任何文本内容，文件可能为空或为纯图片 PDF');
  }

  log('parseResumeFile', `========== 解析完成: ${text.length} 字符, 耗时 ${(parseEnd - parseStart).toFixed(0)}ms ==========`);

  return { text, format };
}
