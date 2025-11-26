import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as Extensions from "trimble-connect-project-workspace-api";

interface TrimbleUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
}

interface TrimbleConnectContextValue {
  api: any | null;
  project: any | null;
  user: TrimbleUser | null;
  accessToken: string | null;
  isLoading: boolean;
  error: Error | null;
}

const TrimbleConnectContext = createContext<TrimbleConnectContextValue>({
  api: null,
  project: null,
  user: null,
  accessToken: null,
  isLoading: true,
  error: null,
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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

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
        setUser({
          id: "demo-user",
          email: "demo@example.com",
          firstName: "Demo",
          lastName: "Benutzer",
          displayName: "Demo Benutzer",
        });
        setProject({ id: "demo-project", name: "Demo Projekt" });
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
    <TrimbleConnectContext.Provider value={{ api, project, user, accessToken, isLoading, error }}>
      {children}
    </TrimbleConnectContext.Provider>
  );
}
