import * as React from "react";
import { useForm } from "react-hook-form";
import { Wallet, Loader2, CheckCircle2 } from "lucide-react";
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
import { useUpdateSale } from "@/hooks/use-erp-data";
import { toast } from "sonner";
import { fmtAr } from "@/lib/format";

export function PaymentDialog({ sale, children }: { sale: any; children?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const updateSale = useUpdateSale();
  
  const total = sale.montant_total;
  const alreadyPaid = sale.montant_paye || 0;
  const remaining = total - alreadyPaid;

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      amount: remaining,
    },
  });

  const onSubmit = async (data: any) => {
    try {
      const paymentAmount = parseFloat(data.amount);
      const newPaidTotal = alreadyPaid + paymentAmount;
      
      let newStatut = "Partielle";
      if (newPaidTotal >= total) {
        newStatut = "Payée";
      }

      await updateSale.mutateAsync({
        id: sale.id,
        montant_paye: newPaidTotal,
        statut: newStatut
      });

      toast.success(newStatut === "Payée" ? "Facture entièrement soldée" : "Paiement partiel enregistré");
      setOpen(false);
      reset();
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm" className="gap-2">
            <Wallet className="h-4 w-4" /> Encaisser
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Enregistrer un paiement</DialogTitle>
            <DialogDescription>
              Facture {sale.reference} • Total: {fmtAr(total)}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="flex justify-between p-3 bg-muted rounded-lg text-sm">
              <div>
                <div className="text-muted-foreground">Déjà payé</div>
                <div className="font-bold">{fmtAr(alreadyPaid)}</div>
              </div>
              <div className="text-right">
                <div className="text-muted-foreground">Reste à payer</div>
                <div className="font-bold text-destructive">{fmtAr(remaining)}</div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Montant du versement (Ar)</Label>
              <Input 
                id="amount" 
                type="number" 
                {...register("amount", { required: true, min: 1 })} 
                placeholder="Entrez le montant reçu"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={updateSale.isPending} className="w-full gap-2">
              {updateSale.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Valider le paiement
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
