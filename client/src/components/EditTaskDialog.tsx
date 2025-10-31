import { type Task } from "@shared/schema";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

interface EditTaskDialogProps {
  task: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete?: (id: string) => void;
}

export function EditTaskDialog({ 
  task, 
  open, 
  onOpenChange, 
  onUpdate,
  onDelete 
}: EditTaskDialogProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState<"low" | "medium" | "high">(task.priority as "low" | "medium" | "high");
  const [category, setCategory] = useState(task.category || "");
  const [timeEstimate, setTimeEstimate] = useState(task.timeEstimate?.toString() || "");
  const [tags, setTags] = useState(task.tags?.join(", ") || "");
  const [points, setPoints] = useState(task.points?.toString() || "");
  const [color, setColor] = useState(task.color || "");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const taskColors = [
    { value: "", label: "None", colorClass: "bg-gray-200 dark:bg-gray-700" },
    { value: "red", label: "Red", colorClass: "bg-red-500" },
    { value: "orange", label: "Orange", colorClass: "bg-orange-500" },
    { value: "yellow", label: "Yellow", colorClass: "bg-yellow-500" },
    { value: "green", label: "Green", colorClass: "bg-green-500" },
    { value: "blue", label: "Blue", colorClass: "bg-blue-500" },
    { value: "purple", label: "Purple", colorClass: "bg-purple-500" },
    { value: "pink", label: "Pink", colorClass: "bg-pink-500" },
  ];

  const handleSave = () => {
    const updates: Partial<Task> = {
      title: title.trim() || task.title,
      description: description.trim() || null,
      priority,
      category: category.trim() || null,
      timeEstimate: timeEstimate ? parseInt(timeEstimate) : null,
      tags: tags.trim() ? tags.split(",").map(t => t.trim()).filter(Boolean) : null,
      points: points ? parseInt(points) : null,
      color: color || null,
    };
    
    onUpdate(task.id, updates);
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(task.id);
      setShowDeleteDialog(false);
      onOpenChange(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[500px]" data-testid={`edit-task-dialog-${task.id}`}>
          <DialogHeader>
            <DialogTitle>Edit Task</DialogTitle>
            <DialogDescription>
              Update task details and manage your work
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task title"
                data-testid="input-edit-title"
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details about this task..."
                className="resize-none min-h-[80px]"
                data-testid="input-edit-description"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={priority} onValueChange={(v) => setPriority(v as "low" | "medium" | "high")}>
                  <SelectTrigger data-testid="select-edit-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category || "none"} onValueChange={(v) => setCategory(v === "none" ? "" : v)}>
                  <SelectTrigger data-testid="select-edit-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="work">Work</SelectItem>
                    <SelectItem value="personal">Personal</SelectItem>
                    <SelectItem value="errands">Errands</SelectItem>
                    <SelectItem value="health">Health</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="timeEstimate">Time Estimate (minutes)</Label>
                <Input
                  id="timeEstimate"
                  type="number"
                  value={timeEstimate}
                  onChange={(e) => setTimeEstimate(e.target.value)}
                  placeholder="e.g., 30"
                  min="0"
                  data-testid="input-edit-time-estimate"
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="points">Points</Label>
                <Input
                  id="points"
                  type="number"
                  value={points}
                  onChange={(e) => setPoints(e.target.value)}
                  placeholder="e.g., 5"
                  min="0"
                  data-testid="input-edit-points"
                />
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., urgent, review"
                data-testid="input-edit-tags"
              />
            </div>
            
            <div className="grid gap-2">
              <Label>Color</Label>
              <div className="flex gap-2 flex-wrap">
                {taskColors.map((colorOption) => (
                  <button
                    key={colorOption.value}
                    type="button"
                    onClick={() => setColor(colorOption.value)}
                    className={cn(
                      "w-10 h-10 rounded-lg border-2 transition-all",
                      color === colorOption.value
                        ? "border-foreground scale-110"
                        : "border-transparent hover:scale-105",
                      colorOption.colorClass
                    )}
                    title={colorOption.label}
                    data-testid={`button-color-${colorOption.value || "none"}`}
                    aria-label={`Set color to ${colorOption.label}`}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <DialogFooter className="flex justify-between sm:justify-between">
            {onDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setShowDeleteDialog(true)}
                data-testid="button-delete-task"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                data-testid="button-save-task"
              >
                Save Changes
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{task.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
