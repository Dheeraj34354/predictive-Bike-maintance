import { Bell, ChevronDown, Settings } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Header() {
  return (
    <header className="bg-card border-b border-border">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <i className="fas fa-bicycle text-primary text-2xl" data-testid="logo-icon"></i>
              <h1 className="text-xl font-bold text-foreground" data-testid="app-title">BikeFleet Pro</h1>
            </div>
            <nav className="hidden md:flex space-x-6">
              <a href="#" className="text-primary font-medium" data-testid="nav-dashboard">Dashboard</a>
              <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-fleet">Fleet Map</a>
              <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-maintenance">Maintenance</a>
              <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-analytics">Analytics</a>
              <a href="#" className="text-muted-foreground hover:text-foreground" data-testid="nav-settings">Settings</a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="destructive" className="flex items-center space-x-2" data-testid="alert-badge">
              <i className="fas fa-exclamation-triangle text-sm"></i>
              <span className="text-sm font-medium">12 Critical Alerts</span>
            </Badge>
            <div className="flex items-center space-x-2">
              <Avatar className="w-8 h-8" data-testid="user-avatar">
                <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=40&h=40" alt="User avatar" />
                <AvatarFallback>DM</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-foreground" data-testid="user-name">Dhiraj Maintenance</span>
              <ChevronDown className="w-4 h-4 text-muted-foreground" data-testid="user-menu-toggle" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
