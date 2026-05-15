import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Plus, Download, Mail, CheckCircle2, Clock, AlertCircle, Trash2 } from "lucide-react";
import { fmtAr, fmtDate } from "@/lib/format";
import { useSales, useDeleteSale } from "@/hooks/use-erp-data";
import { FactureDialog } from "@/components/erp/FactureDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/facturation")({
  component: FacturationPage,
});

const statutStyles: Record<string, string> = {
  "Soldée": "bg-success/15 text-success border-0",
  "Émise": "bg-info/15 text-info border-0",
  "Partiellement payée": "bg-warning/15 text-warning-foreground border-0",
  "En retard": "bg-destructive/15 text-destructive border-0",
  "Brouillon": "bg-muted text-muted-foreground border-0",
};

function FacturationPage() {
  const { data: sales, isLoading } = useSales();
  const deleteSale = useDeleteSale();

  // Statistiques
  const currentMonth = new Date().getMonth();
  const salesThisMonth = sales?.filter((s: any) => new Date(s.created_at).getMonth() === currentMonth) || [];
  
  const facturesMois = salesThisMonth.length;
  const caFacture = salesThisMonth.reduce((acc: number, s: any) => acc + s.montant_total, 0);
  const enAttente = sales?.filter((s: any) => s.statut === "En attente" || s.statut === "Émise").length || 0;
  const enRetard = sales?.filter((s: any) => s.statut === "En retard").length || 0;

  const handleDownload = (f: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <html>
        <head>
          <title>Facture ${f.reference}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #eee; padding-bottom: 20px; }
            .info { margin: 40px 0; display: flex; justify-content: space-between; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { text-align: left; background: #f8f8f8; padding: 10px; border-bottom: 1px solid #eee; }
            td { padding: 10px; border-bottom: 1px solid #eee; }
            .total { text-align: right; margin-top: 40px; font-size: 1.2em; font-weight: bold; }
            .footer { margin-top: 100px; font-size: 0.8em; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div><h1>FOSA FEROSE</h1><p>Antananarivo, Madagascar</p></div>
            <div style="text-align: right"><h2>FACTURE</h2><p>Réf: ${f.reference}</p><p>Date: ${fmtDate(f.created_at)}</p></div>
          </div>
          <div class="info">
            <div><strong>Facturé à:</strong><br/>${f.clients?.nom || "Client Divers"}</div>
            <div><strong>Détails:</strong><br/>Mode: ${f.mode_paiement || "Espèces"}</div>
          </div>
          <table>
            <thead><tr><th>Désignation</th><th>Quantité</th><th>Prix Unitaire</th><th>Total</th></tr></thead>
            <tbody>
              <tr><td>Produits/Services divers</td><td>1</td><td>${fmtAr(f.montant_total)}</td><td>${fmtAr(f.montant_total)}</td></tr>
            </tbody>
          </table>
          <div class="total">Net à payer: ${fmtAr(f.montant_total)}</div>
          <div class="footer">
            <p>NIF: 1234567890 • STAT: 9876543210</p>
            <p>Merci de votre confiance !</p>
          </div>
          <script>window.onload = () => { window.print(); window.close(); }</script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleDelete = async (id: string, ref: string) => {
    if (confirm(`Supprimer la facture ${ref} ?`)) {
      try {
        await deleteSale.mutateAsync(id);
        toast.success("Facture supprimée");
      } catch (error: any) {
        toast.error("Erreur", { description: error.message });
      }
    }
  };

  return (
    <AppShell
      title="Facturation"
      subtitle="Émission, suivi et archivage des factures clients (TVA 20%)"
      actions={
        <>
          <Button variant="outline" size="sm" onClick={() => toast.info("Exportation lancée", { description: "Le fichier Excel est en cours de préparation." })}><Download className="h-4 w-4 mr-2" />Export</Button>
          <FactureDialog />
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Factures du mois" value={facturesMois.toString()} icon={FileText} tone="primary" />
        <StatCard label="CA facturé" value={fmtAr(caFacture)} icon={CheckCircle2} tone="success" />
        <StatCard label="En attente" value={enAttente.toString()} icon={Clock} tone="info" />
        <StatCard label="En retard" value={enRetard.toString()} icon={AlertCircle} tone="warning" />
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Factures récentes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 border-b">
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3 font-medium">N° Facture</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Client</th>
                  <th className="px-6 py-3 font-medium text-right">TTC</th>
                  <th className="px-6 py-3 font-medium">Statut</th>
                  <th className="px-6 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Chargement des factures...</td></tr>
                ) : sales?.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Aucune facture enregistrée.</td></tr>
                ) : (
                  sales?.map((f: any) => {
                    return (
                      <tr key={f.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-3 font-mono text-xs text-primary">{f.reference}</td>
                        <td className="px-6 py-3 text-muted-foreground">{fmtDate(f.created_at)}</td>
                        <td className="px-6 py-3 font-medium">{f.clients?.nom || "Client Divers"}</td>
                        <td className="px-6 py-3 text-right font-semibold">{fmtAr(f.montant_total)}</td>
                        <td className="px-6 py-3"><Badge className={statutStyles[f.statut] || statutStyles["Émise"]}>{f.statut || "Émise"}</Badge></td>
                        <td className="px-6 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-muted-foreground" 
                              onClick={() => handleDownload(f)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(f.id, f.reference)}>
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
