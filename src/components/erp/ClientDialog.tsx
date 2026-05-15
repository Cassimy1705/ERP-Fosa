import * as React from "react";
import { useForm } from "react-hook-form";
import { UserPlus, Loader2 } from "lucide-react";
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
import { useCreateClient, useUpdateClient } from "@/hooks/use-erp-data";
import { toast } from "sonner";

export function ClientDialog({ children, client }: { children?: React.ReactNode; client?: any }) {
  const [open, setOpen] = React.useState(false);
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const isEditing = !!client;

  const { register, handleSubmit, reset } = useForm({
    defaultValues: client || {
      nom: "",
      telephone: "",
      email: "",
      adresse: "",
    },
  });

  React.useEffect(() => {
    if (open && client) {
      reset(client);
    } else if (open && !client) {
      reset({
        nom: "",
        telephone: "",
        email: "",
        adresse: "",
      });
    }
  }, [open, client, reset]);

  const onSubmit = async (data: any) => {
    try {
      if (isEditing) {
        await updateClient.mutateAsync({ id: client.id, ...data });
        toast.success("Client mis à jour");
      } else {
        await createClient.mutateAsync(data);
        toast.success("Client ajouté avec succès");
      }
      setOpen(false);
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  const isPending = createClient.isPending || updateClient.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm">
            <UserPlus className="h-4 w-4 mr-2" />
            Nouveau client
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Modifier le client" : "Ajouter un client"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Modifiez les informations du client." : "Enregistrez un nouveau client dans votre base de données."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nom">Nom du client</Label>
              <Input id="nom" {...register("nom", { required: true })} placeholder="ex: Boutique Soa" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telephone">Téléphone</Label>
              <Input id="telephone" {...register("telephone")} placeholder="ex: +261 34 00 000 00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} placeholder="ex: contact@boutique.mg" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="adresse">Adresse / Zone</Label>
              <Input id="adresse" {...register("adresse")} placeholder="ex: Analakely" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Mettre à jour" : "Enregistrer le client"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
