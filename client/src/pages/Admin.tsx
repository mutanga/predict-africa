import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_LOGO, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { Shield, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: markets, refetch } = trpc.markets.list.useQuery(undefined, {
    enabled: isAuthenticated && user?.role === "admin",
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              You need to be signed in to access the admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You don't have permission to access the admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/">Go Home</Link>
            </Button>
          </CardContent>
        </Card>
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
            <Link href="/wallet">
              <Button variant="ghost">Wallet</Button>
            </Link>
            <Link href="/profile">
              <Button variant="ghost">Profile</Button>
            </Link>
            <Link href="/admin">
              <Button variant="default">
                <Shield className="mr-2 h-4 w-4" />
                Admin
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Shield className="h-10 w-10 text-accent" />
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage markets, resolve outcomes, and moderate the platform
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Markets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{markets?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Open Markets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">
                {markets?.filter(m => m.status === "open").length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Pending Resolution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {markets?.filter(m => m.status === "open" && new Date(m.resolutionDate) < new Date()).length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Resolved Markets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                {markets?.filter(m => m.status === "resolved").length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Markets Management */}
        <Card>
          <CardHeader>
            <CardTitle>Market Management</CardTitle>
            <CardDescription>
              Review and resolve markets
            </CardDescription>
          </CardHeader>
          <CardContent>
            {markets && markets.length > 0 ? (
              <div className="space-y-4">
                {markets.map((market) => {
                  const isPastResolution = new Date(market.resolutionDate) < new Date();
                  const needsResolution = market.status === "open" && isPastResolution;
                  
                  return (
                    <div
                      key={market.id}
                      className={`p-4 border rounded-lg ${
                        needsResolution ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="secondary">{market.category}</Badge>
                            {market.status === "open" && (
                              <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                                <Clock className="mr-1 h-3 w-3" />
                                Open
                              </Badge>
                            )}
                            {market.status === "resolved" && (
                              <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">
                                <CheckCircle className="mr-1 h-3 w-3" />
                                Resolved
                              </Badge>
                            )}
                            {needsResolution && (
                              <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                                Needs Resolution
                              </Badge>
                            )}
                            {market.region && (
                              <Badge variant="outline">{market.region}</Badge>
                            )}
                          </div>
                          <h3 className="text-lg font-semibold mb-1">{market.title}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            {market.description}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>Resolution: {new Date(market.resolutionDate).toLocaleDateString()}</span>
                            <span>•</span>
                            <span>Volume: LC {(market.totalVolume / 100).toFixed(2)}</span>
                            <span>•</span>
                            <span>Liquidity: LC {(market.liquidity / 100).toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <Link href={`/market/${market.id}`}>View</Link>
                          </Button>
                          {market.status === "open" && (
                            <Button
                              variant={needsResolution ? "default" : "outline"}
                              size="sm"
                              onClick={() => setLocation(`/admin/resolve/${market.id}`)}
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No markets found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
