import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KPIData {
  fleetAvailability: number;
  predictedFailures: number;
  maintenanceCost: number;
  activeTasks: number;
}

export default function KPICards() {
  const { data: kpiData, isLoading } = useQuery<KPIData>({
    queryKey: ["/api/dashboard/kpi"],
  });

  const kpis = [
    {
      title: "Fleet Availability",
      value: kpiData ? `${kpiData.fleetAvailability}%` : "0%",
      icon: "fas fa-bicycle",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      trend: "+2.1%",
      trendDirection: "up",
      trendText: "from last week",
      testId: "kpi-fleet-availability"
    },
    {
      title: "Predicted Failures",
      value: kpiData ? kpiData.predictedFailures.toString() : "0",
      icon: "fas fa-exclamation-triangle",
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
      trend: "-5.2%",
      trendDirection: "down",
      trendText: "from last week",
      testId: "kpi-predicted-failures"
    },
    {
      title: "Maintenance Cost",
      value: kpiData ? `$${kpiData.maintenanceCost.toLocaleString()}` : "$0",
      icon: "fas fa-dollar-sign",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      trend: "+8.1%",
      trendDirection: "up",
      trendText: "from last month",
      testId: "kpi-maintenance-cost"
    },
    {
      title: "Active Tasks",
      value: kpiData ? kpiData.activeTasks.toString() : "0",
      icon: "fas fa-tasks",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      trend: "12 completed today",
      trendDirection: null,
      trendText: "",
      testId: "kpi-active-tasks"
    }
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="kpi-cards-loading">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-24"></div>
                  <div className="h-8 bg-gray-300 rounded w-16"></div>
                </div>
                <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
              </div>
              <div className="mt-4 h-4 bg-gray-300 rounded w-32"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="kpi-cards">
      {kpis.map((kpi, index) => (
        <Card key={index} data-testid={kpi.testId}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground" data-testid={`${kpi.testId}-title`}>
                  {kpi.title}
                </p>
                <p className="text-2xl font-bold text-foreground" data-testid={`${kpi.testId}-value`}>
                  {kpi.value}
                </p>
              </div>
              <div className={`p-3 ${kpi.iconBg} rounded-full`}>
                <i className={`${kpi.icon} ${kpi.iconColor}`} data-testid={`${kpi.testId}-icon`}></i>
              </div>
            </div>
            <div className="mt-4 flex items-center" data-testid={`${kpi.testId}-trend`}>
              {kpi.trendDirection === "up" && (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              )}
              {kpi.trendDirection === "down" && (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium mr-1 ${
                kpi.trendDirection === "up" ? "text-green-600" : 
                kpi.trendDirection === "down" ? "text-red-600" : "text-muted-foreground"
              }`}>
                {kpi.trend}
              </span>
              {kpi.trendText && (
                <span className="text-sm text-muted-foreground">{kpi.trendText}</span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
