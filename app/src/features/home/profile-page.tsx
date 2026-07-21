import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Copy, LogOut, MapPin, ShieldCheck, Star, ScanLine, Sparkles } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useUserStore } from "@/store/useUserStore";
import { getCityById, getFlavorById } from "@/lib/constants/brand";
import { formatNumber } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";

export function ProfilePage() {
  const { data: user, isLoading } = useCurrentUser();
  const signOut = useUserStore((s) => s.signOut);
  const isAdmin = useUserStore((s) => s.isAdmin);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSignOutOpen, setIsSignOutOpen] = useState(false);

  const city = getCityById(user?.city);
  const flavor = getFlavorById(user?.favoriteFlavor);

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  function copyReferral() {
    if (!user) return;
    navigator.clipboard.writeText(user.referralCode).catch(() => {});
    toast({ title: "Code copié", description: user.referralCode, variant: "success" });
  }

  if (isLoading || !user) {
    return (
      <MotionPage className="max-w-lg space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </MotionPage>
    );
  }

  return (
    <MotionPage className="max-w-lg space-y-5">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 text-xl">
          <AvatarFallback>{user.displayName.slice(0, 2)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-display text-xl font-semibold">{user.displayName}</h1>
          {city && (
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> {city.name}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Star} label="Points" value={user.points} format={formatNumber} />
        <StatCard icon={ScanLine} label="Scans" value={user.scans} format={formatNumber} />
        <StatCard icon={Sparkles} label="Spins" value={user.spins} format={formatNumber} />
      </div>

      {flavor && (
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: flavor.color }} />
            <div>
              <p className="text-xs text-muted-foreground">Saveur préférée</p>
              <p className="text-sm font-semibold">{flavor.name}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div>
            <p className="text-xs text-muted-foreground">Votre code de parrainage</p>
            <p className="font-display text-lg font-bold tracking-wide">{user.referralCode}</p>
          </div>
          <Button size="icon" variant="outline" onClick={copyReferral} aria-label="Copier">
            <Copy className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>

      {isAdmin && (
        <Button variant="secondary" className="w-full" asChild>
          <Link to="/admin">
            <ShieldCheck className="h-4 w-4" /> Tableau de bord admin
          </Link>
        </Button>
      )}

      <Button variant="ghost" className="w-full text-kyufi-red" onClick={() => setIsSignOutOpen(true)}>
        <LogOut className="h-4 w-4" /> Se déconnecter
      </Button>

      <ConfirmDialog
        open={isSignOutOpen}
        onOpenChange={setIsSignOutOpen}
        variant="destructive"
        title="Se déconnecter ?"
        description="Votre progression (points, scans, badges) reste enregistrée — vous la retrouverez à la reconnexion."
        confirmLabel="Se déconnecter"
        onConfirm={handleSignOut}
      />
    </MotionPage>
  );
}
