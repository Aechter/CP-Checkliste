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

const createChecklistFormSchema = z.object({
  title: z.string().min(1, "Titel ist erforderlich").max(200, "Titel ist zu lang"),
});

type CreateChecklistFormValues = z.infer<typeof createChecklistFormSchema>;

interface CreateChecklistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateChecklistFormValues) => void;
  isPending?: boolean;
}

export function CreateChecklistDialog({
  open,
  onOpenChange,
  onSubmit,
  isPending,
}: CreateChecklistDialogProps) {
  const form = useForm<CreateChecklistFormValues>({
    resolver: zodResolver(createChecklistFormSchema),
    defaultValues: {
      title: "",
    },
  });

  const handleSubmit = (data: CreateChecklistFormValues) => {
    onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-create-checklist">
        <DialogHeader>
          <DialogTitle>Neue Checkliste erstellen</DialogTitle>
          <DialogDescription>
            Erstellen Sie eine neue Checkliste, um Aufgaben für Ihr Projekt zu organisieren.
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
                      data-testid="input-checklist-title"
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
                onClick={() => {
                  form.reset();
                  onOpenChange(false);
                }}
                disabled={isPending}
                data-testid="button-cancel"
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-create">
                {isPending ? "Wird erstellt..." : "Checkliste erstellen"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
