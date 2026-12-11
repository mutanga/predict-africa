import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_LOGO, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Trophy, Medal, Award, TrendingUp } from "lucide-react";

export default function Leaderboard() {
  const { isAuthenticated } = useAuth();
  
  const { data: leaderboard, isLoading } = trpc.leaderboard.top.useQuery({ limit: 50 });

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

      <div className="container py-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Leaderboard</h1>
          <p className="text-muted-foreground">
            Top predictors across Africa ranked by total profit & loss
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-6 w-6 text-accent" />
              Top Predictors
            </CardTitle>
            <CardDescription>
              Ranked by total profit & loss (all-time)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading leaderboard...</div>
            ) : leaderboard && leaderboard.length > 0 ? (
              <div className="space-y-2">
                {leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const isTop3 = rank <= 3;
                  
                  return (
                    <div
                      key={entry.userId}
                      className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                        isTop3 ? "bg-accent/10 border-2 border-accent" : "bg-muted/30"
                      }`}
                    >
                      {/* Rank */}
                      <div className="flex items-center justify-center w-12 h-12">
                        {rank === 1 && <Trophy className="h-8 w-8 text-accent" />}
                        {rank === 2 && <Medal className="h-7 w-7 text-secondary" />}
                        {rank === 3 && <Award className="h-6 w-6 text-muted-foreground" />}
                        {rank > 3 && (
                          <span className="text-2xl font-bold text-muted-foreground">
                            {rank}
                          </span>
                        )}
                      </div>

                      {/* User Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-lg">
                            {entry.user?.name || "Anonymous"}
                          </span>
                          {isTop3 && (
                            <Badge variant="secondary">
                              {rank === 1 ? "🥇 Champion" : rank === 2 ? "🥈 Runner-up" : "🥉 3rd Place"}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{entry.totalTrades} trades</span>
                          <span>•</span>
                          <span>
                            {entry.totalPredictions > 0
                              ? ((entry.correctPredictions / entry.totalPredictions) * 100).toFixed(1)
                              : 0}% accuracy
                          </span>
                          <span>•</span>
                          <span>{entry.marketsCreated} markets created</span>
                        </div>
                      </div>

                      {/* P&L */}
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${
                          entry.totalProfitLoss >= 0 ? "text-green-600" : "text-red-600"
                        }`}>
                          {entry.totalProfitLoss >= 0 ? "+" : ""}
                          ${(entry.totalProfitLoss / 100).toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          Total P&L
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">No leaderboard data yet</p>
                <p className="text-sm text-muted-foreground">
                  Be the first to trade and climb the rankings!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {!isAuthenticated && (
          <Card className="mt-8 bg-accent/10 border-accent">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-bold mb-2">Join the Competition</h3>
              <p className="text-muted-foreground mb-4">
                Sign in to start trading and see your name on the leaderboard
              </p>
              <Button asChild size="lg">
                <a href={getLoginUrl()}>Get Started</a>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
