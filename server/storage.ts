import { 
  bikes, 
  componentPredictions, 
  maintenanceCrew, 
  maintenanceTasks, 
  maintenanceHistory,
  users,
  type User, 
  type InsertUser,
  type Bike,
  type InsertBike,
  type ComponentPrediction,
  type InsertComponentPrediction,
  type MaintenanceCrew,
  type InsertMaintenanceCrew,
  type MaintenanceTask,
  type InsertMaintenanceTask,
  type MaintenanceHistory,
  type InsertMaintenanceHistory
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, or } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Bike methods
  getAllBikes(): Promise<Bike[]>;
  getBike(id: string): Promise<Bike | undefined>;
  createBike(bike: InsertBike): Promise<Bike>;
  updateBikeLocation(id: string, latitude: number, longitude: number): Promise<void>;
  
  // Component prediction methods
  getComponentPredictions(): Promise<ComponentPrediction[]>;
  getBikePredictions(bikeId: string): Promise<ComponentPrediction[]>;
  createComponentPrediction(prediction: InsertComponentPrediction): Promise<ComponentPrediction>;
  updateComponentPrediction(id: string, updates: Partial<ComponentPrediction>): Promise<void>;
  
  // Maintenance crew methods
  getAllCrew(): Promise<MaintenanceCrew[]>;
  getCrew(id: string): Promise<MaintenanceCrew | undefined>;
  createCrew(crew: InsertMaintenanceCrew): Promise<MaintenanceCrew>;
  updateCrewStatus(id: string, status: 'available' | 'on_task' | 'off_duty'): Promise<void>;
  
  // Maintenance task methods
  getAllTasks(): Promise<MaintenanceTask[]>;
  getPriorityTasks(): Promise<MaintenanceTask[]>;
  getCrewTasks(crewId: string): Promise<MaintenanceTask[]>;
  createTask(task: InsertMaintenanceTask): Promise<MaintenanceTask>;
  assignTask(taskId: string, crewId: string): Promise<void>;
  updateTaskStatus(taskId: string, status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'): Promise<void>;
  
  // Maintenance history methods
  getMaintenanceHistory(): Promise<MaintenanceHistory[]>;
  createMaintenanceRecord(record: InsertMaintenanceHistory): Promise<MaintenanceHistory>;
  
  // Dashboard analytics
  getFleetStats(): Promise<{
    totalBikes: number;
    activeBikes: number;
    maintenanceDue: number;
    criticalIssues: number;
    underRepair: number;
  }>;
  
  getKPIData(): Promise<{
    fleetAvailability: number;
    predictedFailures: number;
    maintenanceCost: number;
    activeTasks: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Bike methods
  async getAllBikes(): Promise<Bike[]> {
    return await db.select().from(bikes).orderBy(desc(bikes.updatedAt));
  }

  async getBike(id: string): Promise<Bike | undefined> {
    const [bike] = await db.select().from(bikes).where(eq(bikes.id, id));
    return bike || undefined;
  }

  async createBike(insertBike: InsertBike): Promise<Bike> {
    const [bike] = await db
      .insert(bikes)
      .values(insertBike)
      .returning();
    return bike;
  }

  async updateBikeLocation(id: string, latitude: number, longitude: number): Promise<void> {
    await db
      .update(bikes)
      .set({ 
        currentLatitude: latitude.toString(),
        currentLongitude: longitude.toString(),
        updatedAt: sql`now()`
      })
      .where(eq(bikes.id, id));
  }

  // Component prediction methods
  async getComponentPredictions(): Promise<ComponentPrediction[]> {
    return await db.select().from(componentPredictions).orderBy(desc(componentPredictions.riskScore));
  }

  async getBikePredictions(bikeId: string): Promise<ComponentPrediction[]> {
    return await db.select().from(componentPredictions).where(eq(componentPredictions.bikeId, bikeId));
  }

  async createComponentPrediction(prediction: InsertComponentPrediction): Promise<ComponentPrediction> {
    const [newPrediction] = await db
      .insert(componentPredictions)
      .values(prediction)
      .returning();
    return newPrediction;
  }

  async updateComponentPrediction(id: string, updates: Partial<ComponentPrediction>): Promise<void> {
    await db
      .update(componentPredictions)
      .set({ ...updates, lastUpdated: sql`now()` })
      .where(eq(componentPredictions.id, id));
  }

  // Maintenance crew methods
  async getAllCrew(): Promise<MaintenanceCrew[]> {
    return await db.select().from(maintenanceCrew).orderBy(maintenanceCrew.name);
  }

  async getCrew(id: string): Promise<MaintenanceCrew | undefined> {
    const [crew] = await db.select().from(maintenanceCrew).where(eq(maintenanceCrew.id, id));
    return crew || undefined;
  }

  async createCrew(crew: InsertMaintenanceCrew): Promise<MaintenanceCrew> {
    const [newCrew] = await db
      .insert(maintenanceCrew)
      .values(crew)
      .returning();
    return newCrew;
  }

  async updateCrewStatus(id: string, status: 'available' | 'on_task' | 'off_duty'): Promise<void> {
    await db
      .update(maintenanceCrew)
      .set({ status })
      .where(eq(maintenanceCrew.id, id));
  }

  // Maintenance task methods
  async getAllTasks(): Promise<MaintenanceTask[]> {
    return await db.select().from(maintenanceTasks).orderBy(desc(maintenanceTasks.createdAt));
  }

  async getPriorityTasks(): Promise<MaintenanceTask[]> {
    return await db
      .select()
      .from(maintenanceTasks)
      .where(or(
        eq(maintenanceTasks.priority, 'critical'),
        eq(maintenanceTasks.priority, 'high')
      ))
      .orderBy(desc(maintenanceTasks.createdAt))
      .limit(20);
  }

  async getCrewTasks(crewId: string): Promise<MaintenanceTask[]> {
    return await db
      .select()
      .from(maintenanceTasks)
      .where(and(
        eq(maintenanceTasks.crewId, crewId),
        or(
          eq(maintenanceTasks.status, 'assigned'),
          eq(maintenanceTasks.status, 'in_progress')
        )
      ));
  }

  async createTask(task: InsertMaintenanceTask): Promise<MaintenanceTask> {
    const [newTask] = await db
      .insert(maintenanceTasks)
      .values(task)
      .returning();
    return newTask;
  }

  async assignTask(taskId: string, crewId: string): Promise<void> {
    await db
      .update(maintenanceTasks)
      .set({ 
        crewId, 
        status: 'assigned',
        assignedAt: sql`now()`
      })
      .where(eq(maintenanceTasks.id, taskId));
  }

  async updateTaskStatus(taskId: string, status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled'): Promise<void> {
    const updates: any = { status };
    if (status === 'completed') {
      updates.completedAt = sql`now()`;
    }
    
    await db
      .update(maintenanceTasks)
      .set(updates)
      .where(eq(maintenanceTasks.id, taskId));
  }

  // Maintenance history methods
  async getMaintenanceHistory(): Promise<MaintenanceHistory[]> {
    return await db.select().from(maintenanceHistory).orderBy(desc(maintenanceHistory.completedAt));
  }

  async createMaintenanceRecord(record: InsertMaintenanceHistory): Promise<MaintenanceHistory> {
    const [newRecord] = await db
      .insert(maintenanceHistory)
      .values(record)
      .returning();
    return newRecord;
  }

  // Dashboard analytics
  async getFleetStats(): Promise<{
    totalBikes: number;
    activeBikes: number;
    maintenanceDue: number;
    criticalIssues: number;
    underRepair: number;
  }> {
    const [stats] = await db
      .select({
        totalBikes: sql<number>`count(*)::int`,
        activeBikes: sql<number>`count(*) filter (where status = 'active')::int`,
        maintenanceDue: sql<number>`count(*) filter (where status = 'maintenance')::int`,
        underRepair: sql<number>`count(*) filter (where status = 'repair')::int`,
      })
      .from(bikes);

    const [criticalCount] = await db
      .select({
        criticalIssues: sql<number>`count(distinct bike_id)::int`
      })
      .from(componentPredictions)
      .where(eq(componentPredictions.riskLevel, 'critical'));

    return {
      ...stats,
      criticalIssues: criticalCount.criticalIssues || 0,
    };
  }

  async getKPIData(): Promise<{
    fleetAvailability: number;
    predictedFailures: number;
    maintenanceCost: number;
    activeTasks: number;
  }> {
    const fleetStats = await this.getFleetStats();
    
    const [predictionsCount] = await db
      .select({
        count: sql<number>`count(*)::int`
      })
      .from(componentPredictions)
      .where(or(
        eq(componentPredictions.riskLevel, 'high'),
        eq(componentPredictions.riskLevel, 'critical')
      ));

    const [tasksCount] = await db
      .select({
        count: sql<number>`count(*)::int`
      })
      .from(maintenanceTasks)
      .where(or(
        eq(maintenanceTasks.status, 'assigned'),
        eq(maintenanceTasks.status, 'in_progress')
      ));

    const [costData] = await db
      .select({
        totalCost: sql<number>`coalesce(sum(cost), 0)::numeric`
      })
      .from(maintenanceHistory)
      .where(sql`completed_at >= date_trunc('month', current_date)`);

    const fleetAvailability = fleetStats.totalBikes > 0 
      ? (fleetStats.activeBikes / fleetStats.totalBikes) * 100 
      : 0;

    return {
      fleetAvailability: parseFloat(fleetAvailability.toFixed(1)),
      predictedFailures: predictionsCount.count || 0,
      maintenanceCost: parseFloat(costData.totalCost?.toString() || '0'),
      activeTasks: tasksCount.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
