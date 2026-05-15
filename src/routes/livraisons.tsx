import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Truck, MapPin, Plus, CheckCircle2, Clock, XCircle, TrendingUp, AlertCircle, Trash2, Edit, Check } from "lucide-react";
import { fmtAr, fmtDate } from "@/lib/format";
import { useDeliveries, useDeleteDelivery, useUpdateDelivery } from "@/hooks/use-erp-data";
import { LivraisonDialog } from "@/components/erp/LivraisonDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/livraisons")({
  component: LivraisonsPage,
});

const statutStyles: Record<string, { badge: string; icon: typeof Clock; next: string }> = {
  "Préparé": { badge: "bg-muted text-muted-foreground border-0", icon: Clock, next: "En route" },
  "En route": { badge: "bg-info/15 text-info border-0", icon: Truck, next: "Livré" },
  "Livré": { badge: "bg-success/15 text-success border-0", icon: CheckCircle2, next: "" },
  "Échec": { badge: "bg-destructive/15 text-destructive border-0", icon: XCircle, next: "En route" },
};

const livreurs = [
  { nom: "Tojo Rakoto", vehicule: "Moto • 5237 TBN", livraisons: 14, taux: 96 },
  { nom: "Faly Naina", vehicule: "Moto • 4128 TBN", livraisons: 12, taux: 91 },
  { nom: "Bako Herizo", vehicule: "Tricycle • 8904 TAA", livraisons: 8, taux: 100 },
];

function LivraisonsPage() {
  const { data: deliveries, isLoading } = useDeliveries();
  const deleteDelivery = useDeleteDelivery();
  const updateDelivery = useUpdateDelivery();

  // Statistiques réelles
  const today = new Date().toISOString().split('T')[0];
  const blToday = deliveries?.filter((d: any) => d.created_at.startsWith(today)).length || 0;
  const livres = deliveries?.filter((d: any) => d.statut === "Livré").length || 0;
  const enCours = deliveries?.filter((d: any) => d.statut === "En route" || d.statut === "Préparé").length || 0;
  const echecs = deliveries?.filter((d: any) => d.statut === "Échec").length || 0;

  const handleDelete = async (id: string, ref: string) => {
    if (confirm(`Supprimer le bon de livraison ${ref} ?`)) {
      try {
        await deleteDelivery.mutateAsync(id);
        toast.success("BL supprimé");
      } catch (error: any) {
        toast.error("Erreur", { description: error.message });
      }
    }
  };

  const handleNextStatus = async (id: string, currentStatus: string) => {
    const nextStatus = statutStyles[currentStatus]?.next;
    if (!nextStatus) return;

    try {
      await updateDelivery.mutateAsync({ id, statut: nextStatus });
      toast.success(`Statut mis à jour : ${nextStatus}`);
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  return (
    <AppShell
      title="Gestion des Livraisons"
      subtitle="Planification, attribution livreurs et suivi temps réel"
      actions={<LivraisonDialog />}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="BL AUJOURD'HUI" value={blToday.toString()} icon={Truck} tone="primary" />
        <StatCard label="LIVRÉS" value={livres.toString()} icon={CheckCircle2} tone="success" />
        <StatCard label="EN COURS" value={enCours.toString()} icon={Clock} tone="info" />
        <StatCard label="ÉCHECS" value={echecs.toString()} icon={AlertCircle} tone="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b"><CardTitle>Bons de livraison</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/30 border-b">
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-6 py-3 font-medium">N° BL</th>
                    <th className="px-6 py-3 font-medium">Client</th>
                    <th className="px-6 py-3 font-medium text-right">Montant</th>
                    <th className="px-6 py-3 font-medium">Statut</th>
                    <th className="px-6 py-3 font-medium text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground italic">Chargement...</td></tr>
                  ) : deliveries?.length === 0 ? (
                    <tr><td colSpan={5} className="px-6 py-10 text-center text-muted-foreground italic">Aucun bon de livraison enregistré.</td></tr>
                  ) : (
                    deliveries?.map((l: any) => {
                      const S = statutStyles[l.statut] || statutStyles["Préparé"];
                      const Icon = S.icon;
                      return (
                        <tr key={l.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="px-6 py-3 font-mono text-xs text-primary">{l.reference}</td>
                          <td className="px-6 py-3 font-medium">{l.ventes?.clients?.nom || "Client Divers"}</td>
                          <td className="px-6 py-3 text-right font-semibold">{fmtAr(l.ventes?.montant_total || 0)}</td>
                          <td className="px-6 py-3">
                            <Badge className={S.badge}><Icon className="h-3 w-3 mr-1" />{l.statut}</Badge>
                          </td>
                          <td className="px-6 py-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {S.next && (
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-success" onClick={() => handleNextStatus(l.id, l.statut)} title={`Passer à ${S.next}`}>
                                  <Check className="h-4 w-4" />
                                </Button>
                              )}
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(l.id, l.reference)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Performance livreurs</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {livreurs.map((l) => (
              <div key={l.nom} className="border rounded-lg p-3 hover:bg-muted/30">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <div className="font-medium text-sm">{l.nom}</div>
                    <div className="text-xs text-muted-foreground">{l.vehicule}</div>
                  </div>
                  <Badge className="bg-success/15 text-success border-0">{l.taux}%</Badge>
                </div>
                <div className="text-xs text-muted-foreground mt-2">{l.livraisons} livraisons aujourd'hui</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
