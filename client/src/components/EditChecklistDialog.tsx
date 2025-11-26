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
import { Button } from "@/components/ui/button";
import type { Checklist } from "@shared/schema";
import { useEffect } from "react";

const editChecklistFormSchema = z.object({
  title: z.string().min(1, "Titel ist erforderlich").max(200, "Titel ist zu lang"),
});

type EditChecklistFormValues = z.infer<typeof editChecklistFormSchema>;

interface EditChecklistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  checklist: Checklist | null;
  onSubmit: (id: string, data: EditChecklistFormValues) => void;
  isPending?: boolean;
}

export function EditChecklistDialog({
  open,
  onOpenChange,
  checklist,
  onSubmit,
  isPending,
}: EditChecklistDialogProps) {
  const form = useForm<EditChecklistFormValues>({
    resolver: zodResolver(editChecklistFormSchema),
    defaultValues: {
      title: "",
    },
  });

  useEffect(() => {
    if (checklist) {
      form.reset({ title: checklist.title });
    }
  }, [checklist, form]);

  const handleSubmit = (data: EditChecklistFormValues) => {
    if (checklist) {
      onSubmit(checklist.id, data);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-edit-checklist">
        <DialogHeader>
          <DialogTitle>Checkliste bearbeiten</DialogTitle>
          <DialogDescription>
            Aktualisieren Sie den Titel Ihrer Checkliste.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titel der Checkliste</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="z.B. Bauvorbereitende Maßnahmen"
                      {...field}
                      data-testid="input-edit-title"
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
                data-testid="button-cancel-edit"
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-save">
                {isPending ? "Wird gespeichert..." : "Änderungen speichern"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
