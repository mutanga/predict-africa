import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APP_LOGO, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Plus, Filter } from "lucide-react";

export default function Markets() {
  const { user, isAuthenticated } = useAuth();
  const [category, setCategory] = useState<string>("all");
  const [status, setStatus] = useState<string>("open");

  const { data: markets, isLoading } = trpc.markets.list.useQuery(
    category === "all" ? { status } : { category, status }
  );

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
            {isAuthenticated ? (
              <>
                <Link href="/wallet">
                  <Button variant="ghost">Wallet</Button>
                </Link>
                <Link href="/profile">
                  <Button variant="ghost">Profile</Button>
                </Link>
              </>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>Sign In</a>
              </Button>
            )}
          </div>
        </div>
      </nav>

      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">Prediction Markets</h1>
            <p className="text-muted-foreground">
              Browse and trade on markets across Africa
            </p>
          </div>
          {isAuthenticated && (
            <Button asChild>
              <Link href="/create-market">
                <Plus className="mr-2 h-4 w-4" />
                Create Market
              </Link>
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-2 block">Category</label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="football">Football</SelectItem>
                    <SelectItem value="elections">Elections</SelectItem>
                    <SelectItem value="sports">Sports</SelectItem>
                    <SelectItem value="politics">Politics</SelectItem>
                    <SelectItem value="music">Music</SelectItem>
                    <SelectItem value="celebs">Celebs</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Markets Grid */}
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading markets...</div>
        ) : markets && markets.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {markets.map((market) => (
              <Link key={market.id} href={`/market/${market.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge variant="secondary">{market.category}</Badge>
                      <Badge 
                        variant={market.status === "open" ? "default" : "outline"}
                      >
                        {market.status}
                      </Badge>
                    </div>
                    {market.region && <Badge variant="outline" className="mb-2">{market.region}</Badge>}
                    <CardTitle className="line-clamp-2">{market.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="line-clamp-3 mb-4">
                      {market.description}
                    </CardDescription>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Volume:</span>
                        <span className="text-accent font-semibold">
                          ${(market.totalVolume / 100).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Liquidity:</span>
                        <span className="text-secondary font-semibold">
                          ${(market.liquidity / 100).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Resolves:</span>
                        <span className="font-medium">
                          {new Date(market.resolutionDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No markets found matching your filters.</p>
              {isAuthenticated && (
                <Button asChild>
                  <Link href="/create-market">
                    <Plus className="mr-2 h-4 w-4" />
                    Create a Market
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
