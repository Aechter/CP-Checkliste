import { useState } from "react";
import { MessageCircle, Send, Trash2, User } from "lucide-react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useTrimbleConnect } from "@/contexts/TrimbleConnectContext";
import type { Comment, ChecklistItem } from "@shared/schema";

interface CommentsDrawerProps {
  item: ChecklistItem;
}

export function CommentsDrawer({ item }: CommentsDrawerProps) {
  const [open, setOpen] = useState(false);
  const [newComment, setNewComment] = useState("");
  const { user } = useTrimbleConnect();

  const { data: comments = [], isLoading } = useQuery<Comment[]>({
    queryKey: ["/api/items", item.id, "comments"],
    queryFn: async () => {
      const response = await fetch(`/api/items/${item.id}/comments`);
      if (!response.ok) throw new Error("Failed to fetch comments");
      return response.json();
    },
    enabled: open,
  });

  const { data: commentCount } = useQuery<{ count: number }>({
    queryKey: ["/api/items", item.id, "comments", "count"],
    queryFn: async () => {
      const response = await fetch(`/api/items/${item.id}/comments/count`);
      if (!response.ok) throw new Error("Failed to fetch comment count");
      return response.json();
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: async (text: string) => {
      return apiRequest("POST", `/api/items/${item.id}/comments`, {
        text,
        createdBy: user?.id,
        createdByName: user?.displayName,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items", item.id, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items", item.id, "comments", "count"] });
      setNewComment("");
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      return apiRequest("DELETE", `/api/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/items", item.id, "comments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items", item.id, "comments", "count"] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      createCommentMutation.mutate(newComment.trim());
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const count = commentCount?.count ?? 0;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 relative"
          data-testid={`button-comments-${item.id}`}
        >
          <MessageCircle className="w-4 h-4" />
          {count > 0 && (
            <Badge
              variant="secondary"
              className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]"
            >
              {count}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Kommentare</SheetTitle>
          <SheetDescription className="text-sm line-clamp-2">
            {item.text}
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col h-[calc(100vh-12rem)]">
          <ScrollArea className="flex-1 py-4">
            {isLoading ? (
              <div className="text-center text-muted-foreground py-8">
                Lade Kommentare...
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                Noch keine Kommentare vorhanden.
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex gap-3 group"
                    data-testid={`comment-${comment.id}`}
                  >
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs">
                        {comment.createdByName
                          ? getInitials(comment.createdByName)
                          : <User className="w-3 h-3" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">
                          {comment.createdByName || "Unbekannt"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(comment.createdAt!), "d. MMM yyyy, HH:mm", {
                            locale: de,
                          })}
                        </span>
                        {user?.id === comment.createdBy && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity ml-auto"
                            onClick={() => deleteCommentMutation.mutate(comment.id)}
                            data-testid={`button-delete-comment-${comment.id}`}
                          >
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        )}
                      </div>
                      <p className="text-sm mt-1 whitespace-pre-wrap break-words">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          <form onSubmit={handleSubmit} className="pt-4 border-t">
            <div className="flex gap-2">
              <Textarea
                placeholder="Kommentar schreiben..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="resize-none min-h-[80px]"
                data-testid="input-new-comment"
              />
            </div>
            <div className="flex justify-end mt-2">
              <Button
                type="submit"
                size="sm"
                disabled={!newComment.trim() || createCommentMutation.isPending}
                data-testid="button-submit-comment"
              >
                <Send className="w-4 h-4 mr-2" />
                Senden
              </Button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
