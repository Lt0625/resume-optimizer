import PDFDocument from 'pdfkit';
import { writeFileSync, createWriteStream } from 'fs';
import { join } from 'path';

// 简历数据
const resumeData = {
  basic_info: {
    name: '黎涛',
    title: '高级前端工程师',
    email: 'liming.dev@email.com',
    phone: '139-1234-5678',
    location: '北京',
    summary: '5年前端开发经验，专注于React技术栈，在大型SPA和企业级中后台系统有丰富经验。擅长性能优化和团队协作，曾主导多个核心项目并取得显著业务价值。',
  },
  education: [
    {
      school: '北京大学',
      degree: '本科',
      major: '计算机科学与技术',
      startDate: '2015.09',
      endDate: '2019.06',
      description: 'GPA 3.8/4.0，获校级一等奖学金2次，参与ACM竞赛获省级银奖',
    },
  ],
  experience: [
    {
      company: '字节跳动',
      position: '高级前端工程师',
      startDate: '2021.07',
      endDate: '至今',
      bullets: [
        '负责抖音创作者平台前端架构设计，采用微前端架构，服务50+业务线，研发效率提升40%',
        '主导前端监控系统建设，搭建Lighthouse自动化检测体系，核心页面性能提升35%',
        '设计并实现可视化搭建平台，支持拖拽式页面生成，月均生成页面2000+',
        '培养初中级工程师5人，建立前端知识分享机制，组织技术培训20+场',
      ],
    },
    {
      company: '阿里巴巴',
      position: '前端开发工程师',
      startDate: '2019.07',
      endDate: '2021.06',
      bullets: [
        '参与淘宝商家后台系统开发，负责订单管理和数据分析模块，支撑日均千万级订单处理',
        '封装通用组件库包含30+组件，在团队内推广使用，代码复用率达60%',
        '优化首屏加载策略，通过SSR和代码分割，页面加载时间从4s降至1.5s',
      ],
    },
  ],
  projects: [
    {
      name: '抖音创作者平台',
      role: '技术负责人',
      startDate: '2022.03',
      endDate: '2023.12',
      description: '面向抖音创作者的一站式服务平台，集成了视频管理、数据分析、收益变现等功能，日活用户500万+',
      tech: ['React', 'TypeScript', 'Vite', 'Ant Design Pro', 'Zustand', 'Webpack'],
    },
    {
      name: '前端性能监控平台',
      role: '核心开发',
      startDate: '2021.10',
      endDate: '2022.08',
      description: '企业级前端性能监控系统，支持LCP、FID、CLS等核心指标采集与告警，覆盖公司80%以上业务线',
      tech: ['Vue 3', 'TypeScript', 'Node.js', 'Elasticsearch', 'Grafana'],
    },
  ],
  skills: [
    { name: 'React / TypeScript', level: 5 },
    { name: 'Vue 3 / Pinia', level: 4 },
    { name: 'Node.js / Express', level: 4 },
    { name: 'Webpack / Vite', level: 5 },
    { name: '性能优化', level: 5 },
    { name: '微前端架构', level: 4 },
    { name: '团队管理', level: 3 },
  ],
};

function generatePDFResume() {
  const outputPath = join(process.cwd(), '黎涛_高级前端工程师.pdf');
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  const stream = createWriteStream(outputPath);
  
  doc.pipe(stream);

  // 基本信息
  doc.fontSize(24).font('Helvetica-Bold').text(resumeData.basic_info.name, { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(14).font('Helvetica').text(resumeData.basic_info.title, { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).text(
    `${resumeData.basic_info.phone}  ${resumeData.basic_info.email}  ${resumeData.basic_info.location}`,
    { align: 'center' }
  );
  doc.moveDown(0.5);
  doc.fontSize(10).text(resumeData.basic_info.summary, { align: 'center' });
  doc.moveDown();

  // 工作经历
  doc.fontSize(14).font('Helvetica-Bold').text('工作经历');
  doc.moveDown(0.3);
  
  resumeData.experience.forEach((exp) => {
    doc.fontSize(11).font('Helvetica-Bold').text(`${exp.company} - ${exp.position}`);
    doc.fontSize(9).font('Helvetica').text(`${exp.startDate} - ${exp.endDate}`);
    doc.moveDown(0.2);
    
    exp.bullets.forEach((bullet) => {
      doc.fontSize(9).text(`• ${bullet}`, { indent: 10 });
    });
    doc.moveDown(0.5);
  });

  // 项目经历
  doc.fontSize(14).font('Helvetica-Bold').text('项目经历');
  doc.moveDown(0.3);
  
  resumeData.projects.forEach((proj) => {
    doc.fontSize(11).font('Helvetica-Bold').text(`${proj.name} - ${proj.role}`);
    doc.fontSize(9).font('Helvetica').text(`${proj.startDate} - ${proj.endDate}`);
    doc.moveDown(0.2);
    doc.fontSize(9).text(proj.description, { indent: 10 });
    doc.fontSize(9).text(`技术栈：${proj.tech.join('、')}`, { indent: 10 });
    doc.moveDown(0.5);
  });

  // 教育经历
  doc.fontSize(14).font('Helvetica-Bold').text('教育经历');
  doc.moveDown(0.3);
  
  resumeData.education.forEach((edu) => {
    doc.fontSize(11).font('Helvetica-Bold').text(`${edu.school} - ${edu.degree} - ${edu.major}`);
    doc.fontSize(9).font('Helvetica').text(`${edu.startDate} - ${edu.endDate}`);
    doc.moveDown(0.2);
    doc.fontSize(9).text(edu.description, { indent: 10 });
    doc.moveDown(0.5);
  });

  // 专业技能
  doc.fontSize(14).font('Helvetica-Bold').text('专业技能');
  doc.moveDown(0.3);
  doc.fontSize(9).font('Helvetica').text(resumeData.skills.map((s) => s.name).join('、'));

  doc.end();
  console.log(`✓ PDF 简历已生成：${outputPath}`);
}

generatePDFResume();
