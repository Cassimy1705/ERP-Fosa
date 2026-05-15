import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Plus, Download, Mail, CheckCircle2, Clock, Truck, Globe, TrendingUp, ShoppingBag, ShoppingCart, Edit, Trash2 } from "lucide-react";
import { fmtAr, fmtDate } from "@/lib/format";
import { usePurchases, useVendors, useDeletePurchase, useDeleteVendor } from "@/hooks/use-erp-data";
import { VendorDialog } from "@/components/erp/VendorDialog";
import { PurchaseDialog } from "@/components/erp/PurchaseDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/achats")({
  component: AchatsPage,
});

const statutStyles: Record<string, string> = {
  "Brouillon": "bg-muted text-muted-foreground border-0",
  "Confirmé": "bg-info/15 text-info border-0",
  "En transit": "bg-warning/15 text-warning-foreground border-0",
  "Arrivé": "bg-primary/15 text-primary border-0",
  "Réceptionné": "bg-success/15 text-success border-0",
};

function AchatsPage() {
  const { data: purchases, isLoading: loadingPurchases } = usePurchases();
  const { data: vendors, isLoading: loadingVendors } = useVendors();
  const deletePurchase = useDeletePurchase();
  const deleteVendor = useDeleteVendor();

  // Statistiques réelles
  const bcEnCours = purchases?.filter((p: any) => p.statut === "En transit" || p.statut === "Confirmé").length || 0;
  const valeurAchats = purchases?.reduce((acc: number, p: any) => acc + (p.montant_total || 0), 0) || 0;
  const enTransit = purchases?.filter((p: any) => p.statut === "En transit").length || 0;
  const vendorsCount = vendors?.length || 0;

  const topVendors = vendors?.slice(0, 5) || [];

  const handleDeletePurchase = async (id: string, ref: string) => {
    if (confirm(`Supprimer le bon de commande ${ref} ?`)) {
      try {
        await deletePurchase.mutateAsync(id);
        toast.success("BC supprimé");
      } catch (error: any) {
        toast.error("Erreur", { description: error.message });
      }
    }
  };

  const handleDeleteVendor = async (id: string, name: string) => {
    if (confirm(`Supprimer le fournisseur "${name}" ?`)) {
      try {
        await deleteVendor.mutateAsync(id);
        toast.success("Fournisseur supprimé");
      } catch (error: any) {
        toast.error("Erreur", { description: error.message });
      }
    }
  };

  return (
    <AppShell
      title="Achats & Fournisseurs"
      subtitle="Cycle d'approvisionnement, commandes et réceptions"
      actions={
        <div className="flex gap-2">
          <VendorDialog />
          <PurchaseDialog />
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="BC EN COURS" value={bcEnCours.toString()} icon={ShoppingCart} tone="primary" />
        <StatCard label="VALEUR ACHATS MOIS" value={fmtAr(valeurAchats)} icon={ShoppingBag} tone="info" />
        <StatCard label="EN TRANSIT" value={enTransit.toString()} icon={Truck} tone="warning" />
        <StatCard label="FOURNISSEURS ACTIFS" value={vendorsCount.toString()} icon={Globe} tone="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b"><CardTitle>Bons de commande</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/30 border-b">
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-6 py-3 font-medium">Référence</th>
                    <th className="px-6 py-3 font-medium">Fournisseur</th>
                    <th className="px-6 py-3 font-medium text-right">Montant</th>
                    <th className="px-6 py-3 font-medium">Statut</th>
                    <th className="px-6 py-3 font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                {loadingPurchases ? (
                  <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground italic">Chargement des bons de commande...</td></tr>
                ) : purchases?.length === 0 ? (
                  <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground italic">Aucun bon de commande enregistré.</td></tr>
                ) : (
                  purchases?.map((p: any) => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3 font-mono text-xs text-primary">{p.reference}</td>
                      <td className="px-6 py-3">
                        <div className="font-medium">{p.fournisseurs?.nom}</div>
                        <div className="text-[10px] text-muted-foreground uppercase">{p.fournisseurs?.pays}</div>
                      </td>
                      <td className="px-6 py-3 font-semibold text-right">{fmtAr(p.montant_total)}</td>
                      <td className="px-6 py-3"><Badge className={statutStyles[p.statut] || statutStyles["Confirmé"]}>{p.statut}</Badge></td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <PurchaseDialog purchase={p}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </PurchaseDialog>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeletePurchase(p.id, p.reference)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b"><CardTitle>Annuaire fournisseurs</CardTitle></CardHeader>
          <CardContent className="p-0">
            {loadingVendors ? (
              <div className="text-center py-6 text-muted-foreground italic">Chargement...</div>
            ) : vendorsCount === 0 ? (
              <div className="text-center py-6 text-muted-foreground italic">Aucun fournisseur.</div>
            ) : (
              <div className="divide-y">
                {vendors.map((v: any) => (
                  <div key={v.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                    <div className="space-y-0.5">
                      <div className="text-sm font-medium">{v.nom}</div>
                      <div className="text-[10px] text-muted-foreground uppercase">{v.pays || "Madagascar"}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <VendorDialog vendor={v}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </VendorDialog>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteVendor(v.id, v.nom)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
