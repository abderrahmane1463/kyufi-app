import { useState } from "react";
import { motion } from "framer-motion";
import { Store, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { track } from "@/lib/analytics";
import { sleep } from "@/lib/utils";

/** Fulfils the "increase store demand" business goal directly: a friction-free way for a consumer to signal an unstocked point of sale. */
export function StoreRequestCard({ onDone }: { onDone: () => void }) {
  const [storeName, setStoreName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const { toast } = useToast();

  async function handleSubmit() {
    if (!storeName.trim()) return;
    setIsSubmitting(true);
    track("store_request_clicked", { storeName });
    await sleep(700); // TODO(firebase): write to /storeRequests collection
    setIsSubmitting(false);
    setIsSent(true);
    toast({ title: "Demande envoyée", description: "Merci ! Nous transmettons votre demande au distributeur.", variant: "success" });
  }

  if (isSent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-card p-6 text-center"
      >
        <Store className="h-10 w-10 text-kyufi-pine" />
        <h2 className="font-display text-lg font-semibold">Demande envoyée !</h2>
        <p className="text-sm text-muted-foreground">
          KYUFI sera bientôt disponible chez <strong>{storeName}</strong>.
        </p>
        <Button className="w-full" onClick={onDone}>
          Retour
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-kyufi-sky/25">
          <Store className="h-5 w-5 text-kyufi-pine" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold">Demander KYUFI en magasin</h2>
          <p className="text-sm text-muted-foreground">Indiquez le nom du commerce.</p>
        </div>
      </div>

      <div className="relative">
        <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Nom du magasin ou de l'épicerie"
          value={storeName}
          onChange={(e) => setStoreName(e.target.value)}
          className="pl-10"
        />
      </div>

      <Button className="w-full" disabled={!storeName.trim() || isSubmitting} onClick={handleSubmit}>
        <Send className="h-4 w-4" />
        {isSubmitting ? "Envoi..." : "Envoyer la demande"}
      </Button>
    </div>
  );
}
