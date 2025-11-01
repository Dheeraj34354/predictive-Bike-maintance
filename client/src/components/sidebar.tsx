import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef } from "react";

interface FleetStats {
  totalBikes: number;
  activeBikes: number;
  maintenanceDue: number;
  criticalIssues: number;
  underRepair: number;
}

export default function Sidebar() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { data: fleetStats, isLoading } = useQuery<FleetStats>({
    queryKey: ["/api/fleet/stats"],
  });

  const handleExportData = async () => {
    try {
      const response = await fetch('/api/export/fleet');
      if (!response.ok) throw new Error('Export failed');
      
      const data = await response.json();
      
      // Convert to CSV format
      const csvData = convertToCSV(data);
      
      // Create download
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fleet-data-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: `Downloaded fleet data with ${data.totalRecords} records`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Unable to export fleet data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleImportData = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({
        title: "Invalid File",
        description: "Please upload a CSV file",
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);
    
    try {
      const formData = new FormData();
      formData.append('csvFile', file);
      
      const response = await fetch('/api/import/fleet', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) throw new Error('Import failed');
      
      const result = await response.json();
      
      // Refresh all data after import
      queryClient.invalidateQueries({ queryKey: ['/api/bikes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/crew'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tasks/priority'] });
      queryClient.invalidateQueries({ queryKey: ['/api/predictions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/fleet/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/kpi'] });
      
      toast({
        title: "Import Successful",
        description: result.message,
      });
      
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      toast({
        title: "Import Failed",
        description: "Unable to import fleet data. Please check your CSV format.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
    }
  };

  const convertToCSV = (data: any) => {
    let csv = '';
    
    // Add bikes data
    if (data.bikes && data.bikes.length > 0) {
      csv += 'BIKES DATA\n';
      csv += 'ID,Bike Number,Model,Status,Latitude,Longitude,Battery Level,Total Distance,Last Maintenance\n';
      data.bikes.forEach((bike: any) => {
        csv += `${bike.id},${bike.bikeNumber},${bike.model},${bike.status},${bike.currentLatitude || ''},${bike.currentLongitude || ''},${bike.batteryLevel || ''},${bike.totalDistance || ''},${bike.lastMaintenanceDate || ''}\n`;
      });
      csv += '\n';
    }
    
    // Add predictions data
    if (data.predictions && data.predictions.length > 0) {
      csv += 'COMPONENT PREDICTIONS\n';
      csv += 'Bike ID,Component Type,Risk Score,Risk Level,Predicted Failure Date\n';
      data.predictions.forEach((pred: any) => {
        csv += `${pred.bikeId},${pred.componentType},${pred.riskScore},${pred.riskLevel},${pred.predictedFailureDate || ''}\n`;
      });
      csv += '\n';
    }
    
    // Add tasks data
    if (data.tasks && data.tasks.length > 0) {
      csv += 'MAINTENANCE TASKS\n';
      csv += 'Task ID,Bike ID,Crew ID,Component,Description,Priority,Status,Duration,Created At\n';
      data.tasks.forEach((task: any) => {
        csv += `${task.id},${task.bikeId},${task.crewId || ''},${task.componentType},${task.description},${task.priority},${task.status},${task.estimatedDuration || ''},${task.createdAt}\n`;
      });
      csv += '\n';
    }
    
    return csv;
  };

  return (
    <aside className="w-64 bg-card border-r border-border">
      <div className="p-6">
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide" data-testid="fleet-status-title">
              Fleet Status
            </h3>
            <div className="mt-3 space-y-2">
              {isLoading ? (
                <div className="space-y-2" data-testid="fleet-stats-loading">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse"></div>
                        <div className="h-4 w-20 bg-gray-300 rounded animate-pulse"></div>
                      </div>
                      <div className="h-4 w-8 bg-gray-300 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              ) : fleetStats ? (
                <>
                  <div className="flex items-center justify-between" data-testid="stat-active-bikes">
                    <div className="flex items-center space-x-2">
                      <span className="status-dot bg-green-500"></span>
                      <span className="text-sm text-foreground">Active Bikes</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {fleetStats.activeBikes || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="stat-maintenance-due">
                    <div className="flex items-center space-x-2">
                      <span className="status-dot bg-yellow-500"></span>
                      <span className="text-sm text-foreground">Maintenance Due</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {fleetStats.maintenanceDue || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="stat-critical-issues">
                    <div className="flex items-center space-x-2">
                      <span className="status-dot bg-red-500"></span>
                      <span className="text-sm text-foreground">Critical Issues</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {fleetStats.criticalIssues || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between" data-testid="stat-under-repair">
                    <div className="flex items-center space-x-2">
                      <span className="status-dot bg-gray-400"></span>
                      <span className="text-sm text-foreground">Under Repair</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {fleetStats.underRepair || 0}
                    </span>
                  </div>
                </>
              ) : (
                <div className="text-center py-4 text-muted-foreground">
                  No data available
                </div>
              )}
            </div>
          </div>
          
          <Separator />
          
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide" data-testid="quick-actions-title">
              Quick Actions
            </h3>
            <div className="mt-3 space-y-2">
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                data-testid="button-schedule-maintenance"
              >
                <i className="fas fa-wrench mr-2 text-muted-foreground"></i>
                Schedule Maintenance
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                data-testid="button-generate-report"
              >
                <i className="fas fa-chart-bar mr-2 text-muted-foreground"></i>
                Generate Report
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                onClick={handleImportData}
                disabled={isImporting}
                data-testid="button-import-data"
              >
                <i className={`fas ${isImporting ? 'fa-spinner fa-spin' : 'fa-upload'} mr-2 text-muted-foreground`}></i>
                {isImporting ? 'Importing...' : 'Import Data'}
              </Button>
              <Button 
                variant="ghost" 
                className="w-full justify-start" 
                onClick={handleExportData}
                data-testid="button-export-data"
              >
                <i className="fas fa-download mr-2 text-muted-foreground"></i>
                Export Data
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                data-testid="input-csv-file"
              />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
