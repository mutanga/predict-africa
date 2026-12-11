import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { APP_LOGO, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link, useParams } from "wouter";
import { ArrowLeft, MessageSquare, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export default function MarketDetail() {
  const { id } = useParams<{ id: string }>();
  const marketId = parseInt(id || "0");
  const { user, isAuthenticated } = useAuth();
  
  const { data: market } = trpc.markets.getById.useQuery({ id: marketId });
  const { data: outcomes } = trpc.markets.getOutcomes.useQuery({ marketId });
  const { data: comments } = trpc.markets.getComments.useQuery({ marketId });
  const { data: balance } = trpc.wallet.balance.useQuery(undefined, { enabled: isAuthenticated });
  
  const [selectedOutcome, setSelectedOutcome] = useState<number | null>(null);
  const [shares, setShares] = useState<string>("10");
  const [comment, setComment] = useState<string>("");
  
  const buyMutation = trpc.positions.buy.useMutation({
    onSuccess: () => {
      toast.success("Position purchased successfully!");
      setShares("10");
      setSelectedOutcome(null);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to purchase position");
    },
  });
  
  const commentMutation = trpc.markets.addComment.useMutation({
    onSuccess: () => {
      toast.success("Comment added!");
      setComment("");
    },
    onError: (error) => {
      toast.error("Failed to add comment");
    },
  });
  
  const handleBuy = () => {
    if (!selectedOutcome || !shares) {
      toast.error("Please select an outcome and enter shares");
      return;
    }
    
    const sharesNum = parseInt(shares);
    if (sharesNum <= 0) {
      toast.error("Shares must be positive");
      return;
    }
    
    // Simple pricing: 50 cents per share
    const price = 50;
    
    buyMutation.mutate({
      marketId,
      outcomeId: selectedOutcome,
      shares: sharesNum,
      price,
    });
  };
  
  const handleComment = () => {
    if (!comment.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }
    
    commentMutation.mutate({
      marketId,
      content: comment,
    });
  };

  if (!market) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading market...</p>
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
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/markets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Markets
          </Link>
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Market Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start gap-2 mb-2">
                  <Badge variant="secondary">{market.category}</Badge>
                  <Badge variant={market.status === "open" ? "default" : "outline"}>
                    {market.status}
                  </Badge>
                  {market.region && <Badge variant="outline">{market.region}</Badge>}
                </div>
                <CardTitle className="text-3xl">{market.title}</CardTitle>
                <CardDescription className="text-base mt-4">
                  {market.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Total Volume</p>
                    <p className="text-lg font-semibold text-accent">
                      LC {(market.totalVolume / 100).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Liquidity</p>
                    <p className="text-lg font-semibold text-secondary">
                      LC {(market.liquidity / 100).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Fee</p>
                    <p className="text-lg font-semibold">
                      {(market.fee / 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Resolution Date</p>
                    <p className="text-lg font-semibold">
                      {new Date(market.resolutionDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Outcomes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Outcomes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {outcomes && outcomes.length > 0 ? (
                  <div className="space-y-3">
                    {outcomes.map((outcome) => (
                      <div
                        key={outcome.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                          selectedOutcome === outcome.id
                            ? "border-secondary bg-secondary/10"
                            : "border-border hover:border-secondary/50"
                        }`}
                        onClick={() => setSelectedOutcome(outcome.id)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{outcome.name}</span>
                          <span className="text-lg font-semibold text-secondary">
                            {(outcome.probability / 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="mt-2">
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-secondary"
                              style={{ width: `${outcome.probability / 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">No outcomes available</p>
                )}
              </CardContent>
            </Card>

            {/* Comments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Discussion ({comments?.length || 0})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isAuthenticated && (
                  <div className="mb-6">
                    <Textarea
                      placeholder="Share your thoughts..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="mb-2"
                    />
                    <Button onClick={handleComment} disabled={commentMutation.isPending}>
                      {commentMutation.isPending ? "Posting..." : "Post Comment"}
                    </Button>
                  </div>
                )}
                
                <div className="space-y-4">
                  {comments && comments.length > 0 ? (
                    comments.map((c) => (
                      <div key={c.id} className="border-b pb-4 last:border-0">
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm">
                                {c.user?.name || "Anonymous"}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(c.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm">{c.content}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm">No comments yet. Be the first!</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Trading */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6">
              <CardHeader>
                <CardTitle>Place Position</CardTitle>
                {isAuthenticated && (
                  <CardDescription>
                    Balance: LC {((balance?.amount || 0) / 100).toFixed(2)}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {isAuthenticated ? (
                  market.status === "open" ? (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Selected Outcome
                        </label>
                        <p className="text-sm text-muted-foreground">
                          {selectedOutcome
                            ? outcomes?.find((o) => o.id === selectedOutcome)?.name
                            : "Select an outcome above"}
                        </p>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Number of Shares
                        </label>
                        <Input
                          type="number"
                          value={shares}
                          onChange={(e) => setShares(e.target.value)}
                          min="1"
                          placeholder="10"
                        />
                      </div>
                      
                      <div className="p-3 bg-muted rounded-lg">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Price per share:</span>
                          <span className="font-medium">LC 0.50</span>
                        </div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Shares:</span>
                          <span className="font-medium">{shares || 0}</span>
                        </div>
                        <div className="flex items-center justify-between font-semibold pt-2 border-t">
                          <span>Total Cost:</span>
                          <span className="text-accent">
                            LC {((parseInt(shares || "0") * 50) / 100).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      
                      <Button
                        className="w-full"
                        onClick={handleBuy}
                        disabled={!selectedOutcome || buyMutation.isPending}
                      >
                        {buyMutation.isPending ? "Processing..." : "Buy Shares"}
                      </Button>
                      
                      <Button
                        variant="outline"
                        className="w-full"
                        asChild
                      >
                        <Link href={`/market/${marketId}/analytics`}>View Analytics</Link>
                      </Button>
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      This market is {market.status}. Trading is not available.
                    </p>
                  )
                ) : (
                  <div className="text-center">
                    <p className="text-muted-foreground mb-4 text-sm">
                      Sign in to place positions
                    </p>
                    <Button asChild className="w-full">
                      <a href={getLoginUrl()}>Sign In</a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
