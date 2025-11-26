import { useState } from "react";
import { Trash2, Pencil } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import type { ChecklistItem } from "@shared/schema";

interface ChecklistItemRowProps {
  item: ChecklistItem;
  onToggle: (itemId: string, completed: boolean) => void;
  onDelete: (itemId: string) => void;
  onEdit?: (item: ChecklistItem) => void;
}

export function ChecklistItemRow({ item, onToggle, onDelete, onEdit }: ChecklistItemRowProps) {
  const [isHovered, setIsHovered] = useState(false);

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
      <span
        className={`flex-1 text-sm ${
          item.completed ? "line-through text-muted-foreground" : "text-foreground"
        }`}
        data-testid={`text-item-${item.id}`}
      >
        {item.text}
      </span>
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
  );
}
