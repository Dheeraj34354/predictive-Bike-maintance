import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function RiskAnalysis() {
  const { data: predictions, isLoading } = useQuery({
    queryKey: ["/api/predictions"],
  });

  // Group predictions by component type and calculate risk statistics
  const componentRisks = Array.isArray(predictions) ? predictions.reduce((acc: any, prediction: any) => {
    const component = prediction.componentType;
    if (!acc[component]) {
      acc[component] = {
        componentType: component,
        bikes: [],
        totalRisk: 0,
        count: 0
      };
    }
    acc[component].bikes.push(prediction);
    acc[component].totalRisk += parseFloat(prediction.riskScore);
    acc[component].count += 1;
    return acc;
  }, {}) : {};

  const riskData = componentRisks ? Object.values(componentRisks).map((risk: any) => ({
    ...risk,
    averageRisk: risk.totalRisk / risk.count,
    riskLevel: risk.totalRisk / risk.count > 70 ? 'critical' : 
               risk.totalRisk / risk.count > 50 ? 'high' :
               risk.totalRisk / risk.count > 30 ? 'medium' : 'low'
  })).sort((a: any, b: any) => b.averageRisk - a.averageRisk) : [];

  const getComponentIcon = (type: string) => {
    switch (type) {
      case 'brake': return 'fas fa-cog';
      case 'tire': return 'fas fa-circle';
      case 'chain': return 'fas fa-link';
      case 'battery': return 'fas fa-battery-three-quarters';
      case 'gear': return 'fas fa-cogs';
      case 'lights': return 'fas fa-lightbulb';
      default: return 'fas fa-wrench';
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: 'text-red-500' };
      case 'high': return { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-800', icon: 'text-orange-500' };
      case 'medium': return { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', icon: 'text-yellow-500' };
      default: return { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: 'text-green-500' };
    }
  };

  return (
    <Card data-testid="risk-analysis-card">
      <CardHeader className="border-b border-border">
        <CardTitle data-testid="risk-analysis-title">Component Risk Analysis</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4" data-testid="risk-analysis-loading">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg border animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gray-300 rounded"></div>
                  <div className="space-y-1">
                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                    <div className="h-3 bg-gray-300 rounded w-32"></div>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="h-6 bg-gray-300 rounded w-12"></div>
                  <div className="h-3 bg-gray-300 rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : riskData.length === 0 ? (
          <div className="text-center py-8" data-testid="risk-analysis-empty">
            <i className="fas fa-shield-alt text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">No component risk data available</p>
            <p className="text-sm text-muted-foreground mt-2">Component predictions will appear here once telemetry data is processed</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="risk-analysis-list">
            {riskData.map((risk: any, index: number) => {
              const colors = getRiskColor(risk.riskLevel);
              return (
                <div key={index} className={`flex items-center justify-between p-3 ${colors.bg} rounded-lg border ${colors.border}`} data-testid={`risk-component-${risk.componentType}`}>
                  <div className="flex items-center space-x-3">
                    <i className={`${getComponentIcon(risk.componentType)} ${colors.icon}`} data-testid={`risk-icon-${risk.componentType}`}></i>
                    <div>
                      <p className={`font-medium ${colors.text} capitalize`} data-testid={`risk-name-${risk.componentType}`}>
                        {risk.componentType === 'brake' ? 'Brake System' : 
                         risk.componentType === 'tire' ? 'Tire Replacement' :
                         risk.componentType === 'chain' ? 'Chain System' :
                         risk.componentType === 'battery' ? 'Battery' :
                         risk.componentType}
                      </p>
                      <p className={`text-sm ${colors.text.replace('800', '600')}`} data-testid={`risk-description-${risk.componentType}`}>
                        {risk.riskLevel === 'critical' ? 'Critical Risk' :
                         risk.riskLevel === 'high' ? 'High Risk' :
                         risk.riskLevel === 'medium' ? 'Medium Risk' : 'Low Risk'} - {risk.count} bikes
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${colors.text}`} data-testid={`risk-score-${risk.componentType}`}>
                      {Math.round(risk.averageRisk)}%
                    </p>
                    <p className={`text-xs ${colors.text.replace('800', '600')}`}>risk score</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
