import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as Extensions from "trimble-connect-project-workspace-api";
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

interface TrimbleConnectContextValue {
  api: any | null;
  project: any | null;
  user: TrimbleUser | null;
  accessToken: string | null;
  teamMembers: TeamMember[];
  isLoading: boolean;
  error: Error | null;
  refreshTeamMembers: () => Promise<void>;
}

const TrimbleConnectContext = createContext<TrimbleConnectContextValue>({
  api: null,
  project: null,
  user: null,
  accessToken: null,
  teamMembers: [],
  isLoading: true,
  error: null,
  refreshTeamMembers: async () => {},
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

  useEffect(() => {
    async function initializeExtension() {
      try {
        let currentToken: string | null = null;

        const extensionAPI = await Extensions.connect(
          window.parent,
          (event, args) => {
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
              default:
                break;
            }
          },
          30000
        );

        setApi(extensionAPI);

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
          }
        } catch (permErr) {
          console.log("Permission request not available (standalone mode):", permErr);
          // Running in standalone/demo mode - create demo user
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
    <TrimbleConnectContext.Provider value={{ api, project, user, accessToken, teamMembers, isLoading, error, refreshTeamMembers }}>
      {children}
    </TrimbleConnectContext.Provider>
  );
}
