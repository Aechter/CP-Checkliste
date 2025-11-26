import { useState } from "react";
import { ChevronDown, ChevronUp, Trash2, Pencil, Plus, FileText } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TemplateItemRow } from "./TemplateItemRow";
import type { Template, TemplateItem } from "@shared/schema";

interface TemplateCardProps {
  template: Template;
  items: TemplateItem[];
  onDelete: (templateId: string) => void;
  onEdit: (template: Template) => void;
  onAddItem: (templateId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onEditItem?: (item: TemplateItem) => void;
  onCreateChecklist: (templateId: string) => void;
}

export function TemplateCard({
  template,
  items,
  onDelete,
  onEdit,
  onAddItem,
  onDeleteItem,
  onEditItem,
  onCreateChecklist,
}: TemplateCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <Card data-testid={`template-card-${template.id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <FileText className="w-5 h-5 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-medium text-foreground truncate" data-testid={`text-template-title-${template.id}`}>
              {template.title}
            </h3>
            {template.description && (
              <p className="text-xs text-muted-foreground truncate">{template.description}</p>
            )}
          </div>
          <Badge variant="secondary" className="text-xs font-medium shrink-0" data-testid={`badge-count-${template.id}`}>
            {items.length} {items.length === 1 ? "Aufgabe" : "Aufgaben"}
          </Badge>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCreateChecklist(template.id)}
            data-testid={`button-use-template-${template.id}`}
            className="text-xs"
          >
            Verwenden
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onEdit(template)}
            data-testid={`button-edit-template-${template.id}`}
            className="h-8 w-8"
          >
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(template.id)}
            data-testid={`button-delete-template-${template.id}`}
            className="h-8 w-8 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            data-testid={`button-toggle-template-${template.id}`}
            className="h-8 w-8"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent className="pt-0">
          {items.length > 0 ? (
            <div className="space-y-0 mb-4">
              {items.map((item) => (
                <TemplateItemRow
                  key={item.id}
                  item={item}
                  onDelete={onDeleteItem}
                  onEdit={onEditItem}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Noch keine Aufgaben in dieser Vorlage.
            </p>
          )}
          <Button
            variant="outline"
            onClick={() => onAddItem(template.id)}
            className="w-full"
            data-testid={`button-add-template-item-${template.id}`}
          >
            <Plus className="w-4 h-4 mr-2" />
            Aufgabe hinzufügen
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
