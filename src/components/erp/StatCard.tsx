import { LucideIcon, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  delta,
  trend = "up",
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  delta?: string;
  trend?: "up" | "down";
  icon: LucideIcon;
  tone?: "default" | "primary" | "success" | "warning" | "info";
}) {
  const toneMap = {
    default: "bg-muted text-foreground",
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/15 text-warning-foreground",
    info: "bg-info/10 text-info",
  };
  const TrendIcon = trend === "up" ? TrendingUp : TrendingDown;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
            <p className="text-2xl font-bold font-display">{value}</p>
            {delta && (
              <div
                className={cn(
                  "inline-flex items-center gap-1 text-xs font-medium mt-1",
                  trend === "up" ? "text-success" : "text-destructive",
                )}
              >
                <TrendIcon className="h-3 w-3" />
                {delta}
              </div>
            )}
          </div>
          <div className={cn("h-11 w-11 rounded-xl flex items-center justify-center", toneMap[tone])}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
