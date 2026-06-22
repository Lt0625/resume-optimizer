import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText, Sparkles, Wand2, ArrowRight, Palette, Layout, Lightbulb, Wrench, Plus,
  Layers, Search,
} from 'lucide-react';
import { useResume } from '../store/useResume';
import { ResumePreview } from '../components/ResumePreview';
import { CreateResumeDialog } from '../components/CreateResumeDialog';
import { ResumeManagerPanel } from '../components/ResumeManagerPanel';
import { RESUME_CATEGORIES, getCategoryColor } from '../types/resume';
import type { Resume, TemplateId } from '../types/resume';
import { defaultResume } from '../utils/defaultResume';

const TEMPLATE_OPTIONS = [
  { id: 'classic', label: '经典', desc: '深蓝标题 + 项目符号，专业稳重', color: '#1e40af' },
  { id: 'minimal', label: '简约', desc: '居中对称排版，留白充足', color: '#374151' },
  { id: 'creative', label: '创意', desc: '彩色顶部栏 + 标签化技能', color: '#059669' },
  { id: 'tech-blue', label: '技术·蓝', desc: '左侧技能侧栏，双栏布局', color: '#2563eb' },
  { id: 'executive', label: '睿智·高管', desc: '成果导向，大标题简洁大气', color: '#1e293b' },
] as const;

const TEMPLATE_LABELS: Record<TemplateId, string> = {
  classic: '经典',
  minimal: '简约',
  creative: '创意',
  'tech-blue': '技术·蓝',
  executive: '睿智·高管',
};

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 30) return `${days}天前`;
  return new Date(timestamp).toLocaleDateString('zh-CN');
}

