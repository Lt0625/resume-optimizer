import { GripVertical, Briefcase, FolderKanban, GraduationCap, Wrench } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useResume } from '../store/ResumeContext';
import type { ModuleName } from '../types/resume';

const moduleMeta: Record<ModuleName, { label: string; icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  experience: { label: '工作/实习经历', icon: Briefcase },
  projects: { label: '项目经历', icon: FolderKanban },
  education: { label: '教育经历', icon: GraduationCap },
  skills: { label: '技能清单', icon: Wrench },
};

function SortableModule({ name }: { name: ModuleName }) {
  const { label, icon: Icon } = moduleMeta[name];
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: name });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 p-2 bg-gray-50 border border-gray-200 rounded-md cursor-grab active:cursor-grabbing"
      {...attributes}
      {...listeners}
    >
      <GripVertical size={16} className="text-gray-400 shrink-0" />
      <Icon size={16} className="text-gray-600 shrink-0" />
      <span className="text-sm text-gray-700">{label}</span>
    </div>
  );
}

export function ModuleOrderDnd() {
  const { resume, dispatch } = useResume();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const items = resume.moduleOrder;
      const oldIndex = items.indexOf(active.id as ModuleName);
      const newIndex = items.indexOf(over.id as ModuleName);
      dispatch({ type: 'REORDER_MODULES', order: arrayMove(items, oldIndex, newIndex) });
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-500">拖动调整模块在简历中的顺序</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={resume.moduleOrder} strategy={verticalListSortingStrategy}>
          {resume.moduleOrder.map((name) => (
            <SortableModule key={name} name={name} />
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}
