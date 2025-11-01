import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const bikeStatusEnum = pgEnum('bike_status', ['active', 'maintenance', 'repair', 'retired']);
export const componentTypeEnum = pgEnum('component_type', ['brake', 'tire', 'chain', 'battery', 'gear', 'lights']);
export const riskLevelEnum = pgEnum('risk_level', ['low', 'medium', 'high', 'critical']);
export const taskStatusEnum = pgEnum('task_status', ['pending', 'assigned', 'in_progress', 'completed', 'cancelled']);
export const crewStatusEnum = pgEnum('crew_status', ['available', 'on_task', 'off_duty']);

// Users table (existing)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Bikes table
export const bikes = pgTable("bikes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeNumber: text("bike_number").notNull().unique(),
  model: text("model").notNull(),
  status: bikeStatusEnum("status").notNull().default('active'),
  currentLatitude: decimal("current_latitude", { precision: 10, scale: 8 }),
  currentLongitude: decimal("current_longitude", { precision: 11, scale: 8 }),
  batteryLevel: integer("battery_level"),
  totalDistance: decimal("total_distance", { precision: 10, scale: 2 }).default('0'),
  lastMaintenanceDate: timestamp("last_maintenance_date"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Component predictions table
export const componentPredictions = pgTable("component_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeId: varchar("bike_id").notNull().references(() => bikes.id),
  componentType: componentTypeEnum("component_type").notNull(),
  riskScore: decimal("risk_score", { precision: 5, scale: 2 }).notNull(),
  riskLevel: riskLevelEnum("risk_level").notNull(),
  predictedFailureDate: timestamp("predicted_failure_date"),
  lastUpdated: timestamp("last_updated").notNull().default(sql`now()`),
  telemetryData: jsonb("telemetry_data"),
});

// Maintenance crew table
export const maintenanceCrew = pgTable("maintenance_crew", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull(),
  zone: text("zone").notNull(),
  status: crewStatusEnum("status").notNull().default('available'),
  currentLatitude: decimal("current_latitude", { precision: 10, scale: 8 }),
  currentLongitude: decimal("current_longitude", { precision: 11, scale: 8 }),
  tasksCompletedToday: integer("tasks_completed_today").default(0),
  phoneNumber: text("phone_number"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

// Maintenance tasks table
export const maintenanceTasks = pgTable("maintenance_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeId: varchar("bike_id").notNull().references(() => bikes.id),
  crewId: varchar("crew_id").references(() => maintenanceCrew.id),
  componentType: componentTypeEnum("component_type").notNull(),
  description: text("description").notNull(),
  priority: riskLevelEnum("priority").notNull(),
  status: taskStatusEnum("status").notNull().default('pending'),
  estimatedDuration: integer("estimated_duration"), // in minutes
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  assignedAt: timestamp("assigned_at"),
  completedAt: timestamp("completed_at"),
});

// Maintenance history table
export const maintenanceHistory = pgTable("maintenance_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeId: varchar("bike_id").notNull().references(() => bikes.id),
  crewId: varchar("crew_id").notNull().references(() => maintenanceCrew.id),
  componentType: componentTypeEnum("component_type").notNull(),
  description: text("description").notNull(),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  duration: integer("duration"), // in minutes
  completedAt: timestamp("completed_at").notNull().default(sql`now()`),
  notes: text("notes"),
});

// Relations
export const bikesRelations = relations(bikes, ({ many }) => ({
  predictions: many(componentPredictions),
  tasks: many(maintenanceTasks),
  history: many(maintenanceHistory),
}));

export const componentPredictionsRelations = relations(componentPredictions, ({ one }) => ({
  bike: one(bikes, {
    fields: [componentPredictions.bikeId],
    references: [bikes.id],
  }),
}));

export const maintenanceCrewRelations = relations(maintenanceCrew, ({ many }) => ({
  tasks: many(maintenanceTasks),
  history: many(maintenanceHistory),
}));

export const maintenanceTasksRelations = relations(maintenanceTasks, ({ one }) => ({
  bike: one(bikes, {
    fields: [maintenanceTasks.bikeId],
    references: [bikes.id],
  }),
  crew: one(maintenanceCrew, {
    fields: [maintenanceTasks.crewId],
    references: [maintenanceCrew.id],
  }),
}));

export const maintenanceHistoryRelations = relations(maintenanceHistory, ({ one }) => ({
  bike: one(bikes, {
    fields: [maintenanceHistory.bikeId],
    references: [bikes.id],
  }),
  crew: one(maintenanceCrew, {
    fields: [maintenanceHistory.crewId],
    references: [maintenanceCrew.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBikeSchema = createInsertSchema(bikes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertComponentPredictionSchema = createInsertSchema(componentPredictions).omit({
  id: true,
  lastUpdated: true,
});

export const insertMaintenanceCrewSchema = createInsertSchema(maintenanceCrew).omit({
  id: true,
  createdAt: true,
});

export const insertMaintenanceTaskSchema = createInsertSchema(maintenanceTasks).omit({
  id: true,
  createdAt: true,
  assignedAt: true,
  completedAt: true,
});

export const insertMaintenanceHistorySchema = createInsertSchema(maintenanceHistory).omit({
  id: true,
  completedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Bike = typeof bikes.$inferSelect;
export type InsertBike = z.infer<typeof insertBikeSchema>;

export type ComponentPrediction = typeof componentPredictions.$inferSelect;
export type InsertComponentPrediction = z.infer<typeof insertComponentPredictionSchema>;

export type MaintenanceCrew = typeof maintenanceCrew.$inferSelect;
export type InsertMaintenanceCrew = z.infer<typeof insertMaintenanceCrewSchema>;

export type MaintenanceTask = typeof maintenanceTasks.$inferSelect;
export type InsertMaintenanceTask = z.infer<typeof insertMaintenanceTaskSchema>;

export type MaintenanceHistory = typeof maintenanceHistory.$inferSelect;
export type InsertMaintenanceHistory = z.infer<typeof insertMaintenanceHistorySchema>;
