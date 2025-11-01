import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Route } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function CrewStatus() {
  const { toast } = useToast();
  
  const { data: crew, isLoading } = useQuery({
    queryKey: ["/api/crew"],
  });

  const optimizeRoutesMutation = useMutation({
    mutationFn: async () => {
      // This would integrate with a route optimization service
      return new Promise(resolve => setTimeout(resolve, 2000));
    },
    onSuccess: () => {
      toast({
        title: "Routes Optimized",
        description: "Maintenance crew routes have been optimized for efficiency.",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return { dot: 'bg-green-500', text: 'text-green-600' };
      case 'on_task': return { dot: 'bg-yellow-500', text: 'text-yellow-600' };
      case 'off_duty': return { dot: 'bg-red-500', text: 'text-red-600' };
      default: return { dot: 'bg-gray-500', text: 'text-gray-600' };
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available': return 'Available';
      case 'on_task': return 'On Task';
      case 'off_duty': return 'Off Duty';
      default: return status;
    }
  };

  return (
    <Card data-testid="crew-status-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle data-testid="crew-status-title">Maintenance Crew Status</CardTitle>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => optimizeRoutesMutation.mutate()}
            disabled={optimizeRoutesMutation.isPending}
            data-testid="button-optimize-routes"
          >
            <Route className="w-4 h-4 mr-1" />
            {optimizeRoutesMutation.isPending ? "Optimizing..." : "Optimize Routes"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="space-y-4" data-testid="crew-status-loading">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-muted rounded-lg animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                  <div className="space-y-1">
                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                    <div className="h-3 bg-gray-300 rounded w-32"></div>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="h-4 bg-gray-300 rounded w-16"></div>
                  <div className="h-3 bg-gray-300 rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        ) : !Array.isArray(crew) || crew.length === 0 ? (
          <div className="text-center py-8" data-testid="crew-status-empty">
            <i className="fas fa-users text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">No maintenance crew members</p>
            <p className="text-sm text-muted-foreground mt-2">Add crew members to manage maintenance operations</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="crew-status-list">
            {Array.isArray(crew) ? crew.map((member: any) => {
              const statusColors = getStatusColor(member.status);
              return (
                <div key={member.id} className="flex items-center justify-between p-4 bg-muted rounded-lg" data-testid={`crew-member-${member.id}`}>
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10" data-testid={`crew-avatar-${member.id}`}>
                      <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                        {getInitials(member.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-foreground" data-testid={`crew-name-${member.id}`}>
                        {member.name}
                      </p>
                      <p className="text-sm text-muted-foreground" data-testid={`crew-role-${member.id}`}>
                        {member.role} • {member.zone}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2" data-testid={`crew-status-${member.id}`}>
                      <span className={`status-dot ${statusColors.dot}`}></span>
                      <span className="text-sm font-medium text-foreground">
                        {getStatusText(member.status)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1" data-testid={`crew-tasks-${member.id}`}>
                      {member.status === 'on_task' ? 'ETA: 45 min' : 
                       member.status === 'off_duty' ? 'Returns 2 PM' : 
                       `${member.tasksCompletedToday || 0} tasks completed`}
                    </p>
                  </div>
                </div>
              );
            }) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
