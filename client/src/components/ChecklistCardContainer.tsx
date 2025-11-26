import { useQuery } from "@tanstack/react-query";
import { ChecklistCard } from "./ChecklistCard";
import type { Checklist, ChecklistItem } from "@shared/schema";

interface ChecklistCardContainerProps {
  checklist: Checklist;
  onDelete: (checklistId: string) => void;
  onEdit: (checklist: Checklist) => void;
  onAddItem: (checklistId: string) => void;
  onToggleItem: (itemId: string, completed: boolean, checklistId: string) => void;
  onDeleteItem: (itemId: string, checklistId: string) => void;
  onEditItem?: (item: ChecklistItem) => void;
  onSaveAsTemplate?: (checklist: Checklist) => void;
}

export function ChecklistCardContainer({
  checklist,
  onDelete,
  onEdit,
  onAddItem,
  onToggleItem,
  onDeleteItem,
  onEditItem,
  onSaveAsTemplate,
}: ChecklistCardContainerProps) {
  const { data: items = [], isLoading } = useQuery<ChecklistItem[]>({
    queryKey: ["/api/checklists", checklist.id, "items"],
    queryFn: async () => {
      const res = await fetch(`/api/checklists/${checklist.id}/items`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <ChecklistCard
        checklist={checklist}
        items={[]}
        onDelete={onDelete}
        onEdit={onEdit}
        onAddItem={onAddItem}
        onToggleItem={(itemId, completed) => onToggleItem(itemId, completed, checklist.id)}
        onDeleteItem={(itemId) => onDeleteItem(itemId, checklist.id)}
        onEditItem={onEditItem}
        onSaveAsTemplate={onSaveAsTemplate}
      />
    );
  }

  return (
    <ChecklistCard
      checklist={checklist}
      items={items}
      onDelete={onDelete}
      onEdit={onEdit}
      onAddItem={onAddItem}
      onToggleItem={(itemId, completed) => onToggleItem(itemId, completed, checklist.id)}
      onDeleteItem={(itemId) => onDeleteItem(itemId, checklist.id)}
      onEditItem={onEditItem}
      onSaveAsTemplate={onSaveAsTemplate}
    />
  );
}
