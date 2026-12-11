import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_LOGO } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { BarChart3, TrendingUp, Users, DollarSign, Globe, Activity } from "lucide-react";
import { useMemo } from "react";
import AfricaMap from "@/components/AfricaMap";

export default function PlatformAnalytics() {
  const { isAuthenticated } = useAuth();

  const { data: analytics } = trpc.analytics.platform.useQuery();
  const { data: countryData } = trpc.analytics.countries.useQuery();

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    if (!analytics) return null;

    const totalVolume = analytics.platformVolume.reduce((sum, item) => sum + item.volume, 0);
    const totalTrades = analytics.platformVolume.reduce((sum, item) => sum + item.tradeCount, 0);
    const totalMarkets = analytics.topMarkets.length;
    const totalUsers = analytics.userGrowth.reduce((sum, item) => sum + item.newUsers, 0);

    return {
      totalVolume: totalVolume / 100,
      totalTrades,
      totalMarkets,
      totalUsers,
    };
  }, [analytics]);

  // Process volume data for chart
  const volumeChartData = useMemo(() => {
    if (!analytics?.platformVolume) return [];
    return analytics.platformVolume.map((item) => ({
      date: new Date(item.date).toLocaleDateString(),
      volume: item.volume / 100,
      trades: item.tradeCount,
      users: item.uniqueUsers,
    }));
  }, [analytics]);

  // Process user growth for chart
  const userGrowthData = useMemo(() => {
    if (!analytics?.userGrowth) return [];
    let cumulative = 0;
    return analytics.userGrowth.map((item) => {
      cumulative += item.newUsers;
      return {
        date: new Date(item.date).toLocaleDateString(),
        newUsers: item.newUsers,
        totalUsers: cumulative,
      };
    });
  }, [analytics]);

  if (!analytics) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading platform analytics...</p>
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
            <Link href="/markets">
              <Button variant="ghost">Markets</Button>
            </Link>
            <Link href="/leaderboard">
              <Button variant="ghost">Leaderboard</Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Globe className="h-10 w-10 text-accent" />
            Platform Analytics
          </h1>
          <p className="text-lg text-muted-foreground">
            Comprehensive overview of Predict.Africa's performance and growth
          </p>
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
                <p className="text-xs text-muted-foreground mt-1">All-time trading volume</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Activity className="h-4 w-4 text-blue-600" />
                  Total Trades
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summaryStats.totalTrades}</div>
                <p className="text-xs text-muted-foreground mt-1">Positions placed</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-purple-600" />
                  Active Markets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summaryStats.totalMarkets}</div>
                <p className="text-xs text-muted-foreground mt-1">Markets created</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4 text-orange-600" />
                  Total Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{summaryStats.totalUsers}</div>
                <p className="text-xs text-muted-foreground mt-1">Registered predictors</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Platform Volume Chart */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Platform Trading Volume</CardTitle>
            <CardDescription>Daily trading activity across all markets</CardDescription>
          </CardHeader>
          <CardContent>
            {volumeChartData.length > 0 ? (
              <div className="space-y-4">
                {volumeChartData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{item.date}</span>
                      <span className="font-medium">LC {item.volume.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div 
                        className="h-6 bg-accent rounded transition-all" 
                        style={{ width: `${(item.volume / Math.max(...volumeChartData.map(d => d.volume))) * 100}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{item.trades} trades</span>
                      <span>•</span>
                      <span>{item.users} unique users</span>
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

        {/* Country Map */}
        {countryData && (
          <div className="mb-8">
            <AfricaMap data={countryData} />
          </div>
        )}

        {/* Markets by Category */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Markets by Category</CardTitle>
            <CardDescription>Distribution of markets across different categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.marketsByCategory.map((category) => {
                const count = typeof category.count === 'string' ? parseInt(category.count) : category.count;
                const volume = typeof category.totalVolume === 'string' ? parseFloat(category.totalVolume) : category.totalVolume;
                const maxCount = Math.max(...analytics.marketsByCategory.map(c => 
                  typeof c.count === 'string' ? parseInt(c.count) : c.count
                ));

                return (
                  <div key={category.category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="capitalize">
                          {category.category}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {count} {count === 1 ? 'market' : 'markets'}
                        </span>
                      </div>
                      <span className="text-sm font-medium">
                        LC {(volume / 100).toFixed(2)} volume
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-3">
                      <div
                        className="bg-secondary h-3 rounded-full transition-all"
                        style={{ width: `${(count / maxCount) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top Markets */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Top Markets by Volume</CardTitle>
            <CardDescription>Highest trading volume markets on the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.topMarkets.map((market, index) => (
                <Link key={market.id} href={`/market/${market.id}`}>
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 cursor-pointer transition-colors">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center font-bold text-sm">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="secondary" className="text-xs">
                            {market.category}
                          </Badge>
                          {market.region && (
                            <Badge variant="outline" className="text-xs">
                              {market.region}
                            </Badge>
                          )}
                          <Badge 
                            variant={market.status === 'open' ? 'default' : 'outline'}
                            className="text-xs"
                          >
                            {market.status}
                          </Badge>
                        </div>
                        <h3 className="font-medium line-clamp-1">{market.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          Resolves: {new Date(market.resolutionDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-lg">LC {(market.totalVolume / 100).toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">volume</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* User Growth */}
        <Card>
          <CardHeader>
            <CardTitle>User Growth</CardTitle>
            <CardDescription>New user registrations over time</CardDescription>
          </CardHeader>
          <CardContent>
            {userGrowthData.length > 0 ? (
              <div className="space-y-4">
                {userGrowthData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{item.date}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-green-600 font-medium">+{item.newUsers} new</span>
                        <span className="font-bold">{item.totalUsers} total</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div 
                        className="h-6 bg-green-600 rounded transition-all" 
                        style={{ width: `${(item.newUsers / Math.max(...userGrowthData.map(d => d.newUsers))) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No user growth data available yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
