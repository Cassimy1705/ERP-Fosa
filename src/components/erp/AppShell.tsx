import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  ShoppingCart,
  FileText,
  AlertCircle,
  Truck,
  Boxes,
  UserCog,
  ShoppingBag,
  PackageOpen,
  Search,
  Bell,
  Settings,
  ChevronDown,
  Clock,
  Users,
} from "lucide-react";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "@tanstack/react-router";
import { useArticles, useSales } from "@/hooks/use-erp-data";
import { fmtAr } from "@/lib/format";

const navGroups = [
  {
    label: "Pilotage",
    items: [{ to: "/", label: "Tableau de bord", icon: LayoutDashboard }],
  },
  {
    label: "Ventes & Clients",
    items: [
      { to: "/ventes", label: "Gestion des Ventes", icon: ShoppingCart },
      { to: "/clients", label: "Annuaire Clients", icon: Users },
    ],
  },
  {
    label: "Finance & Recouvrement",
    items: [
      { to: "/facturation", label: "Facturation", icon: FileText },
      { to: "/creances", label: "Suivi des Créances", icon: AlertCircle },
      { to: "/paie", label: "Employés & Paie", icon: UserCog },
    ],
  },
  {
    label: "Logistique & Stocks",
    items: [
      { to: "/stock", label: "Inventaire & Stocks", icon: Boxes },
      { to: "/achats", label: "Achats & Fournisseurs", icon: ShoppingBag },
      { to: "/emballage", label: "Module Emballage", icon: PackageOpen },
      { to: "/livraisons", label: "Suivi des Livraisons", icon: Truck },
    ],
  },
] as const;


export function AppShell({ children, title, subtitle, actions }: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const { pathname } = useLocation();
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { data: articles } = useArticles();
  const { data: sales } = useSales();

  const handleLogout = async () => {
    await signOut();
    navigate({ to: "/login" });
  };

  // Alertes réelles
  const lowStock = articles?.filter((a: any) => a.stock < (a.seuil_alerte || 10)) || [];
  const lateSales = sales?.filter((s: any) => s.statut === "En retard") || [];
  const totalAlerts = lowStock.length + lateSales.length;

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <div className="px-5 py-6 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl gradient-brand flex items-center justify-center font-display font-bold text-white shadow-lg">
              FF
            </div>
            <div className="leading-tight">
              <div className="font-display font-bold text-base">FOSA Ferose</div>
              <div className="text-xs text-sidebar-foreground/60">ERP Madagascar</div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/50">
                {group.label}
              </div>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const active = pathname === item.to;
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                          active
                            ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                            : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-sidebar-border">
          <Link
            to="/parametres"
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
              pathname === "/parametres"
                ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            )}
          >
            <Settings className="h-4 w-4" />
            Paramètres
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b bg-card/80 backdrop-blur sticky top-0 z-20 flex items-center gap-4 px-6">
          <div className="flex-1 max-w-md relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Rechercher article, client, facture…" className="pl-9 bg-muted/50 border-0" />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {totalAlerts > 0 && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive animate-pulse" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notifications ({totalAlerts})</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-[300px] overflow-y-auto">
                {totalAlerts === 0 ? (
                  <div className="p-4 text-center text-sm text-muted-foreground italic">Aucune notification</div>
                ) : (
                  <>
                    {lowStock.map((a: any) => (
                      <DropdownMenuItem key={a.id} className="flex flex-col items-start gap-1 p-3 cursor-pointer" onClick={() => navigate({ to: "/stock" })}>
                        <div className="flex items-center gap-2 text-xs font-bold text-destructive">
                          <AlertCircle className="h-3 w-3" /> Stock critique
                        </div>
                        <div className="text-sm font-medium">{a.nom}</div>
                        <div className="text-xs text-muted-foreground">Seulement {a.stock} restants (seuil: {a.seuil_alerte || 10})</div>
                      </DropdownMenuItem>
                    ))}
                    {lateSales.map((s: any) => (
                      <DropdownMenuItem key={s.id} className="flex flex-col items-start gap-1 p-3 cursor-pointer" onClick={() => navigate({ to: "/facturation" })}>
                        <div className="flex items-center gap-2 text-xs font-bold text-warning-foreground">
                          <Clock className="h-3 w-3" /> Facture en retard
                        </div>
                        <div className="text-sm font-medium">{s.reference}</div>
                        <div className="text-xs text-muted-foreground">Client: {s.clients?.nom || "Divers"} • {fmtAr(s.montant_total)}</div>
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 hover:bg-muted rounded-lg px-2 py-1.5 transition-colors">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={profile?.avatar_url} />
                  <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                    {profile?.nom?.substring(0, 2).toUpperCase() || "FF"}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left leading-tight">
                  <div className="text-sm font-medium">{profile?.nom || user?.email?.split('@')[0] || "Utilisateur"}</div>
                  <div className="text-xs text-muted-foreground capitalize">{profile?.role || "Administrateur"}</div>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate({ to: "/parametres" })}>Profil</DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate({ to: "/parametres" })}>Préférences</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                Déconnexion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
                <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
                  Antananarivo
                </Badge>
              </div>
              {subtitle && <p className="text-muted-foreground text-sm">{subtitle}</p>}
            </div>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
