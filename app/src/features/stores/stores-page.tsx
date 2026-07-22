import { useMemo, useState } from "react";
import { Store, Sparkles, MapPin } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useStorePoints } from "@/features/stores/hooks";
import { getCityById } from "@/lib/constants/brand";
import type { StorePointType } from "@/types";

const FILTERS: { value: StorePointType | "all"; label: string }[] = [
  { value: "all", label: "Tout" },
  { value: "vente", label: "Points de vente" },
  { value: "degustation", label: "Dégustations" },
];

export function StoresPage() {
  const { data: points, isLoading } = useStorePoints();
  const [filter, setFilter] = useState<StorePointType | "all">("all");

  const grouped = useMemo(() => {
    const filtered = (points ?? []).filter((p) => filter === "all" || p.type === filter);
    const byCity = new Map<string, typeof filtered>();
    filtered.forEach((p) => {
      const list = byCity.get(p.city) ?? [];
      list.push(p);
      byCity.set(p.city, list);
    });
    return [...byCity.entries()]
      .map(([cityId, entries]) => ({ city: getCityById(cityId), entries }))
      .sort((a, b) => (a.city?.name ?? "").localeCompare(b.city?.name ?? ""));
  }, [points, filter]);

  return (
    <MotionPage className="max-w-lg">
      <div className="mb-4 text-center">
        <h1 className="font-display text-2xl font-semibold">Où trouver KYUFI</h1>
        <p className="mt-1 text-sm text-muted-foreground">Points de vente et stands de dégustation près de chez vous.</p>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as StorePointType | "all")}>
        <TabsList className="mx-auto grid w-full max-w-md grid-cols-3">
          {FILTERS.map((f) => (
            <TabsTrigger key={f.value} value={f.value}>
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mt-4 space-y-6">
        {isLoading || !points ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)
        ) : grouped.length === 0 ? (
          <EmptyState icon={MapPin} title="Aucun point trouvé" description="Essayez un autre filtre." />
        ) : (
          grouped.map(({ city, entries }) => (
            <div key={city?.id ?? "unknown"}>
              <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" /> {city?.name}
              </h2>
              <div className="space-y-2">
                {entries.map((point) => (
                  <div
                    key={point.id}
                    className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        point.type === "degustation" ? "bg-kyufi-raspberry/15 text-kyufi-raspberry" : "bg-kyufi-pine/10 text-kyufi-pine"
                      }`}
                    >
                      {point.type === "degustation" ? <Sparkles className="h-4 w-4" /> : <Store className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold">{point.name}</p>
                        <Badge variant={point.type === "degustation" ? "accent" : "success"} className="shrink-0 text-[10px]">
                          {point.type === "degustation" ? "Dégustation" : "Vente"}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{point.address}</p>
                      {point.dateRange && (
                        <p className="mt-1 text-xs font-medium text-kyufi-raspberry">
                          Du {formatDate(point.dateRange.start)} au {formatDate(point.dateRange.end)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </MotionPage>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}
