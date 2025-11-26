import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { ChecklistCard } from "@/components/ChecklistCard";
import { CreateChecklistDialog } from "@/components/CreateChecklistDialog";
import { EditChecklistDialog } from "@/components/EditChecklistDialog";
import { CreateItemDialog } from "@/components/CreateItemDialog";
import { useTrimbleConnect } from "@/contexts/TrimbleConnectContext";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Checklist, ChecklistItem } from "@shared/schema";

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

  const itemsQueries = checklists.map((checklist) =>
    useQuery<ChecklistItem[]>({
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
    })
  );

  const createChecklistMutation = useMutation({
    mutationFn: async (data: { title: string }) => {
      const res = await apiRequest("POST", "/api/checklists", { ...data, projectId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", projectId] });
      toast({
        title: "Checklist created",
        description: "Your checklist has been created successfully.",
      });
      setIsCreateOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create checklist. Please try again.",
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
        title: "Checklist updated",
        description: "Your checklist has been updated successfully.",
      });
      setIsEditOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update checklist. Please try again.",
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
        title: "Checklist deleted",
        description: "Your checklist has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete checklist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async ({ checklistId, data }: { checklistId: string; data: { text: string } }) => {
      const res = await apiRequest("POST", `/api/checklists/${checklistId}/items`, data);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", variables.checklistId, "items"] });
      toast({
        title: "Item added",
        description: "Your checklist item has been added successfully.",
      });
      setIsAddItemOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add item. Please try again.",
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
        title: "Error",
        description: "Failed to update item. Please try again.",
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
        title: "Item deleted",
        description: "Your checklist item has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete item. Please try again.",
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
    if (confirm("Are you sure you want to delete this checklist? All items will be deleted.")) {
      deleteChecklistMutation.mutate(id);
    }
  };

  const handleAddItem = (checklistId: string, data: { text: string }) => {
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
        <header className="h-14 border-b flex items-center justify-between px-6">
          <h1 className="text-2xl font-semibold text-foreground">Checklists</h1>
        </header>
        <main className="p-6 max-w-5xl mx-auto">
          <LoadingState />
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background">
      <header className="h-14 border-b flex items-center justify-between px-6" data-testid="header">
        <h1 className="text-2xl font-semibold text-foreground">Checklists</h1>
        <Button onClick={() => setIsCreateOpen(true)} data-testid="button-create-checklist">
          <Plus className="w-4 h-4 mr-2" />
          Create Checklist
        </Button>
      </header>

      <main className="p-6 max-w-5xl mx-auto">
        {checklists.length === 0 ? (
          <EmptyState onCreateChecklist={() => setIsCreateOpen(true)} />
        ) : (
          <div className="space-y-4">
            {checklists.map((checklist, index) => {
              const itemsQuery = itemsQueries[index];
              const items = itemsQuery.data || [];
              
              return (
                <ChecklistCard
                  key={checklist.id}
                  checklist={checklist}
                  items={items}
                  onDelete={handleDeleteChecklist}
                  onEdit={(checklist) => {
                    setSelectedChecklist(checklist);
                    setIsEditOpen(true);
                  }}
                  onAddItem={(checklistId) => {
                    setSelectedChecklistId(checklistId);
                    setIsAddItemOpen(true);
                  }}
                  onToggleItem={(itemId, completed) => handleToggleItem(itemId, completed, checklist.id)}
                  onDeleteItem={(itemId) => handleDeleteItem(itemId, checklist.id)}
                />
              );
            })}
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
