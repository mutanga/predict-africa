import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { APP_LOGO, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link, useLocation, useRoute } from "wouter";
import { Shield, CheckCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function AdminResolve() {
  const { user, isAuthenticated } = useAuth();
  const [, params] = useRoute("/admin/resolve/:id");
  const [, setLocation] = useLocation();
  const marketId = params?.id ? parseInt(params.id) : null;

  const [selectedOutcome, setSelectedOutcome] = useState<string>("");
  const [resolutionNotes, setResolutionNotes] = useState("");

  const { data: market, refetch: refetchMarket } = trpc.markets.getById.useQuery(
    { id: marketId! },
    { enabled: !!marketId && isAuthenticated && user?.role === "admin" }
  );

  const { data: outcomes } = trpc.markets.getOutcomes.useQuery(
    { marketId: marketId! },
    { enabled: !!marketId && isAuthenticated }
  );

  const resolveMutation = trpc.resolution.resolve.useMutation({
    onSuccess: () => {
      toast.success("Market resolved successfully!");
      refetchMarket();
      setTimeout(() => setLocation("/admin"), 1000);
    },
    onError: (error) => {
      toast.error(`Failed to resolve market: ${error.message}`);
    },
  });

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You don't have permission to access this page.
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

  if (!market || !outcomes) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (market.status === "resolved") {
    return (
      <div className="min-h-screen bg-background">
        <nav className="border-b bg-card">
          <div className="container flex h-16 items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer">
                <img src={APP_LOGO} alt="Predict.Africa" className="h-10 w-10" />
                <span className="text-xl font-bold text-foreground">PREDICT<span className="text-secondary">.AFRICA</span></span>
              </div>
            </Link>
          </div>
        </nav>

        <div className="container py-8 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>Market Already Resolved</CardTitle>
              <CardDescription>
                This market has already been resolved.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/admin">Back to Admin Dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleResolve = () => {
    if (!selectedOutcome) {
      toast.error("Please select a winning outcome");
      return;
    }

    resolveMutation.mutate({
      marketId: market.id,
      winningOutcomeId: parseInt(selectedOutcome),
      resolutionNotes: resolutionNotes || undefined,
    });
  };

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
            <Link href="/admin">
              <Button variant="ghost">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Admin
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="container py-8 max-w-3xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Shield className="h-10 w-10 text-accent" />
            Resolve Market
          </h1>
          <p className="text-muted-foreground">
            Select the winning outcome and add resolution notes
          </p>
        </div>

        {/* Market Info */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{market.category}</Badge>
              {market.region && <Badge variant="outline">{market.region}</Badge>}
            </div>
            <CardTitle>{market.title}</CardTitle>
            <CardDescription>{market.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>Resolution Date: {new Date(market.resolutionDate).toLocaleDateString()}</span>
              <span>•</span>
              <span>Volume: ${(market.totalVolume / 100).toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Resolution Form */}
        <Card>
          <CardHeader>
            <CardTitle>Select Winning Outcome</CardTitle>
            <CardDescription>
              Choose which outcome actually occurred
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Label>Outcomes</Label>
              <RadioGroup value={selectedOutcome} onValueChange={setSelectedOutcome}>
                {outcomes?.map((outcome: any) => (
                  <div key={outcome.id} className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/50 cursor-pointer">
                    <RadioGroupItem value={outcome.id.toString()} id={`outcome-${outcome.id}`} />
                    <Label htmlFor={`outcome-${outcome.id}`} className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{outcome.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {(outcome.probability / 100).toFixed(1)}% probability
                        </span>
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Resolution Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any notes about how this market was resolved..."
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                rows={4}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleResolve}
                disabled={!selectedOutcome || resolveMutation.isPending}
                className="flex-1"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                {resolveMutation.isPending ? "Resolving..." : "Resolve Market"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation("/admin")}
                disabled={resolveMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
