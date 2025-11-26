import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as WorkspaceAPI from "trimble-connect-workspace-api";
import { apiRequest } from "@/lib/queryClient";

interface TrimbleUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
}

export interface TeamMember {
  id: string;
  projectId: string;
  displayName: string;
  email: string | null;
  role: string | null;
  lastSynced: Date | null;
}

type ViewContext = "project_workspace" | "model_view" | "standalone";

interface TrimbleConnectContextValue {
  api: any | null;
  project: any | null;
  user: TrimbleUser | null;
  accessToken: string | null;
  teamMembers: TeamMember[];
  isLoading: boolean;
  error: Error | null;
  viewContext: ViewContext;
  selectedObjects: string[];
  refreshTeamMembers: () => Promise<void>;
  highlightObjects: (objectIds: string[]) => Promise<void>;
  selectObjects: (objectIds: string[]) => Promise<void>;
  getSnapshot: () => Promise<string | null>;
}

const TrimbleConnectContext = createContext<TrimbleConnectContextValue>({
  api: null,
  project: null,
  user: null,
  accessToken: null,
  teamMembers: [],
  isLoading: true,
  error: null,
  viewContext: "standalone",
  selectedObjects: [],
  refreshTeamMembers: async () => {},
  highlightObjects: async () => {},
  selectObjects: async () => {},
  getSnapshot: async () => null,
});

export function useTrimbleConnect() {
  const context = useContext(TrimbleConnectContext);
  if (!context) {
    throw new Error("useTrimbleConnect must be used within TrimbleConnectProvider");
  }
  return context;
}

interface TrimbleConnectProviderProps {
  children: ReactNode;
}

