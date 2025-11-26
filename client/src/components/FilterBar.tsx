import { useState } from "react";
import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  filters: {
    priority?: string;
    completed?: boolean;
    hasAssignment?: boolean;
    overdue?: boolean;
  };
  onFiltersChange: (filters: FilterBarProps["filters"]) => void;
}

export function FilterBar({
  searchQuery,
  onSearchChange,
  filters,
  onFiltersChange,
}: FilterBarProps) {
  const activeFilterCount = Object.values(filters).filter((v) => v !== undefined).length;

  const handlePriorityChange = (priority: string | undefined) => {
    if (filters.priority === priority) {
      const { priority: _, ...rest } = filters;
      onFiltersChange(rest);
    } else {
      onFiltersChange({ ...filters, priority });
    }
  };

  const handleCompletedChange = (completed: boolean | undefined) => {
    if (filters.completed === completed) {
      const { completed: _, ...rest } = filters;
      onFiltersChange(rest);
    } else {
      onFiltersChange({ ...filters, completed });
    }
  };

  const handleAssignmentChange = () => {
    if (filters.hasAssignment !== undefined) {
      const { hasAssignment: _, ...rest } = filters;
      onFiltersChange(rest);
    } else {
      onFiltersChange({ ...filters, hasAssignment: true });
    }
  };

  const handleOverdueChange = () => {
    if (filters.overdue !== undefined) {
      const { overdue: _, ...rest } = filters;
      onFiltersChange(rest);
    } else {
      onFiltersChange({ ...filters, overdue: true });
    }
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  return (
    <div className="flex gap-2 items-center mb-4">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Checklisten durchsuchen..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" data-testid="button-filter">
            <Filter className="w-4 h-4 mr-2" />
            Filter
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-xs">
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="px-2 py-1.5 text-sm font-semibold">Priorität</div>
          <DropdownMenuCheckboxItem
            checked={filters.priority === "high"}
            onCheckedChange={() => handlePriorityChange("high")}
          >
            Hoch
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters.priority === "medium"}
            onCheckedChange={() => handlePriorityChange("medium")}
          >
            Mittel
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters.priority === "low"}
            onCheckedChange={() => handlePriorityChange("low")}
          >
            Niedrig
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <div className="px-2 py-1.5 text-sm font-semibold">Status</div>
          <DropdownMenuCheckboxItem
            checked={filters.completed === false}
            onCheckedChange={() => handleCompletedChange(false)}
          >
            Offen
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters.completed === true}
            onCheckedChange={() => handleCompletedChange(true)}
          >
            Erledigt
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={filters.overdue === true}
            onCheckedChange={handleOverdueChange}
          >
            Überfällig
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <div className="px-2 py-1.5 text-sm font-semibold">Zuweisung</div>
          <DropdownMenuCheckboxItem
            checked={filters.hasAssignment === true}
            onCheckedChange={handleAssignmentChange}
          >
            Zugewiesen
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {activeFilterCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearFilters} data-testid="button-clear-filters">
          <X className="w-4 h-4 mr-1" />
          Filter löschen
        </Button>
      )}
    </div>
  );
}
