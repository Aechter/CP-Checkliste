import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TrimbleConnectProvider } from "@/contexts/TrimbleConnectContext";
import ChecklistsPage from "@/pages/checklists";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={ChecklistsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <TrimbleConnectProvider>
          <Toaster />
          <Router />
        </TrimbleConnectProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
