import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import KPICards from "@/components/kpi-cards";
import FleetMap from "@/components/fleet-map";
import RiskAnalysis from "@/components/risk-analysis";
import MaintenanceTasks from "@/components/maintenance-tasks";
import CrewStatus from "@/components/crew-status";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <KPICards />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2">
              <FleetMap />
            </div>
            <div>
              <RiskAnalysis />
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <MaintenanceTasks />
            <CrewStatus />
          </div>
        </main>
      </div>
    </div>
  );
}
