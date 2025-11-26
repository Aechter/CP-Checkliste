import { useQuery } from "@tanstack/react-query";
import { TemplateCard } from "./TemplateCard";
import type { Template, TemplateItem } from "@shared/schema";

interface TemplateCardContainerProps {
  template: Template;
  onDelete: (templateId: string) => void;
  onEdit: (template: Template) => void;
  onAddItem: (templateId: string) => void;
  onDeleteItem: (itemId: string, templateId: string) => void;
  onEditItem?: (item: TemplateItem) => void;
  onCreateChecklist: (templateId: string) => void;
}

export function TemplateCardContainer({
  template,
  onDelete,
  onEdit,
  onAddItem,
  onDeleteItem,
  onEditItem,
  onCreateChecklist,
}: TemplateCardContainerProps) {
  const { data: items = [] } = useQuery<TemplateItem[]>({
    queryKey: ["/api/templates", template.id, "items"],
    queryFn: async () => {
      const res = await fetch(`/api/templates/${template.id}/items`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      return res.json();
    },
  });

  return (
    <TemplateCard
      template={template}
      items={items}
      onDelete={onDelete}
      onEdit={onEdit}
      onAddItem={onAddItem}
      onDeleteItem={(itemId) => onDeleteItem(itemId, template.id)}
      onEditItem={onEditItem}
      onCreateChecklist={onCreateChecklist}
    />
  );
}
