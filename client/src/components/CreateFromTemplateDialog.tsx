import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus } from "lucide-react";
import type { Template } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";

interface CreateFromTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (templateId: string) => void;
  onCreateEmpty: () => void;
  isPending?: boolean;
}

export function CreateFromTemplateDialog({
  open,
  onOpenChange,
  onSelectTemplate,
  onCreateEmpty,
  isPending,
}: CreateFromTemplateDialogProps) {
  const { data: templates = [], isLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
    enabled: open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-create-from-template">
        <DialogHeader>
          <DialogTitle>Neue Checkliste erstellen</DialogTitle>
          <DialogDescription>
            Wählen Sie eine Vorlage oder erstellen Sie eine leere Checkliste.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 max-h-80 overflow-y-auto py-2">
          <Button
            variant="outline"
            className="w-full justify-start h-auto p-4"
            onClick={onCreateEmpty}
            disabled={isPending}
            data-testid="button-create-empty"
          >
            <Plus className="w-5 h-5 mr-3 text-primary" />
            <div className="text-left">
              <p className="font-medium">Leere Checkliste</p>
              <p className="text-xs text-muted-foreground">Beginnen Sie mit einer leeren Checkliste</p>
            </div>
          </Button>
          
          {isLoading ? (
            <p className="text-sm text-muted-foreground text-center py-4">Vorlagen werden geladen...</p>
          ) : templates.length > 0 ? (
            <>
              <div className="text-xs text-muted-foreground uppercase tracking-wide px-1 pt-2">
                Aus Vorlage erstellen
              </div>
              {templates.map((template) => (
                <Card
                  key={template.id}
                  className="p-4 cursor-pointer hover-elevate"
                  onClick={() => !isPending && onSelectTemplate(template.id)}
                  data-testid={`template-option-${template.id}`}
                >
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{template.title}</p>
                      {template.description && (
                        <p className="text-xs text-muted-foreground truncate">{template.description}</p>
                      )}
                    </div>
                    <Badge variant="secondary" className="text-xs shrink-0">
                      Vorlage
                    </Badge>
                  </div>
                </Card>
              ))}
            </>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              Keine Vorlagen vorhanden. Erstellen Sie eine leere Checkliste.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
