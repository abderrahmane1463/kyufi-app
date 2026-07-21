import { useEffect, useMemo, useState } from "react";
import { ScanLine, Users, Repeat, Store, Sparkles, TrendingUp } from "lucide-react";
import { MotionPage } from "@/components/layout/motion-page";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { TrendChart } from "@/features/dashboard/charts/trend-chart";
import { BarChart } from "@/features/dashboard/charts/bar-chart";
import { HeatmapChart } from "@/features/dashboard/charts/heatmap-chart";
import { InfluencerRoiTable } from "@/features/dashboard/influencer-roi-table";
import { ScanFeedList } from "@/features/dashboard/scan-feed-list";
import { LiveMetricsBar } from "@/features/dashboard/live-metrics-bar";
import { AdminLeaderboardTable } from "@/features/dashboard/admin-leaderboard-table";
import { ScanAnalyticsPanel } from "@/features/dashboard/scan-analytics-panel";
import { ConversionPanel } from "@/features/dashboard/conversion-panel";
import {
  useActivityHeatmap,
  useCityMetrics,
  useDailyMetrics,
  useFlavorMetrics,
  useInfluencerCampaigns,
  useScanFeed,
  useScanMethodMetrics,
} from "@/features/dashboard/hooks";
import { useLeaderboard } from "@/features/leaderboard/hooks";
import { PRIORITY_CITY_IDS, getCityById } from "@/lib/constants/brand";
import { formatNumber } from "@/lib/utils";
import { track } from "@/lib/analytics";

const METRIC_OPTIONS = [
  { key: "scans" as const, label: "Scans", color: "#076640" },
  { key: "trials" as const, label: "Essais", color: "#d1266f" },
  { key: "repeatPurchases" as const, label: "Réachats", color: "#431c76" },
  { key: "newUsers" as const, label: "Nouveaux comptes", color: "#6fd6e5" },
  { key: "storeRequests" as const, label: "Demandes magasin", color: "#ffd735" },
];

function sum<K extends string>(rows: Record<K, number>[], key: K) {
  return rows.reduce((s, r) => s + r[key], 0);
}

