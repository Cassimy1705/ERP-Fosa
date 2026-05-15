import * as React from "react";
import { useForm } from "react-hook-form";
import { Plus, Loader2, Globe } from "lucide-react";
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
import { useCreateVendor, useUpdateVendor } from "@/hooks/use-erp-data";
import { toast } from "sonner";

export function VendorDialog({ children, vendor }: { children?: React.ReactNode; vendor?: any }) {
  const [open, setOpen] = React.useState(false);
  const createVendor = useCreateVendor();
  const updateVendor = useUpdateVendor();
  const isEditing = !!vendor;

  const { register, handleSubmit, reset } = useForm({
    defaultValues: vendor || {
      nom: "",
      pays: "",
      contact: "",
    },
  });

  React.useEffect(() => {
    if (open && vendor) {
      reset(vendor);
    } else if (open && !vendor) {
      reset({
        nom: "",
        pays: "",
        contact: "",
      });
    }
  }, [open, vendor, reset]);

  const onSubmit = async (data: any) => {
    try {
      if (isEditing) {
        await updateVendor.mutateAsync({ id: vendor.id, ...data });
        toast.success("Fournisseur mis à jour");
      } else {
        await createVendor.mutateAsync(data);
        toast.success("Fournisseur ajouté avec succès");
      }
      setOpen(false);
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  const isPending = createVendor.isPending || updateVendor.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nouveau fournisseur
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Modifier le fournisseur" : "Ajouter un fournisseur"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Modifiez les informations du partenaire." : "Enregistrez un nouveau partenaire logistique."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nom">Nom de l'entreprise</Label>
              <Input id="nom" {...register("nom", { required: true })} placeholder="ex: Guangzhou Textile Co." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pays">Pays / Origine</Label>
              <Input id="pays" {...register("pays")} placeholder="ex: Chine" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact">Contact (Email/Tél)</Label>
              <Input id="contact" {...register("contact")} placeholder="ex: sales@factory.cn" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Mettre à jour" : "Enregistrer le fournisseur"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
