import { useState } from "react";
import { Trash2, Pencil, Calendar, User } from "lucide-react";
import { format, isPast, isToday } from "date-fns";
import { de } from "date-fns/locale";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AssignmentPicker } from "./AssignmentPicker";
import { CommentsDrawer } from "./CommentsDrawer";
import type { ChecklistItem } from "@shared/schema";

interface ChecklistItemRowProps {
  item: ChecklistItem;
  onToggle: (itemId: string, completed: boolean) => void;
  onDelete: (itemId: string) => void;
  onEdit?: (item: ChecklistItem) => void;
  onAssign?: (itemId: string, userId: string, userName: string) => void;
  onUnassign?: (itemId: string) => void;
}

const priorityLabels: Record<string, string> = {
  low: "Niedrig",
  medium: "Mittel",
  high: "Hoch",
};

export function ChecklistItemRow({ item, onToggle, onDelete, onEdit, onAssign, onUnassign }: ChecklistItemRowProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getPriorityColor = (priority: string | null) => {
    if (!priority) return "";
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20";
      case "low":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
      default:
        return "";
    }
  };

  const getDueDateColor = (dueDate: Date | null) => {
    if (!dueDate || item.completed) return "";
    const date = new Date(dueDate);
    if (isPast(date) && !isToday(date)) {
      return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20";
    }
    if (isToday(date)) {
      return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
    }
    return "bg-muted text-muted-foreground border-border";
  };

  return (
    <div
      className="flex items-center gap-3 py-3 border-b last:border-b-0 hover-elevate rounded-md px-2 -mx-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`checklist-item-${item.id}`}
    >
      <Checkbox
        checked={item.completed}
        onCheckedChange={(checked) => onToggle(item.id, checked as boolean)}
        className="w-5 h-5"
        data-testid={`checkbox-item-${item.id}`}
      />
      <div className="flex-1 flex flex-col gap-2">
        <span
          className={`text-sm ${
            item.completed ? "line-through text-muted-foreground" : "text-foreground"
          }`}
          data-testid={`text-item-${item.id}`}
        >
          {item.text}
        </span>
        {(item.dueDate || item.priority || item.assignedToName) && (
          <div className="flex flex-wrap gap-2">
            {item.dueDate && (
              <Badge
                variant="outline"
                className={`text-xs ${getDueDateColor(item.dueDate)}`}
                data-testid={`badge-due-date-${item.id}`}
              >
                <Calendar className="w-3 h-3 mr-1" />
                {format(new Date(item.dueDate), "d. MMM yyyy", { locale: de })}
              </Badge>
            )}
            {item.priority && (
              <Badge
                variant="outline"
                className={`text-xs ${getPriorityColor(item.priority)}`}
                data-testid={`badge-priority-${item.id}`}
              >
                {priorityLabels[item.priority] || item.priority}
              </Badge>
            )}
            {item.assignedToName && (
              <Badge
                variant="outline"
                className="text-xs bg-primary/10 text-primary border-primary/20"
                data-testid={`badge-assigned-${item.id}`}
              >
                <User className="w-3 h-3 mr-1" />
                {item.assignedToName}
              </Badge>
            )}
          </div>
        )}
      </div>
      <div className="flex gap-1">
        <CommentsDrawer item={item} />
        {onAssign && onUnassign && (
          <AssignmentPicker
            assignedTo={item.assignedTo}
            assignedToName={item.assignedToName}
            onAssign={(userId, userName) => onAssign(item.id, userId, userName)}
            onUnassign={() => onUnassign(item.id)}
          />
        )}
        <div className={`flex gap-1 transition-opacity ${isHovered ? "opacity-100" : "opacity-0"}`}>
          {onEdit && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onEdit(item)}
              data-testid={`button-edit-item-${item.id}`}
              className="h-8 w-8"
            >
              <Pencil className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(item.id)}
            data-testid={`button-delete-item-${item.id}`}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
