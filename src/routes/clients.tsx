import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserPlus, Search, Filter, Phone, Mail, MapPin, Star, TrendingUp, Users, ShoppingBag, Plus, Edit, Trash2 } from "lucide-react";
import { fmtAr, fmtDate } from "@/lib/format";
import { useClients, useDeleteClient } from "@/hooks/use-erp-data";
import { ClientDialog } from "@/components/erp/ClientDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/clients")({
  component: ClientsPage,
});

function ClientsPage() {
  const { data: clients, isLoading } = useClients();
  const deleteClient = useDeleteClient();

  // Statistiques réelles
  const clientsActifs = clients?.length || 0;
  const revendeursCount = clients?.filter((c: any) => c.type === "Revendeur").length || 0;
  const totalAchats = clients?.reduce((acc: number, c: any) => acc + (c.total_achats || 0), 0) || 0;
  const panierMoyen = clientsActifs > 0 ? totalAchats / clientsActifs : 0;
  const fideliteCount = clients?.filter((c: any) => c.points > 0).length || 0;

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Supprimer le client "${name}" ?`)) {
      try {
        await deleteClient.mutateAsync(id);
        toast.success("Client supprimé");
      } catch (error: any) {
        toast.error("Erreur", { description: error.message });
      }
    }
  };

  return (
    <AppShell
      title="Gestion des Clients"
      subtitle="CRM, segmentation et programme de fidélité"
      actions={<ClientDialog />}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Clients actifs" value={clientsActifs.toString()} icon={Users} tone="primary" />
        <StatCard label="Revendeurs B2B" value={revendeursCount.toString()} icon={ShoppingBag} tone="info" />
        <StatCard label="Programme Fidélité" value={fideliteCount.toString()} icon={Star} tone="warning" />
        <StatCard label="Panier Moyen B2C" value={fmtAr(panierMoyen)} delta="+0%" icon={TrendingUp} tone="success" />
      </div>

      <Card>
        <CardHeader className="border-b"><CardTitle>Annuaire clients</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 border-b">
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Zone</th>
                  <th className="px-6 py-3 font-medium">Contact</th>
                  <th className="px-6 py-3 font-medium text-right">CA cumulé</th>
                  <th className="px-6 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Chargement de l'annuaire...</td></tr>
                ) : clients?.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Aucun client enregistré.</td></tr>
                ) : (
                  clients?.map((c: any) => (
                    <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border">
                            <AvatarFallback className="text-[10px] bg-muted">{c.nom.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{c.nom}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3"><Badge variant="outline" className="font-normal capitalize">{c.type || "Client"}</Badge></td>
                      <td className="px-6 py-3 text-muted-foreground flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {c.adresse || "-"}
                      </td>
                      <td className="px-6 py-3 text-muted-foreground font-mono text-xs">{c.telephone || "-"}</td>
                      <td className="px-6 py-3 text-right font-semibold">{fmtAr(c.total_achats || 0)}</td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <ClientDialog client={c}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </ClientDialog>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(c.id, c.nom)}>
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
    </AppShell>
  );
}
