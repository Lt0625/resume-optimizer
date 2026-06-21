import type { Resume, ExperienceItem, ProjectItem } from '../types/resume';

interface TemplateProps {
  resume: Resume;
  color: string;
}

function renderStars(level: number): string {
  return '★★★★★'.slice(0, level) + '☆☆☆☆☆'.slice(0, 5 - level);
}

function Avatar({ resume, widthPx = 94, heightPx = 132 }: { resume: Resume; widthPx?: number; heightPx?: number }) {
  if (!resume.showAvatar) return null;
  const shapeClass = resume.avatarShape === 'circle' ? 'rounded-full' : 'rounded-sm';
  if (resume.basic_info.avatar) {
    return (
      <img
        src={resume.basic_info.avatar}
        alt={resume.basic_info.name}
        style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
        className={`${shapeClass} object-cover border border-gray-200 shadow-sm shrink-0`}
      />
    );
  }
  return (
    <div
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        background: resume.themeColor,
        color: 'white',
      }}
      className={`${shapeClass} flex items-center justify-center font-bold text-2xl shrink-0 shadow-sm border border-gray-200`}
    >
      {resume.basic_info.name?.[0] || '?'}
    </div>
  );
}

function SectionTitle({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <h2 style={{ color }} className="font-bold uppercase tracking-wider text-sm mb-2 border-b pb-1">
      {children}
    </h2>
  );
}

