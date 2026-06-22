import { Plus, ChevronDown } from 'lucide-react';
import { useState, useEffect, type ReactNode } from 'react';
import { useCollapse } from '../store/CollapseContext';

interface FormSectionProps {
  title: string;
  subtitle?: string;
  onAdd?: () => void;
  addLabel?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function FormSection({
  title,
  subtitle,
  onAdd,
  addLabel = '添加一条',
  children,
  defaultOpen = true,
}: FormSectionProps) {
  const { allCollapsed } = useCollapse();
  // 根据 allCollapsed 和 defaultOpen 初始化状态
  const [open, setOpen] = useState(() => defaultOpen);

  // 监听全局折叠状态变化
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(!allCollapsed);
  }, [allCollapsed]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
      >
        <div className="flex flex-col items-start">
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100">{title}</h3>
          {subtitle && <span className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</span>}
        </div>
        <div className="flex items-center gap-2">
          {onAdd && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAdd();
                setOpen(true);
              }}
              className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/30"
            >
              <Plus size={16} />
              {addLabel}
            </button>
          )}
          <ChevronDown
            size={18}
            className={`text-gray-500 dark:text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>
      {open && <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-600 space-y-4">{children}</div>}
    </div>
  );
}
