import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMemo } from "react";

interface CountryData {
  country: string;
  marketCount: number;
  totalVolume: number;
  tradeVolume: number;
  tradeCount: number;
}

interface AfricaMapProps {
  data: CountryData[];
}

// Simple SVG-based map visualization for African countries
export default function AfricaMap({ data }: AfricaMapProps) {
  const maxVolume = useMemo(() => {
    return Math.max(...data.map((d) => d.tradeVolume), 1);
  }, [data]);

  const getColorIntensity = (volume: number) => {
    const intensity = (volume / maxVolume) * 100;
    if (intensity === 0) return "bg-muted";
    if (intensity < 20) return "bg-accent/20";
    if (intensity < 40) return "bg-accent/40";
    if (intensity < 60) return "bg-accent/60";
    if (intensity < 80) return "bg-accent/80";
    return "bg-accent";
  };

  // Sort by volume descending
  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => b.tradeVolume - a.tradeVolume);
  }, [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Distribution by Country</CardTitle>
        <CardDescription>Trading volume and market activity across Africa</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Legend */}
          <div className="flex items-center gap-4 text-sm mb-6">
            <span className="text-muted-foreground">Trading Volume:</span>
            <div className="flex items-center gap-2">
              <div className="w-8 h-4 bg-muted rounded" />
              <span className="text-xs">Low</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-4 bg-accent/40 rounded" />
              <span className="text-xs">Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-4 bg-accent rounded" />
              <span className="text-xs">High</span>
            </div>
          </div>

          {/* Country bars with geographic visualization */}
          <div className="space-y-3">
            {sortedData.map((country) => {
              const colorClass = getColorIntensity(country.tradeVolume);
              const widthPercent = (country.tradeVolume / maxVolume) * 100;

              return (
                <div key={country.country} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="min-w-24 justify-center">
                        {country.country}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {country.marketCount} {country.marketCount === 1 ? "market" : "markets"}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">LC {(country.tradeVolume / 100).toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">{country.tradeCount} trades</div>
                    </div>
                  </div>
                  
                  <div className="w-full bg-muted rounded-full h-8 overflow-hidden">
                    <div
                      className={`${colorClass} h-8 rounded-full transition-all duration-500 flex items-center justify-end pr-3`}
                      style={{ width: `${Math.max(widthPercent, 5)}%` }}
                    >
                      {widthPercent > 15 && (
                        <span className="text-xs font-medium text-white">
                          {widthPercent.toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {data.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No country data available yet
            </div>
          )}

          {/* Summary Stats */}
          {data.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-foreground">{data.length}</div>
                  <div className="text-xs text-muted-foreground">Countries</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">
                    {data.reduce((sum, c) => sum + c.marketCount, 0)}
                  </div>
                  <div className="text-xs text-muted-foreground">Total Markets</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">
                    LC {(data.reduce((sum, c) => sum + c.tradeVolume, 0) / 100).toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground">Total Volume</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