export function ClassicTemplate({ resume, color }: TemplateProps) {
  const sections: Record<string, React.ReactNode> = {};

  sections.education = resume.education.length > 0 && (
    <div className="resume-section">
      <SectionTitle color={color}>教育经历</SectionTitle>
      {resume.education.map((e) => (
        <div key={e.id} className="mb-2">
          <div className="flex justify-between">
            <div className="font-semibold">
              {e.school}
              {e.degree && <span className="text-gray-700"> · {e.degree}</span>}
              {e.major && <span className="text-gray-700"> · {e.major}</span>}
            </div>
            <div className="text-sm text-gray-600 tabular-nums">
              {e.startDate} {e.endDate ? `— ${e.endDate}` : ''}
            </div>
          </div>
          {e.description && <p className="text-sm mt-0.5">{e.description}</p>}
        </div>
      ))}
    </div>
  );

  sections.experience = resume.experience.length > 0 && (
    <div className="resume-section">
      <SectionTitle color={color}>工作经历</SectionTitle>
      {resume.experience.map((exp: ExperienceItem) => (
        <div key={exp.id} className="mb-3">
          <div className="flex justify-between">
            <div>
              <div className="font-semibold">{exp.company}</div>
              <div className="text-sm text-gray-600">{exp.position}</div>
            </div>
            <div className="text-sm text-gray-600 tabular-nums text-right">
              {exp.startDate} {exp.endDate ? `— ${exp.endDate}` : ''}
            </div>
          </div>
          {exp.bullets.filter(Boolean).length > 0 && (
            <ul className="mt-1 list-disc pl-5 text-sm space-y-0.5">
              {exp.bullets
                .filter((b) => b && b.trim())
                .map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );

  sections.projects = resume.projects.length > 0 && (
    <div className="resume-section">
      <SectionTitle color={color}>项目经历</SectionTitle>
      {resume.projects.map((prj: ProjectItem) => (
        <div key={prj.id} className="mb-3">
          <div className="flex justify-between">
            <div>
              <div className="font-semibold">
                {prj.name}
                {prj.role && <span className="text-gray-700 text-sm"> · {prj.role}</span>}
              </div>
              {prj.tech.filter(Boolean).length > 0 && (
                <div className="text-xs text-gray-600 mt-0.5">
                  技术栈：{prj.tech.filter(Boolean).join(' / ')}
                </div>
              )}
            </div>
            <div className="text-sm text-gray-600 tabular-nums text-right">
              {prj.startDate} {prj.endDate ? `— ${prj.endDate}` : ''}
            </div>
          </div>
          {prj.description && <p className="text-sm mt-1">{prj.description}</p>}
        </div>
      ))}
    </div>
  );

  sections.skills = resume.skills.length > 0 && (
    <div className="resume-section">
      <SectionTitle color={color}>专业技能</SectionTitle>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {resume.skills.map((s) => (
          <div key={s.id} className="flex items-center gap-1">
            <span className="font-medium">{s.name}</span>
            <span style={{ color }} className="text-xs tracking-tight">
              {renderStars(s.level)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-start gap-5 mb-4">
        <Avatar resume={resume} />
        <div className="flex-1">
          <h1 style={{ color }} className="text-2xl font-bold mb-1">
            {resume.basic_info.name || '你的姓名'}
          </h1>
          {resume.basic_info.title && (
            <p className="text-base font-medium text-gray-700 mb-2">{resume.basic_info.title}</p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
            {resume.basic_info.phone && <span>{resume.basic_info.phone}</span>}
            {resume.basic_info.email && <span>{resume.basic_info.email}</span>}
            {resume.basic_info.location && <span>{resume.basic_info.location}</span>}
          </div>
          {resume.basic_info.summary && (
            <p className="text-sm text-gray-700 mt-2 leading-relaxed">{resume.basic_info.summary}</p>
          )}
        </div>
      </div>

      {resume.moduleOrder.map((mod) => (
        <div key={mod}>{sections[mod]}</div>
      ))}
    </div>
  );
}

export function MinimalTemplate({ resume }: TemplateProps) {
  const sections: Record<string, React.ReactNode> = {};

  sections.education = resume.education.length > 0 && (
    <div className="resume-section">
      <h2 className="text-base font-semibold mb-2 text-gray-800">教育经历</h2>
      {resume.education.map((e) => (
        <div key={e.id} className="mb-2">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{e.school}</span>
            <span className="text-gray-500 tabular-nums">
              {e.startDate} {e.endDate ? `— ${e.endDate}` : ''}
            </span>
          </div>
          <div className="text-sm text-gray-600">
            {[e.degree, e.major].filter(Boolean).join(' · ')}
          </div>
          {e.description && <p className="text-sm text-gray-700 mt-1">{e.description}</p>}
        </div>
      ))}
    </div>
  );

  sections.experience = resume.experience.length > 0 && (
    <div className="resume-section">
      <h2 className="text-base font-semibold mb-2 text-gray-800">工作经历</h2>
      {resume.experience.map((exp) => (
        <div key={exp.id} className="mb-3">
          <div className="flex justify-between">
            <div>
              <div className="font-medium text-sm">{exp.company}</div>
              <div className="text-xs text-gray-600">{exp.position}</div>
            </div>
            <div className="text-xs text-gray-500 tabular-nums text-right">
              {exp.startDate} {exp.endDate ? `— ${exp.endDate}` : ''}
            </div>
          </div>
          {exp.bullets.filter(Boolean).length > 0 && (
            <ul className="mt-1 list-none pl-0 text-sm space-y-0.5 text-gray-700">
              {exp.bullets
                .filter((b) => b && b.trim())
                .map((b, i) => (
                  <li key={i} className="relative pl-4 before:content-['—'] before:absolute before:left-0 before:text-gray-400">
                    {b}
                  </li>
                ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );

  sections.projects = resume.projects.length > 0 && (
    <div className="resume-section">
      <h2 className="text-base font-semibold mb-2 text-gray-800">项目经历</h2>
      {resume.projects.map((prj) => (
        <div key={prj.id} className="mb-3">
          <div className="flex justify-between">
            <div>
              <div className="font-medium text-sm">
                {prj.name}
                {prj.role && <span className="text-gray-600 text-xs"> · {prj.role}</span>}
              </div>
              {prj.tech.filter(Boolean).length > 0 && (
                <div className="text-xs text-gray-500">
                  {prj.tech.filter(Boolean).join(' · ')}
                </div>
              )}
            </div>
            <div className="text-xs text-gray-500 tabular-nums text-right">
              {prj.startDate} {prj.endDate ? `— ${prj.endDate}` : ''}
            </div>
          </div>
          {prj.description && <p className="text-sm text-gray-700 mt-1">{prj.description}</p>}
        </div>
      ))}
    </div>
  );

  sections.skills = resume.skills.length > 0 && (
    <div className="resume-section">
      <h2 className="text-base font-semibold mb-2 text-gray-800">专业技能</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-700">
        {resume.skills.map((s) => (
          <div key={s.id}>
            <span className="font-medium">{s.name}</span>
            <span className="text-gray-500"> · {renderStars(s.level)}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="text-center">
      {/* Header */}
      <div className="mb-5 pb-4 border-b border-gray-200">
        <div className="flex justify-center mb-3">
          <Avatar resume={resume} widthPx={78} heightPx={110} />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-1">
          {resume.basic_info.name || '你的姓名'}
        </h1>
        {resume.basic_info.title && <p className="text-base text-gray-600 mb-2">{resume.basic_info.title}</p>}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-gray-600">
          {resume.basic_info.phone && <span>{resume.basic_info.phone}</span>}
          {resume.basic_info.email && <span>{resume.basic_info.email}</span>}
          {resume.basic_info.location && <span>{resume.basic_info.location}</span>}
        </div>
        {resume.basic_info.summary && (
          <p className="text-sm text-gray-700 mt-3 leading-relaxed max-w-xl mx-auto">
            {resume.basic_info.summary}
          </p>
        )}
      </div>
      <div className="text-left">
        {resume.moduleOrder.map((mod) => (
          <div key={mod}>{sections[mod]}</div>
        ))}
      </div>
    </div>
  );
}

export function CreativeTemplate({ resume, color }: TemplateProps) {
  const sections: Record<string, React.ReactNode> = {};

  sections.education = resume.education.length > 0 && (
    <div className="resume-section">
      <h2 className="font-bold mb-2 text-base" style={{ color }}>
        ▎教育经历
      </h2>
      {resume.education.map((e) => (
        <div key={e.id} className="mb-2">
          <div className="flex justify-between">
            <span className="font-semibold text-sm">{e.school}</span>
            <span className="text-xs text-gray-500 tabular-nums">
              {e.startDate} {e.endDate ? `— ${e.endDate}` : ''}
            </span>
          </div>
          <div className="text-xs text-gray-600">{[e.degree, e.major].filter(Boolean).join(' · ')}</div>
          {e.description && <p className="text-xs text-gray-700 mt-0.5">{e.description}</p>}
        </div>
      ))}
    </div>
  );

  sections.experience = resume.experience.length > 0 && (
    <div className="resume-section">
      <h2 className="font-bold mb-2 text-base" style={{ color }}>
        ▎工作经历
      </h2>
      {resume.experience.map((exp) => (
        <div key={exp.id} className="mb-3">
          <div className="flex justify-between items-start">
            <div>
              <div className="font-semibold text-sm">{exp.company}</div>
              <div className="text-xs text-gray-600">{exp.position}</div>
            </div>
            <div className="text-xs text-gray-500 tabular-nums text-right">
              {exp.startDate} {exp.endDate ? `— ${exp.endDate}` : ''}
            </div>
          </div>
          {exp.bullets.filter(Boolean).length > 0 && (
            <ul className="mt-1 list-none pl-0 text-xs space-y-0.5 text-gray-700">
              {exp.bullets
                .filter((b) => b && b.trim())
                .map((b, i) => (
                  <li key={i} className="relative pl-4">
                    <span style={{ color }} className="absolute left-0 top-0 font-bold">
                      »
                    </span>
                    {b}
                  </li>
                ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );

  sections.projects = resume.projects.length > 0 && (
    <div className="resume-section">
      <h2 className="font-bold mb-2 text-base" style={{ color }}>
        ▎项目经历
      </h2>
      {resume.projects.map((prj) => (
        <div key={prj.id} className="mb-3">
          <div className="flex justify-between items-start">
            <div>
              <div className="font-semibold text-sm">{prj.name}</div>
              {prj.role && <div className="text-xs text-gray-600">{prj.role}</div>}
            </div>
            <div className="text-xs text-gray-500 tabular-nums text-right">
              {prj.startDate} {prj.endDate ? `— ${prj.endDate}` : ''}
            </div>
          </div>
          {prj.description && <p className="text-xs text-gray-700 mt-1">{prj.description}</p>}
          {prj.tech.filter(Boolean).length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {prj.tech
                .filter(Boolean)
                .map((t, i) => (
                  <span
                    key={i}
                    className="text-xs px-1.5 py-0.5 rounded text-white"
                    style={{ background: color }}
                  >
                    {t}
                  </span>
                ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  sections.skills = resume.skills.length > 0 && (
    <div className="resume-section">
      <h2 className="font-bold mb-2 text-base" style={{ color }}>
        ▎专业技能
      </h2>
      <div className="flex flex-wrap gap-1.5">
        {resume.skills.map((s) => (
          <span
            key={s.id}
            className="text-xs px-2 py-0.5 rounded-full text-white"
            style={{
              background: color,
              opacity: 0.55 + s.level * 0.09,
            }}
          >
            {s.name}
            <span className="ml-1 opacity-80">{'★'.repeat(s.level)}</span>
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      {/* Header - Creative color bar */}
      <div
        className="rounded-lg p-4 mb-4 text-white"
        style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)` }}
      >
        <div className="flex items-center gap-4">
          <Avatar resume={resume} widthPx={88} heightPx={124} />
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{resume.basic_info.name || '你的姓名'}</h1>
            {resume.basic_info.title && <p className="text-base opacity-90 mt-0.5">{resume.basic_info.title}</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm opacity-90 mt-2">
              {resume.basic_info.phone && <span>{resume.basic_info.phone}</span>}
              {resume.basic_info.email && <span>{resume.basic_info.email}</span>}
              {resume.basic_info.location && <span>{resume.basic_info.location}</span>}
            </div>
          </div>
        </div>
        {resume.basic_info.summary && (
          <p className="text-sm mt-3 opacity-95 leading-relaxed">{resume.basic_info.summary}</p>
        )}
      </div>

      {resume.moduleOrder.map((mod) => (
        <div key={mod}>{sections[mod]}</div>
      ))}
    </div>
  );
}