export function DashboardPage() {
  const { data: daily, isLoading: dailyLoading } = useDailyMetrics();
  const { data: cities, isLoading: citiesLoading } = useCityMetrics();
  const { data: campaigns, isLoading: campaignsLoading } = useInfluencerCampaigns();
  const { data: scans, isLoading: scansLoading } = useScanFeed();
  const { data: flavorMetrics, isLoading: flavorLoading } = useFlavorMetrics();
  const { data: methodMetrics, isLoading: methodLoading } = useScanMethodMetrics();
  const { data: heatmap, isLoading: heatmapLoading } = useActivityHeatmap();
  const { data: leaderboard, isLoading: leaderboardLoading } = useLeaderboard();
  const [metricKey, setMetricKey] = useState<(typeof METRIC_OPTIONS)[number]["key"]>("scans");

  useEffect(() => {
    track("dashboard_viewed");
  }, []);

  const kpis = useMemo(() => {
    if (!daily) return null;
    const last30 = daily.slice(-30);
    const prev30 = daily.slice(-60, -30);

    const pct = (curr: number, prev: number) => (prev === 0 ? 0 : ((curr - prev) / prev) * 100);

    return {
      scans: { value: sum(last30, "scans"), delta: pct(sum(last30, "scans"), sum(prev30, "scans")) },
      trials: { value: sum(last30, "trials"), delta: pct(sum(last30, "trials"), sum(prev30, "trials")) },
      repeat: {
        value: sum(last30, "repeatPurchases"),
        delta: pct(sum(last30, "repeatPurchases"), sum(prev30, "repeatPurchases")),
      },
      newUsers: { value: sum(last30, "newUsers"), delta: pct(sum(last30, "newUsers"), sum(prev30, "newUsers")) },
      storeRequests: {
        value: sum(last30, "storeRequests"),
        delta: pct(sum(last30, "storeRequests"), sum(prev30, "storeRequests")),
      },
      spins: { value: sum(last30, "spins"), delta: pct(sum(last30, "spins"), sum(prev30, "spins")) },
    };
  }, [daily]);

  const chartData = useMemo(
    () => daily?.slice(-60).map((d) => ({ date: d.date, value: d[metricKey] })) ?? [],
    [daily, metricKey]
  );

  const cityBarData = useMemo(() => {
    if (!cities) return [];
    return [...cities]
      .sort((a, b) => b.scans - a.scans)
      .slice(0, 8)
      .map((c) => ({
        label: getCityById(c.cityId)?.name ?? c.cityId,
        value: c.scans,
        color: PRIORITY_CITY_IDS.includes(c.cityId as (typeof PRIORITY_CITY_IDS)[number]) ? "#076640" : "#b7ca39",
      }));
  }, [cities]);

  return (
    <MotionPage className="max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Tableau de bord</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Essai, réachat, demande en magasin, ROI influence — les 30 derniers jours.
        </p>
      </div>

      <LiveMetricsBar scans={scans} daily={daily} />

      {dailyLoading || !kpis ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Scans" value={kpis.scans.value} delta={kpis.scans.delta} deltaSuffix=" vs préc." icon={ScanLine} />
          <StatCard label="Essais" value={kpis.trials.value} delta={kpis.trials.delta} deltaSuffix=" vs préc." icon={TrendingUp} />
          <StatCard label="Réachats" value={kpis.repeat.value} delta={kpis.repeat.delta} deltaSuffix=" vs préc." icon={Repeat} />
          <StatCard label="Nouveaux comptes" value={kpis.newUsers.value} delta={kpis.newUsers.delta} deltaSuffix=" vs préc." icon={Users} />
          <StatCard label="Demandes magasin" value={kpis.storeRequests.value} delta={kpis.storeRequests.delta} deltaSuffix=" vs préc." icon={Store} />
          <StatCard label="Spins joués" value={kpis.spins.value} delta={kpis.spins.delta} deltaSuffix=" vs préc." icon={Sparkles} />
        </div>
      )}

      <Tabs defaultValue="overview">
        <div className="overflow-x-auto no-scrollbar">
          <TabsList className="w-max">
            <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="cities">Villes</TabsTrigger>
            <TabsTrigger value="scans">Analyse scans</TabsTrigger>
            <TabsTrigger value="conversion">Conversion</TabsTrigger>
            <TabsTrigger value="leaderboard">Classement</TabsTrigger>
            <TabsTrigger value="heatmap">Chaleur</TabsTrigger>
            <TabsTrigger value="influence">Influence</TabsTrigger>
            <TabsTrigger value="activity">Activité</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle>Tendance</CardTitle>
                  <CardDescription>60 derniers jours</CardDescription>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {METRIC_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setMetricKey(opt.key)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        metricKey === opt.key ? "text-white" : "bg-muted text-muted-foreground"
                      }`}
                      style={metricKey === opt.key ? { backgroundColor: opt.color } : undefined}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {dailyLoading ? (
                <Skeleton className="h-56 w-full" />
              ) : (
                <TrendChart
                  data={chartData}
                  color={METRIC_OPTIONS.find((o) => o.key === metricKey)?.color}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cities">
          <Card>
            <CardHeader>
              <CardTitle>Scans par ville</CardTitle>
              <CardDescription>Vert = priorité 1 (70% du budget) · Jaune-vert = priorité 2</CardDescription>
            </CardHeader>
            <CardContent>
              {citiesLoading ? <Skeleton className="h-56 w-full" /> : <BarChart data={cityBarData} />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scans">
          <Card>
            <CardHeader>
              <CardTitle>Analyse des scans</CardTitle>
              <CardDescription>Répartition par saveur et par méthode de reconnaissance</CardDescription>
            </CardHeader>
            <CardContent>
              {flavorLoading || methodLoading || !flavorMetrics || !methodMetrics ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ScanAnalyticsPanel flavorMetrics={flavorMetrics} methodMetrics={methodMetrics} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conversion">
          <Card>
            <CardHeader>
              <CardTitle>Entonnoir & conversion</CardTitle>
              <CardDescription>Du scan au réachat, et le taux d'essai par ville</CardDescription>
            </CardHeader>
            <CardContent>
              {dailyLoading || citiesLoading || !daily || !cities ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <ConversionPanel daily={daily} cities={cities} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard">
          <Card>
            <CardHeader>
              <CardTitle>Top ambassadeurs</CardTitle>
              <CardDescription>Classement général par points cumulés</CardDescription>
            </CardHeader>
            <CardContent>
              {leaderboardLoading || !leaderboard ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <AdminLeaderboardTable entries={leaderboard} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="heatmap">
          <Card>
            <CardHeader>
              <CardTitle>Carte de chaleur d'activité</CardTitle>
              <CardDescription>Scans par heure et par jour — utile pour caler les push notifications</CardDescription>
            </CardHeader>
            <CardContent>
              {heatmapLoading || !heatmap ? <Skeleton className="h-64 w-full" /> : <HeatmapChart cells={heatmap} />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="influence">
          <Card>
            <CardHeader>
              <CardTitle>ROI par créateur</CardTitle>
              <CardDescription>Coût par essai vs revenu estimé (380 DZD / étui)</CardDescription>
            </CardHeader>
            <CardContent>
              {campaignsLoading || !campaigns ? (
                <Skeleton className="h-64 w-full" />
              ) : (
                <InfluencerRoiTable campaigns={campaigns} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Scans en direct</CardTitle>
              <CardDescription>Derniers événements de scan produit</CardDescription>
            </CardHeader>
            <CardContent>
              {scansLoading || !scans ? <Skeleton className="h-64 w-full" /> : <ScanFeedList scans={scans} />}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <p className="text-center text-xs text-muted-foreground">
        {formatNumber(daily?.reduce((s, d) => s + d.scans, 0) ?? 0)} scans cumulés depuis le lancement.
      </p>
    </MotionPage>
  );
}
