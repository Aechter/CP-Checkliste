import { ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  onCreateChecklist: () => void;
}

export function EmptyState({ onCreateChecklist }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6" data-testid="empty-state">
      <div className="rounded-lg bg-muted/30 p-6 mb-6">
        <ClipboardList className="w-16 h-16 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-medium text-foreground mb-2">Noch keine Checklisten</h3>
      <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
        Erstellen Sie Ihre erste Checkliste, um Aufgaben für Ihr Projekt zu organisieren und zu verfolgen.
      </p>
      <Button onClick={onCreateChecklist} data-testid="button-create-first">
        <Plus className="w-4 h-4 mr-2" />
        Checkliste erstellen
      </Button>
    </div>
  );
}
