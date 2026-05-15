import * as React from "react";
import { useForm } from "react-hook-form";
import { FileText, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useSales, useUpdateSale } from "@/hooks/use-erp-data";
import { toast } from "sonner";

export function FactureDialog({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const { data: sales } = useSales();
  const updateSale = useUpdateSale();

  const { handleSubmit, reset, setValue } = useForm();

  const onSubmit = async (data: any) => {
    try {
      if (!data.vente_id) {
        toast.error("Veuillez sélectionner une vente");
        return;
      }

      await updateSale.mutateAsync({
        id: data.vente_id,
        statut: "Émise"
      });

      toast.success("Facture générée avec succès");
      reset();
      setOpen(false);
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle Facture
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Générer une Facture</DialogTitle>
            <DialogDescription>Transformez une vente en facture officielle.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Vente à facturer</Label>
              <Select onValueChange={(v) => setValue("vente_id", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une vente" />
                </SelectTrigger>
                <SelectContent>
                  {sales?.filter((s: any) => s.statut === "En attente" || !s.statut).map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.reference} - {s.clients?.nom || "Divers"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={updateSale.isPending} className="w-full">
              {updateSale.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Générer la facture
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
