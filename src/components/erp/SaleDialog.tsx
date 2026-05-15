import * as React from "react";
import { Plus, Search, ShoppingCart, Trash2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { fmtAr } from "@/lib/format";
import { toast } from "sonner";
import { useCreateSale, useArticles } from "@/hooks/use-erp-data";

interface CartItem {
  id: string; // Changed from code to id
  code: string;
  nom: string;
  pv: number;
  quantity: number;
}

export function SaleDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const { data: articles } = useArticles();
  const createSale = useCreateSale();

  const addToCart = (article: any) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === article.id);
      if (existing) {
        return prev.map((item) =>
          item.id === article.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { id: article.id, code: article.code, nom: article.nom, pv: article.prix_vente, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const total = cart.reduce((acc, item) => acc + item.pv * item.quantity, 0);

  const handleValidate = async () => {
    try {
      const reference = `VTE-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`;
      
      await createSale.mutateAsync({
        reference,
        montant_total: total,
        mode_paiement: "Espèces", // Default for now
        items: cart.map(item => ({
          article_id: item.id,
          quantite: item.quantity,
          prix_unitaire: item.pv
        }))
      });

      toast.success("Vente enregistrée avec succès !", {
        description: `Référence: ${reference} | Total: ${fmtAr(total)}`,
      });
      setCart([]);
      setOpen(false);
    } catch (error) {
      console.error(error);
      // Fallback if Supabase is not set up
      toast.info("Simulation : Vente enregistrée (Mock)", {
        description: `Total: ${fmtAr(total)}`,
      });
      setCart([]);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-6 border-b">
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Nouvelle Vente
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 flex overflow-hidden">
          {/* Product Search Side */}
          <div className="w-1/2 border-r flex flex-col">
            <Command className="rounded-none border-none">
              <CommandInput placeholder="Rechercher un article..." />
              <CommandList className="max-h-none flex-1">
                <CommandEmpty>Aucun article trouvé.</CommandEmpty>
                <CommandGroup heading="Articles en stock">
                  {articles?.map((article: any) => (
                    <CommandItem
                      key={article.id}
                      onSelect={() => addToCart(article)}
                      className="flex items-center justify-between p-3 cursor-pointer"
                    >
                      <div className="flex flex-col">
                        <span className="font-medium">{article.nom}</span>
                        <span className="text-xs text-muted-foreground">
                          {article.code} • {article.taille} • {article.couleur}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="font-semibold text-sm">{fmtAr(article.prix_vente)}</div>
                          <div className={`text-[10px] ${article.stock < article.seuil_alerte ? "text-warning-foreground font-bold" : "text-muted-foreground"}`}>
                            Stock: {article.stock}
                          </div>
                        </div>
                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" aria-label="Ajouter au panier">
                          <Plus className="h-4 w-4 text-primary" />
                        </Button>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </div>

          {/* Cart Side */}
          <div className="w-1/2 flex flex-col bg-muted/5">
            <div className="p-4 border-b bg-muted/20 flex items-center justify-between">
              <h3 className="font-semibold text-sm">Panier ({cart.length})</h3>
              {cart.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setCart([])} className="h-7 text-xs text-destructive">
                  Vider
                </Button>
              )}
            </div>

            <ScrollArea className="flex-1 p-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground pt-12">
                  <ShoppingCart className="h-12 w-12 opacity-10 mb-4" />
                  <p className="text-sm">Le panier est vide</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center justify-between bg-card p-3 rounded-lg border shadow-sm">
                      <div className="flex-1 min-w-0 mr-3">
                        <p className="text-sm font-medium truncate">{item.nom}</p>
                        <p className="text-xs text-muted-foreground">{fmtAr(item.pv)} / unité</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border rounded-md">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1 hover:bg-muted"
                            aria-label="Diminuer la quantité"
                            title="Diminuer la quantité"
                          >
                            <X className="h-3 w-3 rotate-45" />
                          </button>
                          <span className="w-8 text-center text-sm font-mono">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1 hover:bg-muted"
                            aria-label="Augmenter la quantité"
                            title="Augmenter la quantité"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFromCart(item.id)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          aria-label="Retirer du panier"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            <div className="p-6 border-t bg-card mt-auto">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Sous-total</span>
                  <span>{fmtAr(total)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary">{fmtAr(total)}</span>
                </div>
              </div>
              <Button
                className="w-full h-11"
                disabled={cart.length === 0}
                onClick={handleValidate}
              >
                Valider la vente
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
