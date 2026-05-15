import * as React from "react";
import { useForm } from "react-hook-form";
import { Plus, Loader2, UserCog } from "lucide-react";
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
import { useCreateEmployee, useUpdateEmployee } from "@/hooks/use-erp-data";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function EmployeeDialog({ children, employee }: { children?: React.ReactNode; employee?: any }) {
  const [open, setOpen] = React.useState(false);
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const isEditing = !!employee;

  const { register, handleSubmit, reset, setValue } = useForm({
    defaultValues: employee || {
      nom: "",
      poste: "",
      contrat: "CDI",
      salaire_brut: 0,
    },
  });

  React.useEffect(() => {
    if (open && employee) {
      reset(employee);
    } else if (open && !employee) {
      reset({
        nom: "",
        poste: "",
        contrat: "CDI",
        salaire_brut: 0,
      });
    }
  }, [open, employee, reset]);

  const onSubmit = async (data: any) => {
    try {
      // Nettoyage des données pour ne pas envoyer d'objets calculés (comme 'payroll') à Supabase
      const { payroll, ...cleanData } = data;
      
      if (isEditing) {
        await updateEmployee.mutateAsync({ 
          id: employee.id, 
          ...cleanData, 
          salaire_brut: parseFloat(data.salaire_brut) 
        });
        toast.success("Employé mis à jour");
      } else {
        await createEmployee.mutateAsync({ 
          ...cleanData, 
          salaire_brut: parseFloat(data.salaire_brut) 
        });
        toast.success("Employé ajouté avec succès");
      }
      setOpen(false);
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  const isPending = createEmployee.isPending || updateEmployee.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nouvel employé
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Modifier l'employé" : "Ajouter un employé"}</DialogTitle>
            <DialogDescription>
              {isEditing ? "Modifiez les informations du membre de l'équipe." : "Enregistrez un nouveau membre de votre équipe."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="nom">Nom complet</Label>
              <Input id="nom" {...register("nom", { required: true })} placeholder="ex: Jean Dupont" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="poste">Poste</Label>
                <Input id="poste" {...register("poste")} placeholder="ex: Vendeur" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contrat">Type de contrat</Label>
                <Select onValueChange={(v) => setValue("contrat", v)} defaultValue={employee?.contrat || "CDI"}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CDI">CDI</SelectItem>
                    <SelectItem value="CDD">CDD</SelectItem>
                    <SelectItem value="Stage">Stage</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="salaire_brut">Salaire Brut Mensuel (Ar)</Label>
              <Input id="salaire_brut" type="number" {...register("salaire_brut", { required: true })} placeholder="ex: 800000" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Mettre à jour" : "Enregistrer l'employé"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
