import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { SaleDialog } from "@/components/erp/SaleDialog";
import { useDashboardStats, useArticles, useSales } from "@/hooks/use-erp-data";
import { StatCard } from "@/components/erp/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  Wallet,
  AlertTriangle,
  Package,
  Plus,
  Download,
  ArrowUpRight,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtAr } from "@/lib/format";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

const salesTrend = [
  { jour: "Lun", ventes: 1_240_000, achats: 800_000 },
  { jour: "Mar", ventes: 1_780_000, achats: 1_100_000 },
  { jour: "Mer", ventes: 1_520_000, achats: 600_000 },
  { jour: "Jeu", ventes: 2_100_000, achats: 1_300_000 },
  { jour: "Ven", ventes: 2_640_000, achats: 900_000 },
  { jour: "Sam", ventes: 3_120_000, achats: 1_500_000 },
  { jour: "Dim", ventes: 1_980_000, achats: 400_000 },
];

const topArticles = [
  { name: "Robe wax", ventes: 142 },
  { name: "Chemise lin H.", ventes: 118 },
  { name: "Jean enfant", ventes: 96 },
  { name: "T-shirt logo", ventes: 87 },
  { name: "Veste denim", ventes: 64 },
];


function Dashboard() {
  const { data: stats } = useDashboardStats();
  const { data: articles } = useArticles();
  const { data: sales } = useSales();

  const totalCA = stats?.totalCA || 0;
  const salesTrend = stats?.trend || [];
  const topArticles = stats?.topArticles || [];
  const stockCount = articles?.reduce((acc: number, a: any) => acc + (a.stock || 0), 0) || 0;
  const ruptureCount = articles?.filter((a: any) => a.stock < (a.seuil_alerte || 10)).length || 0;
  
  const today = new Date().toISOString().split('T')[0];
  const salesToday = sales?.filter((s: any) => s.created_at.startsWith(today)) || [];
  const caToday = salesToday.reduce((acc: number, s: any) => acc + s.montant_total, 0);
  const ordersToday = salesToday.length;

  const totalCreances = sales
    ?.filter((s: any) => s.statut === "En attente" || s.statut === "Partielle")
    .reduce((acc: number, s: any) => acc + s.montant_total, 0) || 0;
  return (
    <AppShell
      title="Tableau de bord"
      subtitle="Vue d'ensemble — semaine du 21 au 27 avril 2025"
      actions={
        <>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
          <SaleDialog>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle vente
            </Button>
          </SaleDialog>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="CA aujourd'hui"
          value={fmtAr(caToday)}
          delta="+0% vs hier"
          trend="up"
          icon={Wallet}
          tone="primary"
        />
        <StatCard
          label="Ventes"
          value={ordersToday.toString()}
          delta={`+${ordersToday} aujourd'hui`}
          trend="up"
          icon={ShoppingCart}
          tone="info"
        />
        <StatCard
          label="Créances totales"
          value={fmtAr(totalCreances)}
          delta="-4,2%"
          trend="down"
          icon={AlertTriangle}
          tone="warning"
        />
        <StatCard
          label="Articles en stock"
          value={stockCount.toString()}
          delta={`${ruptureCount} ruptures`}
          trend={ruptureCount > 0 ? "down" : "up"}
          icon={Package}
          tone="success"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Évolution CA vs Achats</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">7 derniers jours, en Ariary</p>
            </div>
            <Badge variant="secondary">Hebdomadaire</Badge>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={salesTrend}>
                <defs>
                  <linearGradient id="vt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.55 0.16 35)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.55 0.16 35)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ac" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.6 0.12 230)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="oklch(0.6 0.12 230)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.91 0.012 70)" vertical={false} />
                <XAxis dataKey="jour" stroke="oklch(0.5 0.02 60)" fontSize={12} />
                <YAxis
                  stroke="oklch(0.5 0.02 60)"
                  fontSize={12}
                  tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(1 0 0)",
                    border: "1px solid oklch(0.91 0.012 70)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => fmtAr(v)}
                />
                <Area type="monotone" dataKey="ventes" stroke="oklch(0.55 0.16 35)" fill="url(#vt)" strokeWidth={2} />
                <Area type="monotone" dataKey="achats" stroke="oklch(0.6 0.12 230)" fill="url(#ac)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top articles</CardTitle>
            <p className="text-sm text-muted-foreground">Quantités vendues — 7j</p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topArticles} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.91 0.012 70)" horizontal={false} />
                <XAxis type="number" stroke="oklch(0.5 0.02 60)" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="oklch(0.5 0.02 60)"
                  fontSize={12}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(1 0 0)",
                    border: "1px solid oklch(0.91 0.012 70)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="ventes" fill="oklch(0.55 0.16 35)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Ventes récentes</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/ventes">
                Voir tout <ArrowUpRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-y bg-muted/30">
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-6 py-3 font-medium">Référence</th>
                    <th className="px-6 py-3 font-medium">Client</th>
                    <th className="px-6 py-3 font-medium text-right">Montant</th>
                    <th className="px-6 py-3 font-medium">Mode</th>
                    <th className="px-6 py-3 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {sales?.slice(0, 5).map((s: any) => (
                    <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3 font-mono text-xs">{s.reference}</td>
                      <td className="px-6 py-3 font-medium">{s.clients?.nom || "Client Passager"}</td>
                      <td className="px-6 py-3 text-right font-semibold">{fmtAr(s.montant_total)}</td>
                      <td className="px-6 py-3 text-muted-foreground">{s.mode_paiement}</td>
                      <td className="px-6 py-3">
                        <Badge
                          variant={
                            s.statut === "Payée"
                              ? "default"
                              : s.statut === "Partielle"
                                ? "secondary"
                                : "outline"
                          }
                          className={
                            s.statut === "Payée"
                              ? "bg-success/15 text-success hover:bg-success/15 border-0"
                              : s.statut === "Partielle"
                                ? "bg-warning/15 text-warning-foreground hover:bg-warning/15 border-0"
                                : ""
                          }
                        >
                          {s.statut || "Payée"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                  {(!sales || sales.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-muted-foreground italic">
                        Aucune vente récente.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertes prioritaires</CardTitle>
            <p className="text-sm text-muted-foreground">Articles en rupture ou seuil critique</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {articles?.filter((a: any) => a.stock <= a.seuil_alerte).slice(0, 5).map((a: any) => (
              <div
                key={a.id}
                className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-muted/30 transition-colors"
              >
                <div
                  className={`h-2 w-2 rounded-full mt-2 shrink-0 ${
                    a.stock === 0 ? "bg-destructive" : "bg-warning"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{a.nom}</p>
                  <p className="text-xs text-muted-foreground">Stock: {a.stock} (Seuil: {a.seuil_alerte})</p>
                </div>
                <Badge variant="outline" className="text-[10px] uppercase">
                  Stock
                </Badge>
              </div>
            ))}
            {(!articles || articles.filter((a: any) => a.stock <= a.seuil_alerte).length === 0) && (
              <div className="py-8 text-center text-muted-foreground italic text-sm">
                Aucune alerte de stock.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
