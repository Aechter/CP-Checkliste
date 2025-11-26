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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const createTemplateItemFormSchema = z.object({
  text: z.string().min(1, "Beschreibung ist erforderlich").max(500, "Text ist zu lang"),
  priority: z.enum(["low", "medium", "high"]).optional(),
});

type CreateTemplateItemFormValues = z.infer<typeof createTemplateItemFormSchema>;

interface CreateTemplateItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateId: string | null;
  onSubmit: (templateId: string, data: CreateTemplateItemFormValues) => void;
  isPending?: boolean;
}

export function CreateTemplateItemDialog({
  open,
  onOpenChange,
  templateId,
  onSubmit,
  isPending,
}: CreateTemplateItemDialogProps) {
  const form = useForm<CreateTemplateItemFormValues>({
    resolver: zodResolver(createTemplateItemFormSchema),
    defaultValues: {
      text: "",
      priority: undefined,
    },
  });

  const handleSubmit = (data: CreateTemplateItemFormValues) => {
    if (templateId) {
      onSubmit(templateId, data);
      form.reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="dialog-create-template-item">
        <DialogHeader>
          <DialogTitle>Aufgabe zur Vorlage hinzufügen</DialogTitle>
          <DialogDescription>
            Fügen Sie eine neue Aufgabe zu dieser Vorlage hinzu.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Beschreibung</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="z.B. Sicherheitsausrüstung prüfen"
                      {...field}
                      data-testid="input-template-item-text"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priorität (Optional)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-template-item-priority">
                        <SelectValue placeholder="Priorität wählen" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Niedrig</SelectItem>
                      <SelectItem value="medium">Mittel</SelectItem>
                      <SelectItem value="high">Hoch</SelectItem>
                    </SelectContent>
                  </Select>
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
                data-testid="button-cancel-template-item"
              >
                Abbrechen
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-add-template-item">
                {isPending ? "Wird hinzugefügt..." : "Aufgabe hinzufügen"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
