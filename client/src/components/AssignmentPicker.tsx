import { useState } from "react";
import { UserPlus, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useTrimbleConnect, type TeamMember } from "@/contexts/TrimbleConnectContext";

interface AssignmentPickerProps {
  assignedTo: string | null;
  assignedToName: string | null;
  onAssign: (userId: string, userName: string) => void;
  onUnassign: () => void;
  disabled?: boolean;
}

export function AssignmentPicker({
  assignedTo,
  assignedToName,
  onAssign,
  onUnassign,
  disabled = false,
}: AssignmentPickerProps) {
  const [open, setOpen] = useState(false);
  const { teamMembers } = useTrimbleConnect();

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSelect = (member: TeamMember) => {
    onAssign(member.id, member.displayName);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="h-8 w-8"
          data-testid="button-assignment"
        >
          {assignedTo ? (
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">
                {getInitials(assignedToName || "?")}
              </AvatarFallback>
            </Avatar>
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="end">
        <Command>
          <CommandInput placeholder="Team-Mitglied suchen..." />
          <CommandList>
            <CommandEmpty>Keine Mitglieder gefunden.</CommandEmpty>
            <CommandGroup heading="Team-Mitglieder">
              {teamMembers.map((member) => (
                <CommandItem
                  key={member.id}
                  onSelect={() => handleSelect(member)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">
                      {getInitials(member.displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex-1">{member.displayName}</span>
                  {assignedTo === member.id && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            {assignedTo && (
              <CommandGroup>
                <CommandItem
                  onSelect={() => {
                    onUnassign();
                    setOpen(false);
                  }}
                  className="flex items-center gap-2 cursor-pointer text-destructive"
                >
                  <X className="w-4 h-4" />
                  <span>Zuweisung entfernen</span>
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