export function TrimbleConnectProvider({ children }: TrimbleConnectProviderProps) {
  const [api, setApi] = useState<any | null>(null);
  const [project, setProject] = useState<any | null>(null);
  const [user, setUser] = useState<TrimbleUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [viewContext, setViewContext] = useState<ViewContext>("standalone");
  const [selectedObjects, setSelectedObjects] = useState<string[]>([]);

  const refreshTeamMembers = async () => {
    if (!project?.id) return;
    try {
      const response = await fetch(`/api/team-members?projectId=${project.id}`);
      if (response.ok) {
        const members = await response.json();
        setTeamMembers(members);
      }
    } catch (err) {
      console.error("Failed to fetch team members:", err);
    }
  };

  const syncTeamMembersFromTrimble = async (token: string, projectId: string) => {
    try {
      const response = await fetch(`https://app.connect.trimble.com/tc/api/2.0/projects/${projectId}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const trimbleMembers = await response.json();
        const members = trimbleMembers.map((m: any) => ({
          id: m.id,
          projectId,
          displayName: `${m.firstName || ""} ${m.lastName || ""}`.trim() || m.email || "Unbekannt",
          email: m.email || null,
          role: m.role || null,
        }));
        await apiRequest("POST", "/api/team-members/sync", { projectId, members });
        await refreshTeamMembers();
      }
    } catch (err) {
      console.error("Failed to sync team members from Trimble:", err);
    }
  };

  const highlightObjects = async (objectIds: string[]) => {
    if (!api?.viewer) return;
    try {
      await api.viewer.setSelection({ objects: objectIds });
    } catch (err) {
      console.error("Failed to highlight objects:", err);
    }
  };

  const selectObjects = async (objectIds: string[]) => {
    if (!api?.viewer) return;
    try {
      await api.viewer.setSelection({ objects: objectIds });
      if (objectIds.length > 0) {
        await api.viewer.setCamera(objectIds, { fitToView: true });
      }
    } catch (err) {
      console.error("Failed to select objects:", err);
    }
  };

  const getSnapshot = async (): Promise<string | null> => {
    if (!api?.viewer) return null;
    try {
      return await api.viewer.getSnapshot();
    } catch (err) {
      console.error("Failed to get snapshot:", err);
      return null;
    }
  };

  useEffect(() => {
    async function initializeExtension() {
      try {
        let currentToken: string | null = null;
        let detectedContext: ViewContext = "standalone";

        const extensionAPI = await WorkspaceAPI.connect(
          window.parent,
          (event: string, args: any) => {
            switch (event) {
              case "extension.command":
                console.log("Command executed:", args.data);
                break;
              case "extension.accessToken":
                console.log("Access token received");
                currentToken = args.data;
                setAccessToken(args.data);
                fetchUserInfo(args.data);
                break;
              case "extension.userSettingsChanged":
                console.log("User settings changed");
                break;
              case "viewer.selectionChanged":
                console.log("Selection changed:", args);
                if (args?.data?.objects) {
                  setSelectedObjects(args.data.objects);
                }
                break;
              default:
                break;
            }
          },
          30000
        );

        setApi(extensionAPI);

        // Detect context based on available APIs
        if (extensionAPI.viewer) {
          detectedContext = "model_view";
          console.log("Running in Model View context");
        } else if (extensionAPI.project) {
          detectedContext = "project_workspace";
          console.log("Running in Project Workspace context");
        }
        setViewContext(detectedContext);

        const mainMenu = {
          title: "CP-Checklisten",
          icon: "https://api.iconify.design/lucide:clipboard-list.svg",
          command: "main_menu_clicked",
          subMenus: [
            {
              title: "Alle Checklisten",
              icon: "https://api.iconify.design/lucide:list-checks.svg",
              command: "view_all_checklists",
            },
            {
              title: "Vorlagen",
              icon: "https://api.iconify.design/lucide:file-text.svg",
              command: "view_templates",
            },
          ],
        };

        extensionAPI.ui.setMenu(mainMenu);
        extensionAPI.ui.setActiveMenuItem("view_all_checklists");

        // Get current project - works in both contexts
        const currentProject = await extensionAPI.project.getCurrentProject();
        setProject(currentProject);

        // Load cached team members first
        if (currentProject?.id) {
          try {
            const membersResponse = await fetch(`/api/team-members?projectId=${currentProject.id}`);
            if (membersResponse.ok) {
              const cachedMembers = await membersResponse.json();
              setTeamMembers(cachedMembers);
            }
          } catch (err) {
            console.error("Failed to load cached team members:", err);
          }
        }

        // Request permission to get access token for user info
        try {
          const permissionResult = await extensionAPI.extension.getPermission("accesstoken");
          if (permissionResult === "granted" && currentToken) {
            await fetchUserInfo(currentToken);
            // Sync team members from Trimble
            if (currentProject?.id) {
              await syncTeamMembersFromTrimble(currentToken, currentProject.id);
            }
          }
        } catch (permErr) {
          console.log("Permission request not available:", permErr);
          // Create demo user if permission not available
          setUser({
            id: "demo-user",
            email: "demo@example.com",
            firstName: "Demo",
            lastName: "Benutzer",
            displayName: "Demo Benutzer",
          });
        }

        setIsLoading(false);
      } catch (err) {
        console.error("Failed to initialize Trimble Connect extension:", err);
        // Running in standalone mode - set demo values
        const demoUser = {
          id: "demo-user",
          email: "demo@example.com",
          firstName: "Demo",
          lastName: "Benutzer",
          displayName: "Demo Benutzer",
        };
        setUser(demoUser);
        setProject({ id: "demo-project", name: "Demo Projekt" });
        setTeamMembers([
          { id: "demo-user", projectId: "demo-project", displayName: "Demo Benutzer", email: "demo@example.com", role: "admin", lastSynced: null },
          { id: "demo-user-2", projectId: "demo-project", displayName: "Max Mustermann", email: "max@example.com", role: "member", lastSynced: null },
          { id: "demo-user-3", projectId: "demo-project", displayName: "Anna Schmidt", email: "anna@example.com", role: "member", lastSynced: null },
        ]);
        setViewContext("standalone");
        setError(null);
        setIsLoading(false);
      }
    }

    async function fetchUserInfo(token: string) {
      try {
        const response = await fetch("https://app.connect.trimble.com/tc/api/2.0/users/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const userData = await response.json();
          setUser({
            id: userData.id,
            email: userData.email || "",
            firstName: userData.firstName || "",
            lastName: userData.lastName || "",
            displayName: `${userData.firstName || ""} ${userData.lastName || ""}`.trim() || userData.email || "Unbekannt",
          });
        }
      } catch (err) {
        console.error("Failed to fetch user info:", err);
      }
    }

    initializeExtension();
  }, []);

  return (
    <TrimbleConnectContext.Provider 
      value={{ 
        api, 
        project, 
        user, 
        accessToken, 
        teamMembers, 
        isLoading, 
        error, 
        viewContext,
        selectedObjects,
        refreshTeamMembers,
        highlightObjects,
        selectObjects,
        getSnapshot,
      }}
    >
      {children}
    </TrimbleConnectContext.Provider>
  );
}
