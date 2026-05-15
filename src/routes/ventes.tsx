import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { SaleDialog } from "@/components/erp/SaleDialog";
import { StatCard } from "@/components/erp/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Filter, ShoppingCart, TrendingUp, Receipt, RotateCcw, Trash2 } from "lucide-react";
import { fmtAr, fmtDate } from "@/lib/format";
import { useSales, useDeleteSale } from "@/hooks/use-erp-data";
import { toast } from "sonner";

export const Route = createFileRoute("/ventes")({
  component: VentesPage,
});

function VentesPage() {
  const { data: sales, isLoading } = useSales();
  const deleteSale = useDeleteSale();

  // Calcul des statistiques réelles
  const today = new Date().toISOString().split('T')[0];
  const salesToday = sales?.filter((s: any) => s.created_at.startsWith(today)) || [];
  
  const caToday = salesToday.reduce((acc: number, s: any) => acc + s.montant_total, 0);
  const ticketsToday = salesToday.length;
  const panierMoyen = ticketsToday > 0 ? caToday / ticketsToday : 0;
  const retoursCount = 0; // À implémenter plus tard avec une table retours

  const handleDelete = async (id: string, ref: string) => {
    if (confirm(`Supprimer la vente ${ref} ?`)) {
      try {
        await deleteSale.mutateAsync(id);
        toast.success("Vente supprimée");
      } catch (error: any) {
        toast.error("Erreur", { description: error.message });
      }
    }
  };

  return (
    <AppShell
      title="Gestion des Ventes"
      subtitle="Point de vente, historique et performances commerciales"
      actions={
        <>
          <Button variant="outline" size="sm">
            <RotateCcw className="h-4 w-4 mr-2" />Retour / avoir
          </Button>
          <SaleDialog>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />Nouvelle vente
            </Button>
          </SaleDialog>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="CA AUJOURD'HUI"
          value={fmtAr(caToday)}
          delta="+0% vs hier"
          trend="up"
          icon={TrendingUp}
          tone="primary"
        />
        <StatCard
          label="TICKETS ÉMIS"
          value={ticketsToday.toString()}
          delta="+0"
          trend="up"
          icon={Receipt}
          tone="info"
        />
        <StatCard
          label="PANIER MOYEN"
          value={fmtAr(panierMoyen)}
          delta="+0%"
          trend="up"
          icon={ShoppingCart}
          tone="success"
        />
        <StatCard
          label="RETOURS"
          value={retoursCount.toString()}
          delta="0"
          trend="down"
          icon={RotateCcw}
          tone="warning"
        />  </div>

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <CardTitle>Historique des ventes</CardTitle>
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">Toutes</TabsTrigger>
                <TabsTrigger value="paid">Payées</TabsTrigger>
                <TabsTrigger value="pending">En attente</TabsTrigger>
                <TabsTrigger value="partial">Partielles</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 mt-4">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Rechercher par référence, client, vendeur…" className="pl-9" />
            </div>
            <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" />Filtres</Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 border-b">
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Référence</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium">Vendeur</th>
                  <th className="px-6 py-3 font-medium text-center">Articles</th>
                  <th className="px-6 py-3 font-medium text-right">Montant</th>
                  <th className="px-6 py-3 font-medium">Paiement</th>
                  <th className="px-6 py-3 font-medium">Statut</th>
                  <th className="px-6 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={9} className="px-6 py-10 text-center text-muted-foreground italic">Chargement des ventes...</td></tr>
                ) : sales?.length === 0 ? (
                  <tr><td colSpan={9} className="px-6 py-10 text-center text-muted-foreground italic">Aucune vente enregistrée.</td></tr>
                ) : (
                  sales?.map((v: any) => (
                    <tr key={v.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3 font-mono text-xs text-primary">{v.reference}</td>
                      <td className="px-6 py-3 text-muted-foreground">{fmtDate(v.created_at)}</td>
                      <td className="px-6 py-3 font-medium">{v.clients?.nom || "Client Divers"}</td>
                      <td className="px-6 py-3 text-muted-foreground">Admin</td>
                      <td className="px-6 py-3 text-center">-</td>
                      <td className="px-6 py-3 text-right font-semibold">{fmtAr(v.montant_total)}</td>
                      <td className="px-6 py-3 text-muted-foreground">{v.mode_paiement}</td>
                      <td className="px-6 py-3">
                        <Badge
                          className={
                            v.statut === "Payée"
                              ? "bg-success/15 text-success hover:bg-success/15 border-0"
                              : v.statut === "Partielle"
                                ? "bg-warning/15 text-warning-foreground hover:bg-warning/15 border-0"
                                : "bg-muted text-muted-foreground hover:bg-muted border-0"
                          }
                        >
                          {v.statut}
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-center">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(v.id, v.reference)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
