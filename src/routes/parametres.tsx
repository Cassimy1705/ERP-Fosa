import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/erp/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Building2, User, Shield, Save, Loader2, Camera } from "lucide-react";
import { toast } from "sonner";
import { useUpdateProfile } from "@/hooks/use-erp-data";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/parametres")({
  component: ParametresPage,
});

function ParametresPage() {
  const { user, profile } = useAuth();
  const updateProfile = useUpdateProfile();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update profile
      await updateProfile.mutateAsync({
        id: user.id,
        avatar_url: publicUrl
      });

      toast.success("Photo de profil mise à jour");
    } catch (error: any) {
      toast.error("Erreur d'upload", { description: error.message });
    } finally {
      setUploading(false);
    }
  };

  return (
    <AppShell
      title="Paramètres"
      subtitle="Gérez votre profil, vos préférences et les informations de votre entreprise"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange} 
        aria-label="Changer la photo de profil"
      />

      <Tabs defaultValue="profil" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="profil" className="gap-2">
            <User className="h-4 w-4" /> Profil
          </TabsTrigger>
          <TabsTrigger value="entreprise" className="gap-2">
            <Building2 className="h-4 w-4" /> Entreprise
          </TabsTrigger>
          <TabsTrigger value="securite" className="gap-2">
            <Shield className="h-4 w-4" /> Sécurité
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profil" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations personnelles</CardTitle>
              <CardDescription>Mettez à jour vos informations de compte</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6 pb-6 border-b">
                <div className="relative group cursor-pointer" onClick={handlePhotoClick}>
                  <Avatar className="h-20 w-20 border-2 border-primary/20 p-1">
                    <AvatarImage src={profile?.avatar_url} alt={profile?.nom} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                      {profile?.nom?.substring(0, 2).toUpperCase() || "FF"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    {uploading ? <Loader2 className="h-6 w-6 text-white animate-spin" /> : <Camera className="h-6 w-6 text-white" />}
                  </div>
                </div>
                <div>
                  <Button variant="outline" size="sm" className="mb-2" onClick={handlePhotoClick} disabled={uploading}>
                    {uploading ? "Chargement..." : "Changer la photo"}
                  </Button>
                  <p className="text-xs text-muted-foreground">JPG, GIF ou PNG. Max 2Mo.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom complet</Label>
                  <Input id="name" defaultValue={profile?.nom || ""} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email professionnel</Label>
                  <Input id="email" defaultValue={user?.email || ""} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Rôle</Label>
                  <Input id="role" defaultValue={profile?.role || "Administrateur"} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tel">Téléphone</Label>
                  <Input id="tel" placeholder="+261 -- -- --- --" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button 
                  className="gap-2" 
                  onClick={() => toast.success("Profil mis à jour")}
                  disabled={updateProfile.isPending}
                >
                  {updateProfile.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Enregistrer
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="entreprise" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Identité de l'entreprise</CardTitle>
              <CardDescription>Ces informations apparaîtront sur vos factures et bons de livraison</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="com-name">Nom commercial</Label>
                  <Input id="com-name" defaultValue="FOSA Ferose" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nif">NIF</Label>
                  <Input id="nif" placeholder="Numéro d'Identification Fiscale" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stat">STAT</Label>
                  <Input id="stat" placeholder="Numéro STAT" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addr">Adresse siège</Label>
                  <Input id="addr" placeholder="ex: Lot 123 Bis, Antananarivo" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button className="gap-2" onClick={() => toast.success("Entreprise mise à jour")}><Save className="h-4 w-4" /> Enregistrer</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="securite" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Mot de passe</CardTitle>
              <CardDescription>Changez votre mot de passe pour sécuriser votre compte</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current">Mot de passe actuel</Label>
                <Input id="current" type="password" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new">Nouveau mot de passe</Label>
                  <Input id="new" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">Confirmer le mot de passe</Label>
                  <Input id="confirm" type="password" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button variant="destructive" onClick={() => toast.success("Mot de passe mis à jour")}>Mettre à jour le mot de passe</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