export default function HomePage() {
  const { resume, collection } = useResume();
  const navigate = useNavigate();
  const [previewTemplate, setPreviewTemplate] = useState<string>(resume.template);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showManager, setShowManager] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('全部');

  // 首页模板预览使用固定 Demo 数据，不修改用户实际简历
  const demoResume: Resume = useMemo(
    () => ({ ...defaultResume, template: previewTemplate as TemplateId }),
    [previewTemplate],
  );

  const resumeList: Resume[] = Object.values(collection.resumes).sort((a, b) => b.updatedAt - a.updatedAt);

  // 分类筛选
  const categories = useMemo(() => {
    const set = new Set<string>();
    resumeList.forEach((r) => set.add(r.category || '未分类'));
    return ['全部', ...Array.from(set)];
  }, [resumeList]);

  const filteredResumes = activeCategory === '全部'
    ? resumeList
    : resumeList.filter((r) => (r.category || '未分类') === activeCategory);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Nav */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText size={22} className="text-blue-600" />
            <span className="font-bold text-lg text-gray-800">自动简历</span>
          </div>
          <div className="text-sm text-gray-500 hidden md:block">纯前端 · 零依赖 · 本地存储</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowManager(true)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:border-blue-400 hover:text-blue-600 transition-colors font-medium"
            >
              <Layers size={16} />
              简历管理
            </button>
            <Link
              to="/editor"
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors font-medium shadow-sm"
            >
              进入编辑器
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-6">
          <Sparkles size={14} />
          5 分钟做出一份专业简历
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
          让你的简历
          <span className="text-blue-600">一眼被看见</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
          所见即所得的在线编辑器 · 智能调整排版 · 项目描述实时评分 ·
          一键导出 PDF，零门槛做出可投递的专业简历
        </p>
        <div className="flex flex-wrap gap-3 justify-center mb-6">
          <Link
            to="/editor"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl inline-flex items-center gap-2"
          >
            立即开始制作
            <ArrowRight size={18} />
          </Link>
          <a
            href="#features"
            className="px-6 py-3 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors border border-gray-200 inline-flex items-center gap-2"
          >
            了解功能
          </a>
        </div>
      </section>

      {/* 我的简历 — 更突出的管理区域 */}
      <section className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* 标题栏 */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <Layers size={18} className="text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">我的简历</h2>
                <p className="text-xs text-gray-500">共 {resumeList.length} 份简历</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowManager(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 border border-gray-300 rounded-md hover:border-blue-400 hover:text-blue-600 transition-colors"
              >
                <Search size={14} />
                管理全部
              </button>
              <button
                onClick={() => setShowCreateDialog(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                <Plus size={16} />
                新建简历
              </button>
            </div>
          </div>

          {/* 分类筛选 */}
          {resumeList.length > 0 && categories.length > 2 && (
            <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-50 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 text-sm rounded-full transition-all whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* 简历卡片列表 */}
          <div className="p-6">
            {resumeList.length === 0 ? (
              <div className="text-center py-12">
                <FileText size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 mb-4">还没有简历，点击"新建简历"开始创建</p>
                <button
                  onClick={() => setShowCreateDialog(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors font-medium"
                >
                  <Plus size={16} />
                  新建第一份简历
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredResumes.map((r) => (
                  <Link
                    key={r.id}
                    to={`/editor/${r.id}`}
                    className="block bg-white rounded-xl p-5 border-2 border-gray-100 hover:border-blue-300 hover:shadow-md transition-all group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-gray-800 truncate group-hover:text-blue-600 transition-colors">
                        {r.title}
                      </h3>
                      {r.id === collection.activeId && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full shrink-0 ml-2">
                          编辑中
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${getCategoryColor(r.category || '未分类')}`}>
                        {r.category || '未分类'}
                      </span>
                      <span className="px-1.5 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
                        {TEMPLATE_LABELS[r.template] ?? r.template}
                      </span>
                    </div>
                    {r.basic_info.name && (
                      <p className="text-xs text-gray-400 truncate mb-1">
                        {r.basic_info.name}{r.basic_info.title && ` · ${r.basic_info.title}`}
                      </p>
                    )}
                    <p className="text-xs text-gray-400">
                      更新于 {formatRelativeTime(r.updatedAt)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-5">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
              <Layout size={20} className="text-blue-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">自动排版</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              根据内容长度自动调节字号、行距、段落间距，内容多少都能紧凑或舒展地呈现于一页 A4 纸。
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center mb-4">
              <Lightbulb size={20} className="text-amber-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">项目描述评分</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              每条项目描述实时评分，检测动词开头、量化数据、段落长度，给出可操作的改写方向，让每一条成果都有分量。
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center mb-4">
              <Palette size={20} className="text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">5 套模板 + 主题色</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              经典 / 简约 / 创意 / 技术·蓝 / 睿智·高管 5 套模板，搭配 6 种主题色、衬线/无衬线字体，拖放模块顺序，做出你的专属风格。
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-rose-100 flex items-center justify-center mb-4">
              <Wand2 size={20} className="text-rose-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">1 英寸头像裁剪</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              上传图片后自由裁剪 1:1 正方形，导出为 300×300 像素高清头像，自动保存到本地。
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center mb-4">
              <FileText size={20} className="text-violet-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">一键导出 PDF</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              浏览器原生打印到 PDF，中文字体零乱码风险，A4 比例严格一致，所见即所导出。
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center mb-4">
              <Wrench size={20} className="text-sky-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">本地存储 · 无需注册</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              内容仅保存在你的浏览器，不上传服务器，隐私无忧；5 秒防抖自动保存，刷新不丢失。
            </p>
          </div>
        </div>
      </section>

      {/* 模板预览 */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">选择一个模板开始</h2>
        <p className="text-sm text-gray-500 text-center mb-8">所有模板都支持自定义主题色、字体与模块顺序</p>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {TEMPLATE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setPreviewTemplate(opt.id)}
              className={`px-4 py-2 rounded-lg border transition-all text-sm font-medium ${
                previewTemplate === opt.id
                  ? 'bg-white border-gray-800 text-gray-900 shadow-md'
                  : 'bg-white/60 border-gray-200 text-gray-600 hover:border-gray-400'
              }`}
            >
              <span
                className="inline-block w-2.5 h-2.5 rounded-full mr-2 align-middle"
                style={{ background: opt.color }}
              />
              {opt.label} · {opt.desc}
            </button>
          ))}
        </div>

        <div className="flex justify-center bg-slate-200/50 rounded-2xl p-6 shadow-inner overflow-x-auto">
          <div className="scale-[0.7] md:scale-[0.78] origin-top">
            <ResumePreview externalResume={demoResume} previewOnly />
          </div>
        </div>

        <div className="text-center mt-8">
          <Link
            to="/editor"
            className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg inline-flex items-center gap-2"
          >
            进入编辑器开始制作
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* 三步流程 */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-8">三步完成一份简历</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { step: '01', title: '填写信息', desc: '按模板提示填写基本信息、工作/项目经历、技能清单' },
            { step: '02', title: '预览优化', desc: '系统自动排版；根据评分提示优化项目描述到 80 分以上' },
            { step: '03', title: '导出 PDF', desc: '点击"导出 PDF"，选择"另存为 PDF"，一份简历即刻完成' },
          ].map((item) => (
            <div key={item.step} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 relative">
              <div className="text-4xl font-bold text-blue-100 mb-2">{item.step}</div>
              <h3 className="text-lg font-bold text-gray-800 mb-1 -mt-10 relative">{item.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed mt-2">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-gray-200 mt-12 bg-white/60">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          ✨ 纯前端工具 · 数据仅保存在你的浏览器 · 免费使用
        </div>
      </footer>

      {showCreateDialog && (
        <CreateResumeDialog
          onClose={() => setShowCreateDialog(false)}
          onCreated={(id) => {
            setShowCreateDialog(false);
            navigate(`/editor/${id}`);
          }}
        />
      )}
      {showManager && (
        <ResumeManagerPanel onClose={() => setShowManager(false)} />
      )}
    </div>
  );
}
