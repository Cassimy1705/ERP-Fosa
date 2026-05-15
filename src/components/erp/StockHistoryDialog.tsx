import * as React from "react";
import { History, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSales } from "@/hooks/use-erp-data";
import { fmtAr, fmtDate } from "@/lib/format";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export function StockHistoryDialog() {
  const { data: sales } = useSales();

  // Sorties de stock basées sur les ventes
  // Note: On pourrait aussi ajouter les entrées via les achats si on avait les items des achats
  const movements = sales?.map((s: any) => ({
    id: s.id,
    date: s.created_at,
    type: "Sortie (Vente)",
    ref: s.reference,
    montant: s.montant_total,
    icon: ArrowUpRight,
    color: "text-destructive"
  })) || [];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <History className="h-4 w-4 mr-2" />
          Mouvements
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            Historique des mouvements de stock
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[400px] mt-4 pr-4">
          <div className="space-y-4">
            {movements.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground italic">
                Aucun mouvement enregistré.
              </div>
            ) : (
              movements.map((m: any) => {
                const Icon = m.icon;
                return (
                  <div key={m.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full bg-muted ${m.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">{m.type}</div>
                        <div className="text-xs text-muted-foreground">{m.ref} • {fmtDate(m.date)}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-sm">{fmtAr(m.montant)}</div>
                      <Badge variant="outline" className="text-[10px]">Validé</Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
