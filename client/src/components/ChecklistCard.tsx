import { useState } from "react";
import { ChevronDown, ChevronUp, Trash2, Pencil, Plus, FileText, User } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ChecklistItemRow } from "./ChecklistItemRow";
import type { Checklist, ChecklistItem } from "@shared/schema";

interface ChecklistCardProps {
  checklist: Checklist;
  items: ChecklistItem[];
  onDelete: (checklistId: string) => void;
  onEdit: (checklist: Checklist) => void;
  onAddItem: (checklistId: string) => void;
  onToggleItem: (itemId: string, completed: boolean) => void;
  onDeleteItem: (itemId: string) => void;
  onEditItem?: (item: ChecklistItem) => void;
  onSaveAsTemplate?: (checklist: Checklist) => void;
  onAssignItem?: (itemId: string, userId: string, userName: string) => void;
  onUnassignItem?: (itemId: string) => void;
}

export function ChecklistCard({
  checklist,
  items,
  onDelete,
  onEdit,
  onAddItem,
  onToggleItem,
  onDeleteItem,
  onEditItem,
  onSaveAsTemplate,
  onAssignItem,
  onUnassignItem,
}: ChecklistCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <Card data-testid={`checklist-card-${checklist.id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h3 className="text-base font-medium text-foreground truncate" data-testid={`text-checklist-title-${checklist.id}`}>
            {checklist.title}
          </h3>
          <Badge variant="secondary" className="text-xs font-medium shrink-0" data-testid={`badge-count-${checklist.id}`}>
            {completedCount}/{totalCount}
          </Badge>
        </div>
        <div className="flex gap-1 shrink-0">
          {onSaveAsTemplate && items.length > 0 && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSaveAsTemplate(checklist)}
              data-testid={`button-save-as-template-${checklist.id}`}
              className="h-8 w-8"
              title="Als Vorlage speichern"
            >
              <FileText className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(checklist)}
            data-testid={`button-edit-checklist-${checklist.id}`}
            className="h-8 w-8"
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(checklist.id)}
            data-testid={`button-delete-checklist-${checklist.id}`}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            data-testid={`button-toggle-${checklist.id}`}
            className="h-8 w-8"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </CardHeader>
      {totalCount > 0 && (
        <div className="px-6 pb-4">
          <Progress value={progress} className="h-2" data-testid={`progress-${checklist.id}`} />
        </div>
      )}
      {checklist.createdByName && (
        <div className="px-6 pb-3 flex items-center gap-2 text-xs text-muted-foreground" data-testid={`creator-info-${checklist.id}`}>
          <User className="w-3 h-3" />
          <span>Erstellt von {checklist.createdByName}</span>
        </div>
      )}
      {isExpanded && (
        <CardContent className="pt-0">
          {items.length > 0 ? (
            <div className="space-y-0 mb-4">
              {items.map((item) => (
                <ChecklistItemRow
                  key={item.id}
                  item={item}
                  onToggle={onToggleItem}
                  onDelete={onDeleteItem}
                  onEdit={onEditItem}
                  onAssign={onAssignItem}
                  onUnassign={onUnassignItem}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Noch keine Aufgaben. Fügen Sie Ihre erste Aufgabe hinzu.
            </p>
          )}
          <Button
            variant="outline"
            onClick={() => onAddItem(checklist.id)}
            className="w-full"
            data-testid={`button-add-item-${checklist.id}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Aufgabe hinzufügen
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
