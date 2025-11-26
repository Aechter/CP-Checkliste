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
import type { Template } from "@shared/schema";
import { useEffect } from "react";

const editTemplateFormSchema = z.object({
  title: z.string().min(1, "Titel ist erforderlich").max(200, "Titel ist zu lang"),
  description: z.string().max(500, "Beschreibung ist zu lang").optional(),
});

type EditTemplateFormValues = z.infer<typeof editTemplateFormSchema>;

interface EditTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: Template | null;
  onSubmit: (id: string, data: EditTemplateFormValues) => void;
  isPending?: boolean;
}

export function EditTemplateDialog({
  open,
  onOpenChange,
  template,
  onSubmit,
  isPending,
}: EditTemplateDialogProps) {
  const form = useForm<EditTemplateFormValues>({
    resolver: zodResolver(editTemplateFormSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (template) {
      form.reset({ 
        title: template.title, 
        description: template.description || "" 
      });
    }
  }, [template, form]);

  const handleSubmit = (data: EditTemplateFormValues) => {
    if (template) {
      onSubmit(template.id, data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-edit-template">
        <DialogHeader>
          <DialogTitle>Vorlage bearbeiten</DialogTitle>
          <DialogDescription>
            Aktualisieren Sie die Details Ihrer Vorlage.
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
                      data-testid="input-edit-template-title"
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
                      data-testid="input-edit-template-description"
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
                data-testid="button-cancel-edit-template"
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-save-template">
                {isPending ? "Wird gespeichert..." : "Änderungen speichern"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
