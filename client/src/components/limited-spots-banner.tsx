import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface LimitedSpotsBannerProps {
  variant?: "default" | "destructive" | "secondary" | "outline";
  showIcon?: boolean;
  align?: "left" | "center";
  className?: string;
  "data-testid"?: string;
}

export default function LimitedSpotsBanner({ 
  variant = "destructive",
  showIcon = true,
  align = "center",
  className,
  "data-testid": dataTestId = "badge-limited-spots"
}: LimitedSpotsBannerProps) {
  return (
    <div className={cn(
      "mb-4",
      align === "center" ? "text-center" : "text-left",
      className
    )}>
      <Badge 
        variant={variant}
        className="text-xs font-semibold"
        data-testid={dataTestId}
      >
        {showIcon && <AlertTriangle className="h-3 w-3 mr-1" />}
        Limited Beta Access - Join Today!
      </Badge>
    </div>
  );
}