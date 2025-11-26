import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, FileText, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { ChecklistCardContainer } from "@/components/ChecklistCardContainer";
import { TemplateCardContainer } from "@/components/TemplateCardContainer";
import { CreateChecklistDialog } from "@/components/CreateChecklistDialog";
import { EditChecklistDialog } from "@/components/EditChecklistDialog";
import { CreateItemDialog } from "@/components/CreateItemDialog";
import { CreateTemplateDialog } from "@/components/CreateTemplateDialog";
import { EditTemplateDialog } from "@/components/EditTemplateDialog";
import { CreateTemplateItemDialog } from "@/components/CreateTemplateItemDialog";
import { SaveAsTemplateDialog } from "@/components/SaveAsTemplateDialog";
import { CreateFromTemplateDialog } from "@/components/CreateFromTemplateDialog";
import { FilterBar } from "@/components/FilterBar";
import { useTrimbleConnect } from "@/contexts/TrimbleConnectContext";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Checklist, ChecklistItem, Template, TemplateItem } from "@shared/schema";
import cpLogo from "@assets/CP Logo_1764139654703.jpg";

export default function ChecklistsPage() {
  const { project, user, isLoading: trimbleLoading } = useTrimbleConnect();
  const { toast } = useToast();
  
  // Checklists state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreateFromTemplateOpen, setIsCreateFromTemplateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isSaveAsTemplateOpen, setIsSaveAsTemplateOpen] = useState(false);
  const [selectedChecklist, setSelectedChecklist] = useState<Checklist | null>(null);
  const [selectedChecklistId, setSelectedChecklistId] = useState<string | null>(null);

  // Templates state
  const [isCreateTemplateOpen, setIsCreateTemplateOpen] = useState(false);
  const [isEditTemplateOpen, setIsEditTemplateOpen] = useState(false);
  const [isAddTemplateItemOpen, setIsAddTemplateItemOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState("checklists");
  
  // Filter and search state
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<{
    priority?: string;
    completed?: boolean;
    hasAssignment?: boolean;
    overdue?: boolean;
  }>({});

  const projectId = project?.id || "demo-project";

  // Checklists query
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

  // Templates query
  const { data: templates = [], isLoading: templatesLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
    enabled: !trimbleLoading,
  });

  // Checklist mutations
  const createChecklistMutation = useMutation({
    mutationFn: async (data: { title: string }) => {
      const res = await apiRequest("POST", "/api/checklists", { 
        ...data, 
        projectId,
        createdBy: user?.id,
        createdByName: user?.displayName,
      });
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
      const res = await apiRequest("POST", `/api/checklists/${checklistId}/items`, {
        ...data,
        createdBy: user?.id,
        createdByName: user?.displayName,
      });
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

  const assignItemMutation = useMutation({
    mutationFn: async ({ id, checklistId, userId, userName }: { id: string; checklistId: string; userId: string; userName: string }) => {
      const res = await apiRequest("POST", `/api/items/${id}/assign`, { assignedTo: userId, assignedToName: userName });
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", variables.checklistId, "items"] });
      toast({
        title: "Zuweisung aktualisiert",
        description: "Die Aufgabe wurde erfolgreich zugewiesen.",
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Zuweisung konnte nicht aktualisiert werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const unassignItemMutation = useMutation({
    mutationFn: async ({ id, checklistId }: { id: string; checklistId: string }) => {
      const res = await apiRequest("DELETE", `/api/items/${id}/assign`);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", variables.checklistId, "items"] });
      toast({
        title: "Zuweisung entfernt",
        description: "Die Zuweisung wurde erfolgreich entfernt.",
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Zuweisung konnte nicht entfernt werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  // Template mutations
  const createTemplateMutation = useMutation({
    mutationFn: async (data: { title: string; description?: string }) => {
      const res = await apiRequest("POST", "/api/templates", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Vorlage erstellt",
        description: "Ihre Vorlage wurde erfolgreich erstellt.",
      });
      setIsCreateTemplateOpen(false);
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Vorlage konnte nicht erstellt werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { title: string; description?: string } }) => {
      const res = await apiRequest("PATCH", `/api/templates/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Vorlage aktualisiert",
        description: "Ihre Vorlage wurde erfolgreich aktualisiert.",
      });
      setIsEditTemplateOpen(false);
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Vorlage konnte nicht aktualisiert werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/templates/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Vorlage gelöscht",
        description: "Ihre Vorlage wurde erfolgreich gelöscht.",
      });
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Vorlage konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const createTemplateItemMutation = useMutation({
    mutationFn: async ({ templateId, data }: { templateId: string; data: { text: string; priority?: string } }) => {
      const res = await apiRequest("POST", `/api/templates/${templateId}/items`, data);
      return res.json();
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates", variables.templateId, "items"] });
      toast({
        title: "Aufgabe hinzugefügt",
        description: "Die Aufgabe wurde zur Vorlage hinzugefügt.",
      });
      setIsAddTemplateItemOpen(false);
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Aufgabe konnte nicht hinzugefügt werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const deleteTemplateItemMutation = useMutation({
    mutationFn: async ({ id, templateId }: { id: string; templateId: string }) => {
      await apiRequest("DELETE", `/api/template-items/${id}`);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates", variables.templateId, "items"] });
      toast({
        title: "Aufgabe gelöscht",
        description: "Die Aufgabe wurde aus der Vorlage entfernt.",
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

  const createChecklistFromTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const res = await apiRequest("POST", `/api/templates/${templateId}/create-checklist`, { 
        projectId,
        createdBy: user?.id,
        createdByName: user?.displayName,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checklists", projectId] });
      toast({
        title: "Checkliste erstellt",
        description: "Eine neue Checkliste wurde aus der Vorlage erstellt.",
      });
      setIsCreateFromTemplateOpen(false);
      setActiveTab("checklists");
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Checkliste konnte nicht erstellt werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  const saveAsTemplateMutation = useMutation({
    mutationFn: async ({ checklistId, data }: { checklistId: string; data: { title: string; description?: string } }) => {
      const res = await apiRequest("POST", `/api/checklists/${checklistId}/create-template`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      toast({
        title: "Vorlage gespeichert",
        description: "Die Checkliste wurde als Vorlage gespeichert.",
      });
      setIsSaveAsTemplateOpen(false);
    },
    onError: () => {
      toast({
        title: "Fehler",
        description: "Vorlage konnte nicht gespeichert werden. Bitte versuchen Sie es erneut.",
        variant: "destructive",
      });
    },
  });

  // Handlers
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

  const handleAssignItem = (itemId: string, userId: string, userName: string, checklistId: string) => {
    assignItemMutation.mutate({ id: itemId, checklistId, userId, userName });
  };

  const handleUnassignItem = (itemId: string, checklistId: string) => {
    unassignItemMutation.mutate({ id: itemId, checklistId });
  };

  const handleCreateTemplate = (data: { title: string; description?: string }) => {
    createTemplateMutation.mutate(data);
  };

  const handleEditTemplate = (id: string, data: { title: string; description?: string }) => {
    updateTemplateMutation.mutate({ id, data });
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm("Sind Sie sicher, dass Sie diese Vorlage löschen möchten?")) {
      deleteTemplateMutation.mutate(id);
    }
  };

  const handleAddTemplateItem = (templateId: string, data: { text: string; priority?: string }) => {
    createTemplateItemMutation.mutate({ templateId, data });
  };

  const handleDeleteTemplateItem = (itemId: string, templateId: string) => {
    deleteTemplateItemMutation.mutate({ id: itemId, templateId });
  };

  const handleCreateFromTemplate = (templateId: string) => {
    createChecklistFromTemplateMutation.mutate(templateId);
  };

  const handleSaveAsTemplate = (checklistId: string, data: { title: string; description?: string }) => {
    saveAsTemplateMutation.mutate({ checklistId, data });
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
        {activeTab === "checklists" ? (
          <Button onClick={() => setIsCreateFromTemplateOpen(true)} data-testid="button-create-checklist">
            <Plus className="w-4 h-4 mr-2" />
            Neue Checkliste
          </Button>
        ) : (
          <Button onClick={() => setIsCreateTemplateOpen(true)} data-testid="button-create-template">
            <Plus className="w-4 h-4 mr-2" />
            Neue Vorlage
          </Button>
        )}
      </header>

      <main className="p-6 max-w-5xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="checklists" className="gap-2" data-testid="tab-checklists">
              <ClipboardList className="w-4 h-4" />
              Checklisten
            </TabsTrigger>
            <TabsTrigger value="templates" className="gap-2" data-testid="tab-templates">
              <FileText className="w-4 h-4" />
              Vorlagen
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checklists">
            <FilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              filters={filters}
              onFiltersChange={setFilters}
            />
            {checklists.length === 0 ? (
              <EmptyState onCreateChecklist={() => setIsCreateFromTemplateOpen(true)} />
            ) : (
              <div className="space-y-4">
                {checklists
                  .filter((checklist) => 
                    !searchQuery || checklist.title.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((checklist) => (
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
                    onSaveAsTemplate={(checklist) => {
                      setSelectedChecklist(checklist);
                      setIsSaveAsTemplateOpen(true);
                    }}
                    onAssignItem={handleAssignItem}
                    onUnassignItem={handleUnassignItem}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="templates">
            {templatesLoading ? (
              <LoadingState />
            ) : templates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-6" data-testid="empty-templates">
                <div className="rounded-lg bg-muted/30 p-6 mb-6">
                  <FileText className="w-16 h-16 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">Noch keine Vorlagen</h3>
                <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
                  Erstellen Sie Vorlagen für häufig verwendete Checklisten, um Zeit zu sparen.
                </p>
                <Button onClick={() => setIsCreateTemplateOpen(true)} data-testid="button-create-first-template">
                  <Plus className="w-4 h-4 mr-2" />
                  Vorlage erstellen
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {templates.map((template) => (
                  <TemplateCardContainer
                    key={template.id}
                    template={template}
                    onDelete={handleDeleteTemplate}
                    onEdit={(template) => {
                      setSelectedTemplate(template);
                      setIsEditTemplateOpen(true);
                    }}
                    onAddItem={(templateId) => {
                      setSelectedTemplateId(templateId);
                      setIsAddTemplateItemOpen(true);
                    }}
                    onDeleteItem={handleDeleteTemplateItem}
                    onCreateChecklist={handleCreateFromTemplate}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Checklist Dialogs */}
      <CreateChecklistDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={handleCreateChecklist}
        isPending={createChecklistMutation.isPending}
      />

      <CreateFromTemplateDialog
        open={isCreateFromTemplateOpen}
        onOpenChange={setIsCreateFromTemplateOpen}
        onSelectTemplate={handleCreateFromTemplate}
        onCreateEmpty={() => {
          setIsCreateFromTemplateOpen(false);
          setIsCreateOpen(true);
        }}
        isPending={createChecklistFromTemplateMutation.isPending}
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

      <SaveAsTemplateDialog
        open={isSaveAsTemplateOpen}
        onOpenChange={setIsSaveAsTemplateOpen}
        checklist={selectedChecklist}
        onSubmit={handleSaveAsTemplate}
        isPending={saveAsTemplateMutation.isPending}
      />

      {/* Template Dialogs */}
      <CreateTemplateDialog
        open={isCreateTemplateOpen}
        onOpenChange={setIsCreateTemplateOpen}
        onSubmit={handleCreateTemplate}
        isPending={createTemplateMutation.isPending}
      />

      <EditTemplateDialog
        open={isEditTemplateOpen}
        onOpenChange={setIsEditTemplateOpen}
        template={selectedTemplate}
        onSubmit={handleEditTemplate}
        isPending={updateTemplateMutation.isPending}
      />

      <CreateTemplateItemDialog
        open={isAddTemplateItemOpen}
        onOpenChange={setIsAddTemplateItemOpen}
        templateId={selectedTemplateId}
        onSubmit={handleAddTemplateItem}
        isPending={createTemplateItemMutation.isPending}
      />
    </div>
  );
}
