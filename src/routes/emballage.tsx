import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PackageOpen, Plus, ShoppingBag, Loader2, Package } from "lucide-react";
import { fmtAr, fmtNum } from "@/lib/format";
import { useConsumables } from "@/hooks/use-erp-data";
import { toast } from "sonner";

export const Route = createFileRoute("/emballage")({
  component: EmballagePage,
});

function EmballagePage() {
  const { data: consommables, isLoading } = useConsumables();

  // Statistiques réelles
  const refsCount = consommables?.length || 0;
  const valeurStock = consommables?.reduce((acc: number, c: any) => acc + (c.stock * c.prix_achat), 0) || 0;
  const aReappro = consommables?.filter((c: any) => c.stock < (c.seuil_alerte || 10)).length || 0;
  const consoMois = 0; // À calculer avec une table consommation si besoin

  return (
    <AppShell
      title="Emballage & Consommables"
      subtitle="Suivi des sacs, étiquettes, cintres et consommables marque"
      actions={<Button size="sm" onClick={() => toast.info("Réapprovisionnement", { description: "Ouverture du module de commande..." })}><Plus className="h-4 w-4 mr-2" />Réapprovisionner</Button>}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Références" value={refsCount.toString()} icon={PackageOpen} tone="primary" />
        <StatCard label="Valeur stock" value={fmtAr(valeurStock)} icon={ShoppingBag} tone="info" />
        <StatCard label="À réappro." value={aReappro.toString()} delta={`${aReappro} seuils atteints`} icon={PackageOpen} tone="warning" />
        <StatCard label="Conso mois" value={fmtAr(consoMois)} delta="+0%" trend="up" icon={ShoppingBag} tone="success" />
      </div>

      <Card>
        <CardHeader className="border-b"><CardTitle>Consommables</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 border-b">
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Désignation</th>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium text-right">Stock</th>
                  <th className="px-6 py-3 font-medium w-48">Niveau</th>
                  <th className="px-6 py-3 font-medium text-right">Conso/mois</th>
                  <th className="px-6 py-3 font-medium text-right">Coût unit.</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Chargement...</td></tr>
                ) : (consommables?.length || 0) === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Aucun consommable trouvé. Ajoutez des articles avec la catégorie "Consommable".</td></tr>
                ) : (
                  consommables?.map((c: any) => {
                    const seuil = c.seuil_alerte || 10;
                    const pct = Math.min(100, (c.stock / (seuil * 4)) * 100);
                    const isLow = c.stock < seuil;
                    return (
                      <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-3 font-medium">{c.nom}</td>
                        <td className="px-6 py-3"><Badge variant="outline" className="font-normal">{c.taille || "Standard"}</Badge></td>
                        <td className="px-6 py-3 text-right font-bold">
                          <span className={isLow ? "text-destructive" : ""}>{fmtNum(c.stock)}</span>
                        </td>
                        <td className="px-6 py-3">
                          <Progress
                            value={pct}
                            className={`h-2 ${isLow ? "[&>div]:bg-destructive" : ""}`}
                          />
                        </td>
                        <td className="px-6 py-3 text-right text-muted-foreground">0</td>
                        <td className="px-6 py-3 text-right font-semibold">{fmtAr(c.prix_achat)}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
