import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Filter } from "lucide-react";

export default function FleetMap() {
  const { data: bikes, isLoading } = useQuery({
    queryKey: ["/api/bikes"],
  });

  return (
    <Card data-testid="fleet-map-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle data-testid="fleet-map-title">Fleet Map</CardTitle>
          <div className="flex items-center space-x-2">
            <Button size="sm" className="text-xs" data-testid="button-real-time">
              <Play className="w-3 h-3 mr-1" />
              Real-time
            </Button>
            <Button variant="outline" size="sm" className="text-xs" data-testid="button-filter">
              <Filter className="w-3 h-3 mr-1" />
              Filter
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="map-container h-80 rounded-lg relative" data-testid="fleet-map-container">
          {isLoading ? (
            <div className="flex items-center justify-center h-full" data-testid="map-loading">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading fleet positions...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Simulated bike markers */}
              <div className="bike-marker bg-green-500" style={{top: "20%", left: "15%"}} title="Healthy Bike" data-testid="bike-marker-healthy-1"></div>
              <div className="bike-marker bg-green-500" style={{top: "35%", left: "25%"}} title="Healthy Bike" data-testid="bike-marker-healthy-2"></div>
              <div className="bike-marker bg-yellow-500" style={{top: "50%", left: "40%"}} title="Maintenance Due" data-testid="bike-marker-warning-1"></div>
              <div className="bike-marker bg-red-500 animate-pulse-custom" style={{top: "65%", left: "60%"}} title="Critical Issue" data-testid="bike-marker-critical-1"></div>
              <div className="bike-marker bg-green-500" style={{top: "25%", left: "70%"}} title="Healthy Bike" data-testid="bike-marker-healthy-3"></div>
              <div className="bike-marker bg-yellow-500" style={{top: "45%", left: "80%"}} title="Maintenance Due" data-testid="bike-marker-warning-2"></div>
              <div className="bike-marker bg-gray-400" style={{top: "70%", left: "30%"}} title="Under Repair" data-testid="bike-marker-repair-1"></div>
              
              {/* Map overlay info */}
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm" data-testid="map-legend">
                <div className="font-medium text-gray-800" data-testid="legend-title">Live Fleet Status</div>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center" data-testid="legend-healthy">
                    <span className="status-dot bg-green-500 mr-1"></span>
                    <span className="text-gray-600">Healthy</span>
                  </div>
                  <div className="flex items-center" data-testid="legend-warning">
                    <span className="status-dot bg-yellow-500 mr-1"></span>
                    <span className="text-gray-600">Warning</span>
                  </div>
                  <div className="flex items-center" data-testid="legend-critical">
                    <span className="status-dot bg-red-500 mr-1"></span>
                    <span className="text-gray-600">Critical</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
