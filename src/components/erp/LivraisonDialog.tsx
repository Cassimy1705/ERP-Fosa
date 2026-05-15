import * as React from "react";
import { useForm } from "react-hook-form";
import { Truck, Loader2, Plus } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSales, useEmployees, useCreateDelivery } from "@/hooks/use-erp-data";
import { toast } from "sonner";

export function LivraisonDialog({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const { data: sales } = useSales();
  const { data: employees } = useEmployees();
  const createDelivery = useCreateDelivery();

  const { register, handleSubmit, reset, setValue } = useForm();

  const onSubmit = async (data: any) => {
    try {
      await createDelivery.mutateAsync({
        vente_id: data.vente_id,
        livreur_id: data.livreur_id,
        zone: data.zone,
        statut: "Préparé"
      });

      toast.success("Bon de livraison créé");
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
            Nouveau BL
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Créer un Bon de Livraison</DialogTitle>
            <DialogDescription>Associez une vente à un livreur.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Vente concernée</Label>
              <Select onValueChange={(v) => setValue("vente_id", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une vente" />
                </SelectTrigger>
                <SelectContent>
                  {sales?.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.reference} - {s.clients?.nom || "Divers"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Livreur</Label>
              <Select onValueChange={(v) => setValue("livreur_id", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Assigner un livreur" />
                </SelectTrigger>
                <SelectContent>
                  {employees?.filter((e: any) => e.poste?.toLowerCase().includes("livreur") || e.poste?.toLowerCase().includes("vendeur")).map((e: any) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.nom}
                    </SelectItem>
                  ))}
                  <SelectItem value="ext">Prestataire externe</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="zone">Zone de livraison</Label>
              <Input id="zone" {...register("zone")} placeholder="ex: Analakely, Ivandry..." />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={createDelivery.isPending} className="w-full">
              {createDelivery.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Générer le bon
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
