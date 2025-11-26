import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { Checklist } from "@shared/schema";
import { useEffect } from "react";

const saveAsTemplateFormSchema = z.object({
  title: z.string().min(1, "Titel ist erforderlich").max(200, "Titel ist zu lang"),
  description: z.string().max(500, "Beschreibung ist zu lang").optional(),
});

type SaveAsTemplateFormValues = z.infer<typeof saveAsTemplateFormSchema>;

interface SaveAsTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  checklist: Checklist | null;
  onSubmit: (checklistId: string, data: SaveAsTemplateFormValues) => void;
  isPending?: boolean;
}

export function SaveAsTemplateDialog({
  open,
  onOpenChange,
  checklist,
  onSubmit,
  isPending,
}: SaveAsTemplateDialogProps) {
  const form = useForm<SaveAsTemplateFormValues>({
    resolver: zodResolver(saveAsTemplateFormSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (checklist) {
      form.reset({ 
        title: `${checklist.title} (Vorlage)`,
        description: "" 
      });
    }
  }, [checklist, form]);

  const handleSubmit = (data: SaveAsTemplateFormValues) => {
    if (checklist) {
      onSubmit(checklist.id, data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-save-as-template">
        <DialogHeader>
          <DialogTitle>Als Vorlage speichern</DialogTitle>
          <DialogDescription>
            Speichern Sie diese Checkliste als wiederverwendbare Vorlage.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titel der Vorlage</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="z.B. Baustelleninspektion"
                      {...field}
                      data-testid="input-save-template-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Beschreibung (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Kurze Beschreibung der Vorlage..."
                      className="resize-none"
                      {...field}
                      data-testid="input-save-template-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
                data-testid="button-cancel-save-template"
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-save-as-template">
                {isPending ? "Wird gespeichert..." : "Als Vorlage speichern"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
