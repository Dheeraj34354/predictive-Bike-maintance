import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, UserPlus, Eye } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const assignTaskSchema = z.object({
  crewId: z.string().min(1, "Please select a technician"),
  priority: z.enum(["low", "medium", "high", "critical"]),
  notes: z.string().optional(),
});

export default function MaintenanceTasks() {
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const { toast } = useToast();

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ["/api/tasks/priority"],
  });

  const { data: crew } = useQuery({
    queryKey: ["/api/crew"],
  });

  const form = useForm({
    resolver: zodResolver(assignTaskSchema),
    defaultValues: {
      crewId: "",
      priority: "medium" as const,
      notes: "",
    },
  });

  const assignTaskMutation = useMutation({
    mutationFn: async (data: { taskId: string; crewId: string }) => {
      return await apiRequest("PATCH", `/api/tasks/${data.taskId}/assign`, { crewId: data.crewId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crew"] });
      setIsAssignModalOpen(false);
      form.reset();
      toast({
        title: "Task Assigned",
        description: "Maintenance task has been successfully assigned.",
      });
    },
    onError: (error) => {
      toast({
        title: "Assignment Failed", 
        description: "Failed to assign task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onAssignTask = (values: z.infer<typeof assignTaskSchema>) => {
    if (selectedTask) {
      assignTaskMutation.mutate({
        taskId: selectedTask.id,
        crewId: values.crewId,
      });
    }
  };

  const handleAssignClick = (task: any) => {
    setSelectedTask(task);
    setIsAssignModalOpen(true);
  };

  const getComponentIcon = (type: string) => {
    switch (type) {
      case 'brake': return 'fas fa-cog';
      case 'tire': return 'fas fa-circle';
      case 'chain': return 'fas fa-link';
      case 'battery': return 'fas fa-battery-three-quarters';
      default: return 'fas fa-wrench';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      default: return 'outline';
    }
  };

  const getPriorityIconColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      default: return 'text-green-500';
    }
  };

  return (
    <Card data-testid="maintenance-tasks-card">
      <CardHeader className="border-b border-border">
        <div className="flex items-center justify-between">
          <CardTitle data-testid="maintenance-tasks-title">Priority Maintenance Tasks</CardTitle>
          <Button className="text-sm" data-testid="button-add-task">
            <Plus className="w-4 h-4 mr-1" />
            Add Task
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {tasksLoading ? (
          <div className="space-y-4" data-testid="tasks-loading">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gray-300 rounded"></div>
                  <div className="space-y-1">
                    <div className="h-4 bg-gray-300 rounded w-20"></div>
                    <div className="h-3 bg-gray-300 rounded w-32"></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="w-8 h-8 bg-gray-300 rounded"></div>
                  <div className="w-8 h-8 bg-gray-300 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : !Array.isArray(tasks) || tasks.length === 0 ? (
          <div className="text-center py-8" data-testid="tasks-empty">
            <i className="fas fa-clipboard-check text-4xl text-muted-foreground mb-4"></i>
            <p className="text-muted-foreground">No priority maintenance tasks</p>
            <p className="text-sm text-muted-foreground mt-2">All bikes are in good condition</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="tasks-table">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 font-medium text-muted-foreground">Bike ID</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Component</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Priority</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">ETA</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {Array.isArray(tasks) ? tasks.map((task: any) => (
                  <tr key={task.id} data-testid={`task-row-${task.id}`}>
                    <td className="py-3 font-mono text-primary" data-testid={`task-bike-id-${task.id}`}>
                      #{task.bikeId?.substring(0, 8)}
                    </td>
                    <td className="py-3" data-testid={`task-component-${task.id}`}>
                      <div className="flex items-center space-x-2">
                        <i className={`${getComponentIcon(task.componentType)} ${getPriorityIconColor(task.priority)}`}></i>
                        <span className="capitalize">{task.componentType}</span>
                      </div>
                    </td>
                    <td className="py-3" data-testid={`task-priority-${task.id}`}>
                      <Badge variant={getPriorityColor(task.priority)} className="capitalize">
                        {task.priority}
                      </Badge>
                    </td>
                    <td className="py-3 text-muted-foreground" data-testid={`task-eta-${task.id}`}>
                      {task.estimatedDuration ? `${task.estimatedDuration} min` : "TBD"}
                    </td>
                    <td className="py-3" data-testid={`task-actions-${task.id}`}>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAssignClick(task)}
                          data-testid={`button-assign-${task.id}`}
                        >
                          <UserPlus className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-testid={`button-view-${task.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )) : null}
              </tbody>
            </table>
          </div>
        )}

        {/* Task Assignment Modal */}
        <Dialog open={isAssignModalOpen} onOpenChange={setIsAssignModalOpen}>
          <DialogContent data-testid="assign-task-modal">
            <DialogHeader>
              <DialogTitle data-testid="assign-task-title">Assign Maintenance Task</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onAssignTask)} className="space-y-4" data-testid="assign-task-form">
                <FormField
                  control={form.control}
                  name="crewId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-technician">Assign to Technician</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-technician">
                            <SelectValue placeholder="Select a technician" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Array.isArray(crew) ? crew.map((member: any) => (
                            <SelectItem key={member.id} value={member.id} data-testid={`option-crew-${member.id}`}>
                              {member.name} - {member.role}
                            </SelectItem>
                          )) : null}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-priority">Priority Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-priority">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="critical" data-testid="option-priority-critical">Critical</SelectItem>
                          <SelectItem value="high" data-testid="option-priority-high">High</SelectItem>
                          <SelectItem value="medium" data-testid="option-priority-medium">Medium</SelectItem>
                          <SelectItem value="low" data-testid="option-priority-low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel data-testid="label-notes">Notes</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Additional instructions..." 
                          rows={3}
                          {...field}
                          data-testid="textarea-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex space-x-3 pt-4">
                  <Button 
                    type="submit" 
                    disabled={assignTaskMutation.isPending}
                    data-testid="button-submit-assign"
                  >
                    {assignTaskMutation.isPending ? "Assigning..." : "Assign Task"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsAssignModalOpen(false)}
                    data-testid="button-cancel-assign"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
