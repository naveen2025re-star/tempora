import { type Task } from "@shared/schema";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { GripVertical, Clock, MoreVertical } from "lucide-react";
import { useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { EditTaskDialog } from "./EditTaskDialog";

interface TaskCardProps {
  task: Task;
  variant?: "compact" | "comfortable" | "spacious";
  onToggle?: (id: string, completed: boolean) => void;
  onUpdate?: (id: string, updates: Partial<Task>) => void;
  onDelete?: (id: string) => void;
  className?: string;
  draggable?: boolean;
}

export function TaskCard({ 
  task, 
  variant = "comfortable", 
  onToggle, 
  onUpdate,
  onDelete,
  className,
  draggable = true
}: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [isHovered, setIsHovered] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
    disabled: !draggable || isEditing,
  });

  const handleToggle = () => {
    onToggle?.(task.id, !task.completed);
  };

  const handleTitleSave = () => {
    if (editedTitle.trim() && editedTitle !== task.title) {
      onUpdate?.(task.id, { title: editedTitle });
    }
    setIsEditing(false);
  };

  const paddingClasses = {
    compact: "px-3 py-2",
    comfortable: "px-3 py-2",
    spacious: "px-4 py-3",
  };

  const colorClasses: Record<string, string> = {
    red: "border-l-red-500 dark:border-l-red-400",
    orange: "border-l-orange-500 dark:border-l-orange-400",
    yellow: "border-l-yellow-500 dark:border-l-yellow-400",
    green: "border-l-green-500 dark:border-l-green-400",
    blue: "border-l-blue-500 dark:border-l-blue-400",
    purple: "border-l-purple-500 dark:border-l-purple-400",
    pink: "border-l-pink-500 dark:border-l-pink-400",
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "group relative rounded-md border bg-card transition-all duration-100",
        "hover-elevate active-elevate-2",
        task.completed && "opacity-60",
        isDragging && "opacity-30",
        paddingClasses[variant],
        task.color && colorClasses[task.color] && `border-l-4 ${colorClasses[task.color]}`,
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`task-card-${task.id}`}
    >
      <div className="flex items-start gap-3">
        {isHovered && draggable && (
          <button
            {...listeners}
            {...attributes}
            className="absolute -left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-40 transition-opacity"
            data-testid={`task-drag-handle-${task.id}`}
            aria-label="Drag to reorder"
          >
            <GripVertical className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
        
        <Checkbox
          checked={task.completed}
          onCheckedChange={handleToggle}
          className="mt-0.5 w-5 h-5 rounded-sm"
          data-testid={`task-checkbox-${task.id}`}
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {task.points && (
              <span 
                className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold"
                data-testid={`task-points-${task.id}`}
              >
                {task.points}
              </span>
            )}
            {isEditing ? (
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onBlur={handleTitleSave}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleTitleSave();
                  if (e.key === "Escape") {
                    setEditedTitle(task.title);
                    setIsEditing(false);
                  }
                }}
                className="w-full bg-transparent border-none outline-none text-base font-normal focus:ring-2 focus:ring-ring rounded px-1 -ml-1"
                autoFocus
                data-testid={`task-input-${task.id}`}
              />
            ) : (
              <div
                onClick={() => setIsEditing(true)}
                className={cn(
                  "text-base font-normal cursor-text leading-relaxed",
                  task.completed && "line-through"
                )}
                data-testid={`task-title-${task.id}`}
              >
                {task.title}
              </div>
            )}
          </div>
          
          {(task.description || task.timeEstimate || task.category || task.tags) && (
            <div className="space-y-1 mt-1">
              {task.description && (
                <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`task-description-${task.id}`}>
                  {task.description}
                </p>
              )}
              {(task.timeEstimate || task.category || task.tags) && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {task.timeEstimate && (
                    <div className="flex items-center gap-1" data-testid={`task-time-${task.id}`}>
                      <Clock className="w-3 h-3" />
                      <span className="font-mono">{task.timeEstimate}m</span>
                    </div>
                  )}
                  {task.category && (
                    <span 
                      className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground"
                      data-testid={`task-category-${task.id}`}
                    >
                      {task.category}
                    </span>
                  )}
                  {task.tags && task.tags.length > 0 && (
                    <div className="flex gap-1">
                      {task.tags.map((tag, i) => (
                        <span 
                          key={i} 
                          className="text-muted-foreground"
                          data-testid={`task-tag-${task.id}-${i}`}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        
        {isHovered && onUpdate && (
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              setShowEditDialog(true);
            }}
            data-testid={`button-edit-task-${task.id}`}
          >
            <MoreVertical className="w-4 h-4" />
          </Button>
        )}
      </div>

      {onUpdate && (
        <EditTaskDialog
          task={task}
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )}
    </div>
  );
}
