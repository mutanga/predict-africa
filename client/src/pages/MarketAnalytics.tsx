import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_LOGO } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link, useRoute } from "wouter";
import { ArrowLeft, TrendingUp, Users, DollarSign, PieChart } from "lucide-react";
import { useMemo } from "react";

export default function MarketAnalytics() {
  const { isAuthenticated } = useAuth();
  const [, params] = useRoute("/market/:id/analytics");
  const marketId = params?.id ? parseInt(params.id) : null;

  const { data: market } = trpc.markets.getById.useQuery(
    { id: marketId! },
    { enabled: !!marketId }
  );

  const { data: analytics } = trpc.analytics.market.useQuery(
    { marketId: marketId! },
    { enabled: !!marketId }
  );

  // Process volume data for chart
  const volumeChartData = useMemo(() => {
    if (!analytics?.volumeData) return [];
    return analytics.volumeData.map((item) => ({
      date: new Date(item.date).toLocaleDateString(),
      volume: item.volume / 100, // Convert cents to dollars
      trades: item.tradeCount,
    }));
  }, [analytics]);

  // Process price history for chart
  const priceChartData = useMemo(() => {
    if (!analytics?.priceHistory || !analytics?.currentOutcomes) return {};
    
    const dataByOutcome: Record<number, any[]> = {};
    
    analytics.priceHistory.forEach((item) => {
      if (item.outcomeId && item.price !== null) {
        if (!dataByOutcome[item.outcomeId]) {
          dataByOutcome[item.outcomeId] = [];
        }
        dataByOutcome[item.outcomeId].push({
          timestamp: new Date(item.timestamp).toLocaleString(),
          price: item.price / 100, // Convert cents to dollars
        });
      }
    });

    return dataByOutcome;
  }, [analytics]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    if (!analytics) return null;

    const totalVolume = analytics.volumeData.reduce((sum, item) => sum + item.volume, 0);
    const totalTrades = analytics.volumeData.reduce((sum, item) => sum + item.tradeCount, 0);
    const uniqueParticipants = analytics.participantCount ?? null;
    const avgTradeSize = totalTrades > 0 ? totalVolume / totalTrades : 0;

    return {
      totalVolume: totalVolume / 100,
      totalTrades,
      uniqueParticipants,
      avgTradeSize: avgTradeSize / 100,
    };
  }, [analytics]);

  if (!market || !analytics) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer">
              <img src={APP_LOGO} alt="Predict.Africa" className="h-10 w-10" />
              <span className="text-xl font-bold text-foreground">PREDICT<span className="text-secondary">.AFRICA</span></span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Link href={`/market/${marketId}`}>
              <Button variant="ghost">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Market
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary">{market.category}</Badge>
            {market.region && <Badge variant="outline">{market.region}</Badge>}
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <PieChart className="h-10 w-10 text-accent" />
            Market Analytics
          </h1>
          <p className="text-lg text-muted-foreground mb-4">{market.title}</p>
        </div>

        {/* Summary Stats */}
        {summaryStats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  Total Volume
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">LC {summaryStats.totalVolume.toFixed(2)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  Total Trades
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summaryStats.totalTrades}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4 text-purple-600" />
                  Participants
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summaryStats.uniqueParticipants}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-orange-600" />
                  Avg Trade Size
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">LC {summaryStats.avgTradeSize.toFixed(2)}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Trading Volume Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Trading Volume Over Time</CardTitle>
            <CardDescription>Daily trading volume and number of trades</CardDescription>
          </CardHeader>
          <CardContent>
            {volumeChartData.length > 0 ? (
              <div className="space-y-4">
                {volumeChartData.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-24 text-sm text-muted-foreground">{item.date}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div 
                          className="h-8 bg-accent rounded" 
                          style={{ width: `${(item.volume / Math.max(...volumeChartData.map(d => d.volume))) * 100}%` }}
                        />
                        <span className="text-sm font-medium">LC {item.volume.toFixed(2)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{item.trades} trades</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No trading data available yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Current Outcome Probabilities */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Current Market Odds</CardTitle>
            <CardDescription>Live probability distribution across outcomes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.currentOutcomes.map((outcome) => {
                const probability = outcome.probability / 100;
                const positionData = analytics.positionDistribution.find(
                  (p) => p.outcomeId === outcome.id
                );

                return (
                  <div key={outcome.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{outcome.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {probability.toFixed(1)}% • {positionData?.holderCount || 0} holders
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div
                        className="bg-accent h-3 rounded-full transition-all"
                        style={{ width: `${probability}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Participants */}
        <Card>
          <CardHeader>
            <CardTitle>Top Participants</CardTitle>
            <CardDescription>Users with highest trading volume in this market</CardDescription>
          </CardHeader>
          <CardContent>
            {analytics.participants.length > 0 ? (
              <div className="space-y-3">
                {analytics.participants
                  .sort((a, b) => b.totalVolume - a.totalVolume)
                  .slice(0, 10)
                  .map((participant, index) => (
                    <div key={participant.userId} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">User #{participant.userId}</div>
                          <div className="text-sm text-muted-foreground">
                            {participant.tradeCount} trades
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">LC {(participant.totalVolume / 100).toFixed(2)}</div>
                        <div className="text-xs text-muted-foreground">total volume</div>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                {analytics.participationRestricted ? 'Individual participation details are private. Public counts require at least 5 participants.' : 'No participants yet'}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
