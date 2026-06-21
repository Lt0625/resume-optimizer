import { Plus, ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';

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
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
      >
        <div className="flex flex-col items-start">
          <h3 className="text-base font-semibold text-gray-800">{title}</h3>
          {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
        </div>
        <div className="flex items-center gap-2">
          {onAdd && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAdd();
                setOpen(true);
              }}
              className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50"
            >
              <Plus size={16} />
              {addLabel}
            </button>
          )}
          <ChevronDown
            size={18}
            className={`text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>
      {open && <div className="px-4 py-3 border-t border-gray-100 space-y-4">{children}</div>}
    </div>
  );
}
