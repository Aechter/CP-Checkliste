import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { ChecklistCardContainer } from "@/components/ChecklistCardContainer";
import { CreateChecklistDialog } from "@/components/CreateChecklistDialog";
import { EditChecklistDialog } from "@/components/EditChecklistDialog";
import { CreateItemDialog } from "@/components/CreateItemDialog";
import { useTrimbleConnect } from "@/contexts/TrimbleConnectContext";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Checklist, ChecklistItem } from "@shared/schema";
import cpLogo from "@assets/CP Logo_1764139654703.jpg";

export default function ChecklistsPage() {
  const { project, isLoading: trimbleLoading } = useTrimbleConnect();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [selectedChecklistId, setSelectedChecklistId] = useState<string | null>(null);

  const projectId = project?.id || "demo-project";

  const { data: checklists = [], isLoading: checklistsLoading } = useQuery<Checklist[]>({
    queryKey: ["/api/checklists", projectId],
    queryFn: async () => {
      const res = await fetch(`/api/checklists?projectId=${projectId}`, {
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      return res.json();
    },
    enabled: !trimbleLoading,
  });

  const createChecklistMutation = useMutation({
    mutationFn: async (data: { title: string }) => {
      const res = await apiRequest("POST", "/api/checklists", { ...data, projectId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", projectId] });
      toast({
        title: "Checkliste erstellt",
        description: "Ihre Checkliste wurde erfolgreich erstellt.",
      });
      setIsCreateOpen(false);
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Checkliste konnte nicht erstellt werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const updateChecklistMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { title: string } }) => {
      const res = await apiRequest("PATCH", `/api/checklists/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", projectId] });
      toast({
        title: "Checkliste aktualisiert",
        description: "Ihre Checkliste wurde erfolgreich aktualisiert.",
      });
      setIsEditOpen(false);
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Checkliste konnte nicht aktualisiert werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const deleteChecklistMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/checklists/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", projectId] });
      toast({
        title: "Checkliste gelöscht",
        description: "Ihre Checkliste wurde erfolgreich gelöscht.",
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Checkliste konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async ({ checklistId, data }: { checklistId: string; data: { text: string; dueDate?: Date; priority?: string } }) => {
      const res = await apiRequest("POST", `/api/checklists/${checklistId}/items`, data);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", variables.checklistId, "items"] });
      toast({
        title: "Aufgabe hinzugefügt",
        description: "Ihre Aufgabe wurde erfolgreich hinzugefügt.",
      });
      setIsAddItemOpen(false);
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Aufgabe konnte nicht hinzugefügt werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, checklistId, data }: { id: string; checklistId: string; data: Partial<ChecklistItem> }) => {
      const res = await apiRequest("PATCH", `/api/items/${id}`, data);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", variables.checklistId, "items"] });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Aufgabe konnte nicht aktualisiert werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async ({ id, checklistId }: { id: string; checklistId: string }) => {
      await apiRequest("DELETE", `/api/items/${id}`);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", variables.checklistId, "items"] });
      toast({
        title: "Aufgabe gelöscht",
        description: "Ihre Aufgabe wurde erfolgreich gelöscht.",
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Aufgabe konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const handleCreateChecklist = (data: { title: string }) => {
    createChecklistMutation.mutate(data);
  };

  const handleEditChecklist = (id: string, data: { title: string }) => {
    updateChecklistMutation.mutate({ id, data });
  };

  const handleDeleteChecklist = (id: string) => {
    if (confirm("Sind Sie sicher, dass Sie diese Checkliste löschen möchten? Alle Aufgaben werden gelöscht.")) {
      deleteChecklistMutation.mutate(id);
    }
  };

  const handleAddItem = (checklistId: string, data: { text: string; dueDate?: Date; priority?: string }) => {
    createItemMutation.mutate({ checklistId, data });
  };

  const handleToggleItem = (itemId: string, completed: boolean, checklistId: string) => {
    updateItemMutation.mutate({ id: itemId, checklistId, data: { completed } });
  };

  const handleDeleteItem = (itemId: string, checklistId: string) => {
    deleteItemMutation.mutate({ id: itemId, checklistId });
  };

  const isLoading = trimbleLoading || checklistsLoading;

  if (isLoading) {
    return (
      <div className="h-screen bg-background">
        <header className="h-16 border-b flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <img src={cpLogo} alt="Christmann + Pfeifer" className="h-10 object-contain" data-testid="img-logo" />
            <h1 className="text-xl font-semibold text-foreground">CP-Checklisten</h1>
          </div>
        </header>
        <main className="p-6 max-w-5xl mx-auto">
          <LoadingState />
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background">
      <header className="h-16 border-b flex items-center justify-between px-6" data-testid="header">
        <div className="flex items-center gap-4">
          <img src={cpLogo} alt="Christmann + Pfeifer" className="h-10 object-contain" data-testid="img-logo" />
          <h1 className="text-xl font-semibold text-foreground">CP-Checklisten</h1>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-checklist">
          <Plus className="w-4 h-4 mr-2" />
          Neue Checkliste
        </Button>
      </header>

      <main className="p-6 max-w-5xl mx-auto">
        {checklists.length === 0 ? (
          <EmptyState onCreateChecklist={() => setIsCreateOpen(true)} />
        ) : (
          <div className="space-y-4">
            {checklists.map((checklist) => (
              <ChecklistCardContainer
                key={checklist.id}
                checklist={checklist}
                onDelete={handleDeleteChecklist}
                onEdit={(checklist) => {
                  setSelectedChecklist(checklist);
                  setIsEditOpen(true);
                }}
                onAddItem={(checklistId) => {
                  setSelectedChecklistId(checklistId);
                  setIsAddItemOpen(true);
                }}
                onToggleItem={handleToggleItem}
                onDeleteItem={handleDeleteItem}
              />
            ))}
          </div>
        )}
      </main>

      <CreateChecklistDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={handleCreateChecklist}
        isPending={createChecklistMutation.isPending}
      />

      <EditChecklistDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        checklist={selectedChecklist}
        onSubmit={handleEditChecklist}
        isPending={updateChecklistMutation.isPending}
      />

      <CreateItemDialog
        open={isAddItemOpen}
        onOpenChange={setIsAddItemOpen}
        checklistId={selectedChecklistId}
        onSubmit={handleAddItem}
        isPending={createItemMutation.isPending}
      />
    </div>
  );
}
