import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { QrCode, Camera } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CameraView } from "@/features/scanner/camera-view";
import { ScanStatusPanel } from "@/features/scanner/components/scan-status-panel";
import { ScanResultCard } from "@/features/scanner/scan-result-card";
import { StoreRequestCard } from "@/features/scanner/store-request-card";
import { useSubmitScan } from "@/features/scanner/hooks";
import { useScanRecognition } from "@/features/scanner/use-scan-recognition";
import { FLAVORS } from "@/lib/constants/brand";
import { useToast } from "@/components/ui/use-toast";

export function ScannerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isStoreRequest = searchParams.get("intent") === "store-request";

  const [code, setCode] = useState("");
  const submitScan = useSubmitScan();
  const recognition = useScanRecognition();
  const { toast } = useToast();

  async function handleCapture(video: HTMLVideoElement) {
    try {
      const result = await recognition.recognize(video);
      await submitScan.mutateAsync({ method: "ai-vision", flavorId: result.flavorId });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      recognition.reset();
      toast({
        title: "Reconnaissance impossible",
        description: "Essayez un meilleur éclairage, ou utilisez le code produit.",
        variant: "destructive",
      });
    }
  }

  function handleManualSubmit() {
    const match = FLAVORS.find((f) => code.trim().toUpperCase().includes(f.id.split("-")[0].toUpperCase()));
    submitScan.mutate({ method: "qr", flavorId: match?.id });
  }

  function reset() {
    submitScan.reset();
    recognition.reset();
    setCode("");
    setSearchParams({});
  }

  if (isStoreRequest && !submitScan.data) {
    return (
      <MotionPage className="max-w-md">
        <StoreRequestCard onDone={reset} />
      </MotionPage>
    );
  }

  return (
    <MotionPage className="max-w-md">
      <div className="mb-5 text-center">
        <h1 className="font-display text-2xl font-semibold">Scanner un produit</h1>
        <p className="mt-1 text-sm text-muted-foreground">Gagnez des points à chaque scan KYUFI.</p>
      </div>

      <AnimatePresence>
        {submitScan.data ? (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ScanResultCard
              scan={submitScan.data.scan}
              pointsAwarded={submitScan.data.pointsAwarded}
              claimedSpin={submitScan.data.claimedSpin}
              onDone={reset}
            />
          </motion.div>
        ) : (
          <motion.div key="scan" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Tabs defaultValue="camera">
              <TabsList className="mx-auto mb-4 grid w-full max-w-xs grid-cols-2">
                <TabsTrigger value="camera">
                  <Camera className="mr-1.5 h-4 w-4" /> Caméra
                </TabsTrigger>
                <TabsTrigger value="code">
                  <QrCode className="mr-1.5 h-4 w-4" /> Code
                </TabsTrigger>
              </TabsList>

              <TabsContent value="camera">
                <CameraView
                  phase={recognition.phase}
                  boundingBox={recognition.boundingBox}
                  onCapture={handleCapture}
                  disabled={submitScan.isPending}
                />
                <ScanStatusPanel phase={recognition.phase} confidence={recognition.confidence} />
              </TabsContent>

              <TabsContent value="code">
                <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6">
                  <p className="text-sm text-muted-foreground">
                    Saisissez le code imprimé sous le stick ou l'étui.
                  </p>
                  <Input
                    placeholder="Ex: VERT-MENTHE-10"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="text-center uppercase tracking-wide"
                  />
                  <Button disabled={!code.trim() || submitScan.isPending} onClick={handleManualSubmit}>
                    {submitScan.isPending ? (
                      <>
                        <Spinner size={16} /> Validation...
                      </>
                    ) : (
                      "Valider le code"
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionPage>
  );
}
