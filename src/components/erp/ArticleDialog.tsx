import * as React from "react";
import { useForm } from "react-hook-form";
import { Plus, Loader2, Camera, Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateArticle, useUpdateArticle } from "@/hooks/use-erp-data";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";

export function ArticleDialog({ children, article }: { children?: React.ReactNode, article?: any }) {
  const [open, setOpen] = React.useState(false);
  const createArticle = useCreateArticle();
  const updateArticle = useUpdateArticle();
  const isEditing = !!article;

  const [uploading, setUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    defaultValues: article || {
      code: "",
      nom: "",
      categorie: "",
      taille: "",
      couleur: "",
      stock: 0,
      prix_achat: 0,
      prix_vente: 0,
      seuil_alerte: 5,
      image_url: "",
    },
  });

  const imageUrl = watch("image_url");

  React.useEffect(() => {
    if (open && article) {
      reset(article);
    } else if (open && !article) {
      reset({
        code: "",
        nom: "",
        categorie: "",
        taille: "",
        couleur: "",
        stock: 0,
        prix_achat: 0,
        prix_vente: 0,
        seuil_alerte: 5,
        image_url: "",
      });
    }
  }, [open, article, reset]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Math.random()}.${fileExt}`;
      const filePath = `articles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('articles')
        .upload(filePath, file);

      if (uploadError) {
        if (uploadError.message.includes("bucket not found")) {
          throw new Error("Le compartiment 'articles' n'existe pas encore. Veuillez le créer dans Supabase.");
        }
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('articles')
        .getPublicUrl(filePath);

      setValue("image_url", publicUrl);
      toast.success("Image téléchargée avec succès");
    } catch (error: any) {
      toast.error("Erreur d'upload", { description: error.message });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      if (isEditing) {
        await updateArticle.mutateAsync({
          id: article.id,
          code: data.code,
          nom: data.nom,
          categorie: data.categorie,
          taille: data.taille,
          couleur: data.couleur,
          stock: parseInt(data.stock),
          prix_achat: parseFloat(data.prix_achat),
          prix_vente: parseFloat(data.prix_vente),
          seuil_alerte: parseInt(data.seuil_alerte || 5),
          image_url: data.image_url,
        });
        toast.success("Article mis à jour avec succès");
      } else {
        await createArticle.mutateAsync({
          code: data.code,
          nom: data.nom,
          categorie: data.categorie,
          taille: data.taille,
          couleur: data.couleur,
          stock: parseInt(data.stock),
          prix_achat: parseFloat(data.prix_achat),
          prix_vente: parseFloat(data.prix_vente),
          seuil_alerte: parseInt(data.seuil_alerte || 5),
          image_url: data.image_url,
        });
        toast.success("Article ajouté avec succès");
      }
      setOpen(false);
    } catch (error: any) {
      toast.error(isEditing ? "Erreur lors de la modification" : "Erreur lors de l'ajout", {
        description: error.message,
      });
    }
  };

  const isPending = createArticle.isPending || updateArticle.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nouvel article
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[550px]">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>{isEditing ? "Modifier l'article" : "Ajouter un nouvel article"}</DialogTitle>
            <DialogDescription>
              {isEditing 
                ? "Modifiez les informations du produit ci-dessous." 
                : "Remplissez les informations du produit pour l'ajouter à votre inventaire."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="visuel">Visuel</Label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background cursor-pointer hover:bg-muted/50 transition-colors"
                >
                  <span className="text-muted-foreground truncate">
                    {imageUrl ? "Image sélectionnée" : "Choisir une image"}
                  </span>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleUpload} 
                  aria-label="Charger une image d'article"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="code">Code / SKU</Label>
                <Input id="code" placeholder="ex: ROB-001" {...register("code", { required: true })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categorie">Catégorie</Label>
                <Input id="categorie" placeholder="ex: Vêtements" {...register("categorie")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nom">Désignation</Label>
                <Input id="nom" placeholder="ex: Robe Wax Fleurie" {...register("nom", { required: true })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="taille">Taille</Label>
                <Input id="taille" placeholder="ex: M" {...register("taille")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="couleur">Couleur</Label>
                <Input id="couleur" placeholder="ex: Bleu" {...register("couleur")} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input id="stock" type="number" {...register("stock", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prix_achat">Prix Achat (Ar)</Label>
                <Input id="prix_achat" type="number" step="0.01" {...register("prix_achat", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prix_vente">Prix Vente (Ar)</Label>
                <Input id="prix_vente" type="number" step="0.01" {...register("prix_vente", { required: true })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="seuil_alerte">Seuil d'alerte</Label>
              <Input id="seuil_alerte" type="number" {...register("seuil_alerte")} />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending} className="w-full">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Mettre à jour l'article" : "Enregistrer l'article"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
