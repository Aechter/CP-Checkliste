import { useState } from "react";
import { Trash2, Pencil, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { TemplateItem } from "@shared/schema";

interface TemplateItemRowProps {
  item: TemplateItem;
  onDelete: (itemId: string) => void;
  onEdit?: (item: TemplateItem) => void;
}

const priorityLabels: Record<string, string> = {
  low: "Niedrig",
  medium: "Mittel",
  high: "Hoch",
};

export function TemplateItemRow({ item, onDelete, onEdit }: TemplateItemRowProps) {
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

  return (
    <div
      className="flex items-center gap-3 py-3 border-b last:border-b-0 hover-elevate rounded-md px-2 -mx-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`template-item-${item.id}`}
    >
      <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <span className="text-sm text-foreground" data-testid={`text-template-item-${item.id}`}>
          {item.text}
        </span>
        {item.priority && (
          <div className="flex gap-2">
            <Badge
              variant="outline"
              className={`text-xs ${getPriorityColor(item.priority)}`}
              data-testid={`badge-priority-${item.id}`}
            >
              {priorityLabels[item.priority] || item.priority}
            </Badge>
          </div>
        )}
      </div>
      <div className={`flex gap-1 transition-opacity ${isHovered ? "opacity-100" : "opacity-0"}`}>
        {onEdit && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(item)}
            data-testid={`button-edit-template-item-${item.id}`}
            className="h-8 w-8"
          >
            <Pencil className="w-4 h-4" />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onDelete(item.id)}
          data-testid={`button-delete-template-item-${item.id}`}
          className="h-8 w-8 text-destructive hover:text-destructive"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
