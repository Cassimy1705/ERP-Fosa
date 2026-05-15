import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Send, Phone, Mail, Wallet, Clock, TrendingDown, Check, FileDown } from "lucide-react";
import { fmtAr } from "@/lib/format";
import { useSales, useUpdateSale } from "@/hooks/use-erp-data";
import { toast } from "sonner";
import { PaymentDialog } from "@/components/erp/PaymentDialog";

export const Route = createFileRoute("/creances")({
  component: CreancesPage,
});

const risqueStyles: Record<string, { badge: string; dot: string }> = {
  vert: { badge: "bg-success/15 text-success border-0", dot: "bg-success" },
  orange: { badge: "bg-warning/15 text-warning-foreground border-0", dot: "bg-warning" },
  rouge: { badge: "bg-destructive/15 text-destructive border-0", dot: "bg-destructive" },
};

function CreancesPage() {
  const { data: sales, isLoading } = useSales();
  const updateSale = useUpdateSale();

  const handleMarkAsPaid = async (id: string, ref: string) => {
    try {
      await updateSale.mutateAsync({ id, statut: "Payée" });
      toast.success(`Facture ${ref} soldée`);
    } catch (error: any) {
      toast.error("Erreur", { description: error.message });
    }
  };

  // Filtrer les créances (Ventes non soldées)
  const unpaidSales = sales?.filter(s => s.statut !== "Payée" && s.statut !== "Brouillon") || [];
  
  // Le montant restant est total - payé
  const totalEncours = unpaidSales.reduce((s: number, c: any) => s + (c.montant_total - (c.montant_paye || 0)), 0);

  // Calculer l'ancienneté et le risque
  const now = new Date();
  const processedCreances = unpaidSales.map((s: any) => {
    const diffTime = Math.abs(now.getTime() - new Date(s.created_at).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let risque = "vert";
    if (diffDays > 60) risque = "rouge";
    else if (diffDays > 30) risque = "orange";

    return {
      id: s.id,
      client: s.clients?.nom || "Client Divers",
      facture: s.reference,
      montant: s.montant_total - (s.montant_paye || 0),
      total: s.montant_total,
      paye: s.montant_paye || 0,
      anciennete: diffDays,
      risque,
      raw: s
    };
  });

  const handleStatement = (c: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <html>
        <head>
          <title>Relevé - ${c.client}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; }
            .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; padding: 10px; background: #eee; }
            td { padding: 10px; border-bottom: 1px solid #eee; }
            .summary { margin-top: 30px; text-align: right; font-weight: bold; font-size: 1.2em; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>RELEVÉ DE COMPTE CLIENT</h1>
            <p><strong>Client:</strong> ${c.client}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          <table>
            <thead><tr><th>Facture</th><th>Date</th><th>Total</th><th>Déjà payé</th><th>Reste à payer</th></tr></thead>
            <tbody>
              <tr>
                <td>${c.facture}</td>
                <td>${new Date(c.raw.created_at).toLocaleDateString()}</td>
                <td>${fmtAr(c.total)}</td>
                <td>${fmtAr(c.paye)}</td>
                <td>${fmtAr(c.montant)}</td>
              </tr>
            </tbody>
          </table>
          <div class="summary">SOLDE DÛ: ${fmtAr(c.montant)}</div>
          <script>window.onload = () => { window.print(); window.close(); }</script>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  // Répartition
  const r0_30 = processedCreances.filter(c => c.anciennete <= 30).reduce((s, c) => s + c.montant, 0);
  const r30_60 = processedCreances.filter(c => c.anciennete > 30 && c.anciennete <= 60).reduce((s, c) => s + c.montant, 0);
  const r60plus = processedCreances.filter(c => c.anciennete > 60).reduce((s, c) => s + c.montant, 0);

  const p0_30 = totalEncours > 0 ? Math.round((r0_30 / totalEncours) * 100) : 0;
  const p30_60 = totalEncours > 0 ? Math.round((r30_60 / totalEncours) * 100) : 0;
  const p60plus = totalEncours > 0 ? Math.round((r60plus / totalEncours) * 100) : 0;

  return (
    <AppShell
      title="Gestion des Créances"
      subtitle="Suivi du recouvrement et relances clients"
      actions={
        <Button size="sm" onClick={() => toast.info("Relances envoyées", { description: "Les e-mails de rappel ont été envoyés aux clients concernés." })}><Send className="h-4 w-4 mr-2" />Lancer relances</Button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Encours total" value={fmtAr(totalEncours)} icon={Wallet} tone="primary" />
        <StatCard label="0-30 jours" value={fmtAr(r0_30)} delta={`${p0_30}% encours`} icon={Clock} tone="success" />
        <StatCard label="30-60 jours" value={fmtAr(r30_60)} delta={`${p30_60}% encours`} icon={AlertCircle} tone="warning" />
        <StatCard label="+60 jours" value={fmtAr(r60plus)} delta={`${p60plus}% encours`} trend="down" icon={TrendingDown} tone="info" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Répartition du risque</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {[
              { label: "Risque faible (vert)", value: p0_30, color: "bg-success" },
              { label: "Risque moyen (orange)", value: p30_60, color: "bg-warning" },
              { label: "Risque élevé (rouge)", value: p60plus, color: "bg-destructive" },
            ].map((r) => (
              <div key={r.label}>
                <div className="flex justify-between text-sm mb-2">
                  <span>{r.label}</span>
                  <span className="font-semibold">{r.value}%</span>
                </div>
                <Progress value={r.value} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Créances en cours</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/30 border-b">
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-6 py-3 font-medium">Client</th>
                    <th className="px-6 py-3 font-medium">Facture</th>
                    <th className="px-6 py-3 font-medium text-right">Reste à payer</th>
                    <th className="px-6 py-3 font-medium text-center">Retard</th>
                    <th className="px-6 py-3 font-medium">Risque</th>
                    <th className="px-6 py-3 font-medium" />
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Chargement des créances...</td></tr>
                  ) : processedCreances.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-10 text-center text-muted-foreground italic">Aucune créance en cours.</td></tr>
                  ) : (
                    processedCreances.map((c: any) => (
                      <tr key={c.facture} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-2">
                            <span className={`h-2 w-2 rounded-full ${risqueStyles[c.risque].dot}`} />
                            <span className="font-medium">{c.client}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3 font-mono text-xs text-primary">{c.facture}</td>
                        <td className="px-6 py-3 text-right font-semibold">{fmtAr(c.montant)}</td>
                        <td className="px-6 py-3 text-center text-muted-foreground">{c.anciennete} j</td>
                        <td className="px-6 py-3"><Badge className={risqueStyles[c.risque].badge}>{c.risque}</Badge></td>
                        <td className="px-6 py-3">
                          <div className="flex gap-1">
                            <PaymentDialog sale={c.raw} />
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-primary" onClick={() => handleStatement(c)} aria-label="Relevé"><FileDown className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toast.info("Appel lancé", { description: `Appel du client ${c.client}...` })} aria-label="Appeler"><Phone className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => toast.info("E-mail envoyé", { description: `E-mail de relance envoyé à ${c.client}` })} aria-label="Envoyer e-mail"><Mail className="h-3.5 w-3.5" /></Button>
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
      </div>
    </AppShell>
  );
}
