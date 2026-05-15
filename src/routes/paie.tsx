import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { StatCard } from "@/components/erp/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserCog, Plus, Calendar, Wallet, FileSpreadsheet, Loader2, Edit, Trash2 } from "lucide-react";
import { fmtAr } from "@/lib/format";
import { useEmployees, useDeleteEmployee } from "@/hooks/use-erp-data";
import { EmployeeDialog } from "@/components/erp/EmployeeDialog";
import { toast } from "sonner";

export const Route = createFileRoute("/paie")({
  component: PaiePage,
});

function PaiePage() {
  const { data: employees, isLoading } = useEmployees();
  const deleteEmployee = useDeleteEmployee();

  // Logique de calcul Madagascar
  const calculateSalary = (brut: number) => {
    const cnapsEmp = brut * 0.01;
    const ostieEmp = brut * 0.01;
    const baseIrsa = brut - cnapsEmp - ostieEmp;
    
    let irsa = 0;
    if (baseIrsa > 600000) irsa = (baseIrsa - 600000) * 0.20 + 47500;
    else if (baseIrsa > 500000) irsa = (baseIrsa - 500000) * 0.15 + 32500;
    else if (baseIrsa > 400000) irsa = (baseIrsa - 400000) * 0.10 + 22500;
    else if (baseIrsa > 350000) irsa = (baseIrsa - 350000) * 0.05;

    const net = brut - cnapsEmp - ostieEmp - irsa;
    
    return {
      brut,
      cnaps: cnapsEmp,
      ostie: ostieEmp,
      irsa,
      net,
      chargesPatronales: brut * (0.13 + 0.05)
    };
  };

  const processedEmployees = employees?.map((e: any) => ({
    ...e,
    payroll: calculateSalary(e.salaire_brut || 0)
  })) || [];

  const totalBrut = processedEmployees.reduce((s, e) => s + e.payroll.brut, 0);
  const totalNet = processedEmployees.reduce((s, e) => s + e.payroll.net, 0);
  const totalCharges = processedEmployees.reduce((s, e) => s + e.payroll.chargesPatronales, 0);
  const effectif = employees?.length || 0;

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Supprimer l'employé "${name}" ?`)) {
      try {
        await deleteEmployee.mutateAsync(id);
        toast.success("Employé supprimé");
      } catch (error: any) {
        toast.error("Erreur", { description: error.message });
      }
    }
  };

  const currentMonth = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date());
  return (
    <AppShell
      title="Employés & Paie"
      subtitle="Calcul automatisé conforme CNAPS, OSTIE et IRSA Madagascar"
      actions={
        <>
          <Button variant="outline" size="sm"><FileSpreadsheet className="h-4 w-4 mr-2" />Export bulletins</Button>
          <EmployeeDialog />
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Effectif" value={effectif.toString()} icon={UserCog} tone="primary" />
        <StatCard label="Masse salariale brute" value={fmtAr(totalBrut)} icon={Wallet} tone="info" />
        <StatCard label="Charges sociales" value={fmtAr(totalCharges)} delta="CNAPS 13% + OSTIE 5%" icon={Wallet} tone="warning" />
        <StatCard label="Total net à payer" value={fmtAr(totalNet)} icon={Wallet} tone="success" />
      </div>

      <Card>
        <CardHeader className="border-b flex flex-row items-center justify-between">
          <div>
            <CardTitle>Bulletins de paie — {currentMonth}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Cycle paie en cours • Échéance virement : Fin de mois</p>
          </div>
          <Badge className="bg-info/15 text-info border-0"><Calendar className="h-3 w-3 mr-1" />En préparation</Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 border-b">
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Employé</th>
                  <th className="px-6 py-3 font-medium">Poste</th>
                  <th className="px-6 py-3 font-medium text-right">Net à payer</th>
                  <th className="px-6 py-3 font-medium text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={4} className="px-6 py-10 text-center text-muted-foreground italic">Chargement du personnel...</td></tr>
                ) : employees?.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-10 text-center text-muted-foreground italic">Aucun employé enregistré.</td></tr>
                ) : (
                  processedEmployees.map((e: any) => (
                    <tr key={e.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                              {e.nom.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{e.nom}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3 text-muted-foreground text-xs">{e.poste || "Employé"}</td>
                      <td className="px-6 py-3 text-right font-semibold text-primary">{fmtAr(e.payroll.net)}</td>
                      <td className="px-6 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <EmployeeDialog employee={e}>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </EmployeeDialog>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(e.id, e.nom)}>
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
