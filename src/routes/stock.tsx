import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Boxes, Plus, AlertTriangle, Warehouse, ArrowDownUp, History, Edit, Trash2, Image as ImageIcon } from "lucide-react";
import { fmtAr, fmtNum } from "@/lib/format";
import { useArticles, useDeleteArticle } from "@/hooks/use-erp-data";
import { ArticleDialog } from "@/components/erp/ArticleDialog";
import { StockHistoryDialog } from "@/components/erp/StockHistoryDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/stock")({
  component: StockPage,
});

function StockPage() {
  const { data: articles, isLoading } = useArticles();
  const deleteArticle = useDeleteArticle();

  // Calcul des statistiques réelles
  const totalArticles = articles?.reduce((acc: number, a: any) => acc + a.stock, 0) || 0;
  const valeurTotale = articles?.reduce((acc: number, a: any) => acc + (a.stock * a.prix_achat), 0) || 0;
  const rupturesCount = articles?.filter((a: any) => a.stock <= a.seuil_alerte).length || 0;
  const entrepotsCount = 1; // Par défaut, un entrepôt central

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'article "${name}" ?`)) {
      try {
        await deleteArticle.mutateAsync(id);
        toast.success("Article supprimé");
      } catch (error: any) {
        toast.error("Erreur lors de la suppression", { description: error.message });
      }
    }
  };

  return (
    <AppShell
      title="Stocks & Entrepôts"
      subtitle="Inventaire temps réel, multi-entrepôts, valorisation FIFO"
      actions={
        <>
          <StockHistoryDialog />
          <ArticleDialog />
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Articles totaux" value={fmtNum(totalArticles)} icon={Boxes} tone="primary" />
        <StatCard label="Valeur stock" value={fmtAr(valeurTotale)} icon={Warehouse} tone="success" />
        <StatCard label="Alertes Stock" value={rupturesCount.toString()} delta={rupturesCount > 0 ? `${rupturesCount} à réapprovisionner` : undefined} trend="up" icon={AlertTriangle} tone="warning" />
        <StatCard label="Entrepôts actifs" value={entrepotsCount.toString()} icon={Warehouse} tone="info" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {articles?.length === 0 ? (
           <div className="col-span-full py-8 text-center bg-muted/20 border-2 border-dashed rounded-xl text-muted-foreground italic">
             Aucun entrepôt configuré ou inventaire vide.
           </div>
        ) : (
          <Card className="bg-primary/5 border-primary/20 shadow-sm">
            <CardContent className="p-5">
              <div className="text-[10px] uppercase tracking-wider text-primary font-bold mb-2">Entrepôt Principal</div>
              <div className="text-2xl font-bold font-display">{fmtNum(totalArticles)}</div>
              <div className="text-xs text-muted-foreground mt-1">{fmtAr(valeurTotale)}</div>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader className="border-b"><CardTitle>Articles</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 border-b">
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Visuel</th>
                  <th className="px-6 py-3 font-medium">Code</th>
                  <th className="px-6 py-3 font-medium">Désignation</th>
                  <th className="px-6 py-3 font-medium">Catégorie</th>
                  <th className="px-6 py-3 font-medium text-center">Taille</th>
                  <th className="px-6 py-3 font-medium">Couleur</th>
                  <th className="px-6 py-3 font-medium text-right">Stock</th>
                  <th className="px-6 py-3 font-medium text-right">PA</th>
                  <th className="px-6 py-3 font-medium text-right">PV</th>
                  <th className="px-6 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={9} className="px-6 py-10 text-center text-muted-foreground italic">Chargement du stock...</td></tr>
                ) : articles?.length === 0 ? (
                  <tr><td colSpan={9} className="px-6 py-10 text-center text-muted-foreground italic">Aucun article en stock.</td></tr>
                ) : (
                  articles?.map((a: any) => {
                    const isLow = a.stock <= (a.seuil_alerte || 5);
                    const isOut = a.stock === 0;
                    return (
                      <tr key={a.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-3">
                          <div className="h-10 w-10 rounded-lg bg-muted/50 border flex items-center justify-center overflow-hidden flex-shrink-0">
                            {a.image_url ? (
                              <img src={a.image_url} alt={a.nom} className="h-full w-full object-cover" />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-muted-foreground/30" />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-3 font-mono text-xs text-primary">{a.code}</td>
                        <td className="px-6 py-3 font-medium">{a.nom}</td>
                        <td className="px-6 py-3"><Badge variant="outline" className="font-normal">{a.categorie}</Badge></td>
                        <td className="px-6 py-3 text-center text-muted-foreground">{a.taille || "-"}</td>
                        <td className="px-6 py-3 text-muted-foreground text-center">{a.couleur || "-"}</td>
                        <td className="px-6 py-3 text-right">
                          <span className={`font-semibold ${isOut ? "text-destructive" : isLow ? "text-warning-foreground" : ""}`}>
                            {fmtNum(a.stock)}
                          </span>
                          {isLow && !isOut && <span className="text-[10px] text-muted-foreground ml-1">/ {a.seuil_alerte || 5}</span>}
                        </td>
                        <td className="px-6 py-3 text-right text-muted-foreground">{fmtAr(a.prix_achat)}</td>
                        <td className="px-6 py-3 text-right font-semibold">{fmtAr(a.prix_vente)}</td>
                        <td className="px-6 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <ArticleDialog article={a}>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </ArticleDialog>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDelete(a.id, a.nom)}
                            >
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
    </AppShell>
  );
}
