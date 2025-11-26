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

const createTemplateFormSchema = z.object({
  title: z.string().min(1, "Titel ist erforderlich").max(200, "Titel ist zu lang"),
  description: z.string().max(500, "Beschreibung ist zu lang").optional(),
});

type CreateTemplateFormValues = z.infer<typeof createTemplateFormSchema>;

interface CreateTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateTemplateFormValues) => void;
  isPending?: boolean;
}

export function CreateTemplateDialog({
  open,
  onOpenChange,
  onSubmit,
  isPending,
}: CreateTemplateDialogProps) {
  const form = useForm<CreateTemplateFormValues>({
    resolver: zodResolver(createTemplateFormSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const handleSubmit = (data: CreateTemplateFormValues) => {
    onSubmit(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-create-template">
        <DialogHeader>
          <DialogTitle>Neue Vorlage erstellen</DialogTitle>
          <DialogDescription>
            Erstellen Sie eine wiederverwendbare Vorlage für häufig verwendete Checklisten.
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
                      data-testid="input-template-title"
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
                      data-testid="input-template-description"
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
                data-testid="button-cancel-template"
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-create-template">
                {isPending ? "Wird erstellt..." : "Vorlage erstellen"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
