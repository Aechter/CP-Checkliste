import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as Extensions from "trimble-connect-project-workspace-api";
import type { TCExtensionAPI } from "trimble-connect-project-workspace-api/lib/api";
import type { ConnectProject } from "trimble-connect-project-workspace-api/lib/ConnectProject";

interface TrimbleConnectContextValue {
  api: TCExtensionAPI | null;
  project: ConnectProject | null;
  isLoading: boolean;
  error: Error | null;
}

const TrimbleConnectContext = createContext<TrimbleConnectContextValue>({
  api: null,
  project: null,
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
  const [api, setApi] = useState<TCExtensionAPI | null>(null);
  const [project, setProject] = useState<ConnectProject | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function initializeExtension() {
      try {
        const extensionAPI = await Extensions.connect(
          window.parent,
          (event, args) => {
            switch (event) {
              case "extension.command":
                console.log("Command executed:", args.data);
                break;
              case "extension.accessToken":
                console.log("Access token received");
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
          title: "Checklists",
          icon: "https://api.iconify.design/lucide:clipboard-list.svg",
          command: "main_menu_clicked",
          subMenus: [
            {
              title: "All Checklists",
              icon: "https://api.iconify.design/lucide:list-checks.svg",
              command: "view_all_checklists",
            },
            {
              title: "Create Checklist",
              icon: "https://api.iconify.design/lucide:plus-circle.svg",
              command: "create_checklist",
            },
          ],
        };

        extensionAPI.ui.setMenu(mainMenu);
        extensionAPI.ui.setActiveMenuItem("view_all_checklists");

        const currentProject = await extensionAPI.project.getCurrentProject();
        setProject(currentProject);

        setIsLoading(false);
      } catch (err) {
        console.error("Failed to initialize Trimble Connect extension:", err);
        setError(err instanceof Error ? err : new Error("Unknown error"));
        setIsLoading(false);
      }
    }

    initializeExtension();
  }, []);

  return (
    <TrimbleConnectContext.Provider value={{ api, project, isLoading, error }}>
      {children}
    </TrimbleConnectContext.Provider>
  );
}
