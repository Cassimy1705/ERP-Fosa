import * as React from "react";
import { useForm } from "react-hook-form";
import { Plus, Loader2, ShoppingCart } from "lucide-react";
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
import { useCreatePurchase, useUpdatePurchase, useVendors } from "@/hooks/use-erp-data";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function PurchaseDialog({ children, purchase }: { children?: React.ReactNode; purchase?: any }) {
  const [open, setOpen] = React.useState(false);
  const { data: vendors } = useVendors();
  const createPurchase = useCreatePurchase();
  const updatePurchase = useUpdatePurchase();
  const isEditing = !!purchase;

  const { register, handleSubmit, reset, setValue } = useForm({
    defaultValues: purchase || {
      reference: "",
      fournisseur_id: "",
      montant_total: 0,
      statut: "Confirmé",
    },
  });

  React.useEffect(() => {
    if (open && purchase) {
      reset(purchase);
    } else if (open && !purchase) {
      reset({
        reference: `BC-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000).toString().padStart(3, "0")}`,
        fournisseur_id: "",
        montant_total: 0,
        statut: "Confirmé",
      });
    }
  }, [open, purchase, reset]);

  const onSubmit = async (data: any) => {
    try {
      // Nettoyage des données pour ne pas envoyer d'objets joints (comme 'fournisseurs') à Supabase
      const { fournisseurs, ...cleanData } = data;

      if (isEditing) {
        await updatePurchase.mutateAsync({
          id: purchase.id,
          ...cleanData,
          montant_total: parseFloat(data.montant_total),
        });
        toast.success("Bon de commande mis à jour");
      } else {
        await createPurchase.mutateAsync({
          ...cleanData,
          montant_total: parseFloat(data.montant_total),
        });
        toast.success("Bon de commande créé");
      }
      setOpen(false);
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  const isPending = createPurchase.isPending || updatePurchase.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nouveau BC
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Modifier le bon de commande" : "Créer un bon de commande"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Modifiez les détails de l'achat." : "Enregistrez un nouvel achat auprès d'un fournisseur."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reference">Référence BC</Label>
              <Input id="reference" {...register("reference", { required: true })} placeholder="ex: BC-2025-001" />
            </div>
            <div className="space-y-2">
              <Label>Fournisseur</Label>
              <Select onValueChange={(v) => setValue("fournisseur_id", v)} defaultValue={purchase?.fournisseur_id}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un fournisseur" />
                </SelectTrigger>
                <SelectContent>
                  {vendors?.map((v: any) => (
                    <SelectItem key={v.id} value={v.id}>{v.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="montant_total">Montant Total (Ar)</Label>
                <Input id="montant_total" type="number" {...register("montant_total", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="statut">Statut</Label>
                <Select onValueChange={(v) => setValue("statut", v)} defaultValue={purchase?.statut || "Confirmé"}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Brouillon">Brouillon</SelectItem>
                    <SelectItem value="Confirmé">Confirmé</SelectItem>
                    <SelectItem value="En transit">En transit</SelectItem>
                    <SelectItem value="Réceptionné">Réceptionné</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Enregistrer les modifications" : "Créer le bon de commande"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
