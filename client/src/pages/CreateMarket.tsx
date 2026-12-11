import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { APP_LOGO, getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Plus, X } from "lucide-react";
import { toast } from "sonner";

export default function CreateMarket() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("");
  const [region, setRegion] = useState("");
  const [resolutionDate, setResolutionDate] = useState("");
  const [outcomes, setOutcomes] = useState<string[]>(["", ""]);
  
  const createMutation = trpc.markets.create.useMutation({
    onSuccess: (data) => {
      toast.success("Market created successfully!");
      setLocation(`/market/${data.marketId}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create market");
    },
  });
  
  const addOutcome = () => {
    setOutcomes([...outcomes, ""]);
  };
  
  const removeOutcome = (index: number) => {
    if (outcomes.length > 2) {
      setOutcomes(outcomes.filter((_, i) => i !== index));
    }
  };
  
  const updateOutcome = (index: number, value: string) => {
    const newOutcomes = [...outcomes];
    newOutcomes[index] = value;
    setOutcomes(newOutcomes);
  };
  
  const handleSubmit = () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!description.trim()) {
      toast.error("Description is required");
      return;
    }
    if (!category) {
      toast.error("Category is required");
      return;
    }
    if (!resolutionDate) {
      toast.error("Resolution date is required");
      return;
    }
    
    const validOutcomes = outcomes.filter(o => o.trim());
    if (validOutcomes.length < 2) {
      toast.error("At least 2 outcomes are required");
      return;
    }
    
    createMutation.mutate({
      title,
      description,
      category: category as any,
      region: region || undefined,
      resolutionDate: new Date(resolutionDate),
      outcomes: validOutcomes,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              You need to be signed in to create a market.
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
          </div>
        </div>
      </nav>

      <div className="container py-8 max-w-3xl">
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/markets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Markets
          </Link>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Create Prediction Market</CardTitle>
            <CardDescription>
              Set up a new market for others to predict on
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Info */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Market Title <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="e.g., Will Nigeria win AFCON 2025?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Description <span className="text-destructive">*</span>
              </label>
              <Textarea
                placeholder="Provide details about the market, resolution criteria, and any relevant information..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Category <span className="text-destructive">*</span>
                </label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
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

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Region (Optional)
                </label>
                <Input
                  placeholder="e.g., Nigeria, Kenya, South Africa"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Resolution Date <span className="text-destructive">*</span>
              </label>
              <Input
                type="date"
                value={resolutionDate}
                onChange={(e) => setResolutionDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            {/* Outcomes */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Outcomes <span className="text-destructive">*</span>
              </label>
              <p className="text-sm text-muted-foreground mb-3">
                Add at least 2 possible outcomes for this market
              </p>
              <div className="space-y-3">
                {outcomes.map((outcome, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder={`Outcome ${index + 1}`}
                      value={outcome}
                      onChange={(e) => updateOutcome(index, e.target.value)}
                    />
                    {outcomes.length > 2 && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeOutcome(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                onClick={addOutcome}
                className="mt-3"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Outcome
              </Button>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t">
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending}
                className="w-full"
                size="lg"
              >
                {createMutation.isPending ? "Creating Market..." : "Create Market"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
