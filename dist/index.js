var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";
import multer from "multer";
import csvParser from "csv-parser";
import { Readable } from "stream";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  bikeStatusEnum: () => bikeStatusEnum,
  bikes: () => bikes,
  bikesRelations: () => bikesRelations,
  componentPredictions: () => componentPredictions,
  componentPredictionsRelations: () => componentPredictionsRelations,
  componentTypeEnum: () => componentTypeEnum,
  crewStatusEnum: () => crewStatusEnum,
  insertBikeSchema: () => insertBikeSchema,
  insertComponentPredictionSchema: () => insertComponentPredictionSchema,
  insertMaintenanceCrewSchema: () => insertMaintenanceCrewSchema,
  insertMaintenanceHistorySchema: () => insertMaintenanceHistorySchema,
  insertMaintenanceTaskSchema: () => insertMaintenanceTaskSchema,
  insertUserSchema: () => insertUserSchema,
  maintenanceCrew: () => maintenanceCrew,
  maintenanceCrewRelations: () => maintenanceCrewRelations,
  maintenanceHistory: () => maintenanceHistory,
  maintenanceHistoryRelations: () => maintenanceHistoryRelations,
  maintenanceTasks: () => maintenanceTasks,
  maintenanceTasksRelations: () => maintenanceTasksRelations,
  riskLevelEnum: () => riskLevelEnum,
  taskStatusEnum: () => taskStatusEnum,
  users: () => users
});
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, decimal, integer, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
var bikeStatusEnum = pgEnum("bike_status", ["active", "maintenance", "repair", "retired"]);
var componentTypeEnum = pgEnum("component_type", ["brake", "tire", "chain", "battery", "gear", "lights"]);
var riskLevelEnum = pgEnum("risk_level", ["low", "medium", "high", "critical"]);
var taskStatusEnum = pgEnum("task_status", ["pending", "assigned", "in_progress", "completed", "cancelled"]);
var crewStatusEnum = pgEnum("crew_status", ["available", "on_task", "off_duty"]);
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull()
});
var bikes = pgTable("bikes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeNumber: text("bike_number").notNull().unique(),
  model: text("model").notNull(),
  status: bikeStatusEnum("status").notNull().default("active"),
  currentLatitude: decimal("current_latitude", { precision: 10, scale: 8 }),
  currentLongitude: decimal("current_longitude", { precision: 11, scale: 8 }),
  batteryLevel: integer("battery_level"),
  totalDistance: decimal("total_distance", { precision: 10, scale: 2 }).default("0"),
  lastMaintenanceDate: timestamp("last_maintenance_date"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`)
});
var componentPredictions = pgTable("component_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeId: varchar("bike_id").notNull().references(() => bikes.id),
  componentType: componentTypeEnum("component_type").notNull(),
  riskScore: decimal("risk_score", { precision: 5, scale: 2 }).notNull(),
  riskLevel: riskLevelEnum("risk_level").notNull(),
  predictedFailureDate: timestamp("predicted_failure_date"),
  lastUpdated: timestamp("last_updated").notNull().default(sql`now()`),
  telemetryData: jsonb("telemetry_data")
});
var maintenanceCrew = pgTable("maintenance_crew", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull(),
  zone: text("zone").notNull(),
  status: crewStatusEnum("status").notNull().default("available"),
  currentLatitude: decimal("current_latitude", { precision: 10, scale: 8 }),
  currentLongitude: decimal("current_longitude", { precision: 11, scale: 8 }),
  tasksCompletedToday: integer("tasks_completed_today").default(0),
  phoneNumber: text("phone_number"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`)
});
var maintenanceTasks = pgTable("maintenance_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeId: varchar("bike_id").notNull().references(() => bikes.id),
  crewId: varchar("crew_id").references(() => maintenanceCrew.id),
  componentType: componentTypeEnum("component_type").notNull(),
  description: text("description").notNull(),
  priority: riskLevelEnum("priority").notNull(),
  status: taskStatusEnum("status").notNull().default("pending"),
  estimatedDuration: integer("estimated_duration"),
  // in minutes
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  assignedAt: timestamp("assigned_at"),
  completedAt: timestamp("completed_at")
});
var maintenanceHistory = pgTable("maintenance_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bikeId: varchar("bike_id").notNull().references(() => bikes.id),
  crewId: varchar("crew_id").notNull().references(() => maintenanceCrew.id),
  componentType: componentTypeEnum("component_type").notNull(),
  description: text("description").notNull(),
  cost: decimal("cost", { precision: 10, scale: 2 }),
  duration: integer("duration"),
  // in minutes
  completedAt: timestamp("completed_at").notNull().default(sql`now()`),
  notes: text("notes")
});
var bikesRelations = relations(bikes, ({ many }) => ({
  predictions: many(componentPredictions),
  tasks: many(maintenanceTasks),
  history: many(maintenanceHistory)
}));
var componentPredictionsRelations = relations(componentPredictions, ({ one }) => ({
  bike: one(bikes, {
    fields: [componentPredictions.bikeId],
    references: [bikes.id]
  })
}));
var maintenanceCrewRelations = relations(maintenanceCrew, ({ many }) => ({
  tasks: many(maintenanceTasks),
  history: many(maintenanceHistory)
}));
var maintenanceTasksRelations = relations(maintenanceTasks, ({ one }) => ({
  bike: one(bikes, {
    fields: [maintenanceTasks.bikeId],
    references: [bikes.id]
  }),
  crew: one(maintenanceCrew, {
    fields: [maintenanceTasks.crewId],
    references: [maintenanceCrew.id]
  })
}));
var maintenanceHistoryRelations = relations(maintenanceHistory, ({ one }) => ({
  bike: one(bikes, {
    fields: [maintenanceHistory.bikeId],
    references: [bikes.id]
  }),
  crew: one(maintenanceCrew, {
    fields: [maintenanceHistory.crewId],
    references: [maintenanceCrew.id]
  })
}));
var insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true
});
var insertBikeSchema = createInsertSchema(bikes).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertComponentPredictionSchema = createInsertSchema(componentPredictions).omit({
  id: true,
  lastUpdated: true
});
var insertMaintenanceCrewSchema = createInsertSchema(maintenanceCrew).omit({
  id: true,
  createdAt: true
});
var insertMaintenanceTaskSchema = createInsertSchema(maintenanceTasks).omit({
  id: true,
  createdAt: true,
  assignedAt: true,
  completedAt: true
});
var insertMaintenanceHistorySchema = createInsertSchema(maintenanceHistory).omit({
  id: true,
  completedAt: true
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, desc, sql as sql2, and, or } from "drizzle-orm";
var DatabaseStorage = class {
  // User methods
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || void 0;
  }
  async getUserByUsername(username) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || void 0;
  }
  async createUser(insertUser) {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  // Bike methods
  async getAllBikes() {
    return await db.select().from(bikes).orderBy(desc(bikes.updatedAt));
  }
  async getBike(id) {
    const [bike] = await db.select().from(bikes).where(eq(bikes.id, id));
    return bike || void 0;
  }
  async createBike(insertBike) {
    const [bike] = await db.insert(bikes).values(insertBike).returning();
    return bike;
  }
  async updateBikeLocation(id, latitude, longitude) {
    await db.update(bikes).set({
      currentLatitude: latitude.toString(),
      currentLongitude: longitude.toString(),
      updatedAt: sql2`now()`
    }).where(eq(bikes.id, id));
  }
  // Component prediction methods
  async getComponentPredictions() {
    return await db.select().from(componentPredictions).orderBy(desc(componentPredictions.riskScore));
  }
  async getBikePredictions(bikeId) {
    return await db.select().from(componentPredictions).where(eq(componentPredictions.bikeId, bikeId));
  }
  async createComponentPrediction(prediction) {
    const [newPrediction] = await db.insert(componentPredictions).values(prediction).returning();
    return newPrediction;
  }
  async updateComponentPrediction(id, updates) {
    await db.update(componentPredictions).set({ ...updates, lastUpdated: sql2`now()` }).where(eq(componentPredictions.id, id));
  }
  // Maintenance crew methods
  async getAllCrew() {
    return await db.select().from(maintenanceCrew).orderBy(maintenanceCrew.name);
  }
  async getCrew(id) {
    const [crew] = await db.select().from(maintenanceCrew).where(eq(maintenanceCrew.id, id));
    return crew || void 0;
  }
  async createCrew(crew) {
    const [newCrew] = await db.insert(maintenanceCrew).values(crew).returning();
    return newCrew;
  }
  async updateCrewStatus(id, status) {
    await db.update(maintenanceCrew).set({ status }).where(eq(maintenanceCrew.id, id));
  }
  // Maintenance task methods
  async getAllTasks() {
    return await db.select().from(maintenanceTasks).orderBy(desc(maintenanceTasks.createdAt));
  }
  async getPriorityTasks() {
    return await db.select().from(maintenanceTasks).where(or(
      eq(maintenanceTasks.priority, "critical"),
      eq(maintenanceTasks.priority, "high")
    )).orderBy(desc(maintenanceTasks.createdAt)).limit(20);
  }
  async getCrewTasks(crewId) {
    return await db.select().from(maintenanceTasks).where(and(
      eq(maintenanceTasks.crewId, crewId),
      or(
        eq(maintenanceTasks.status, "assigned"),
        eq(maintenanceTasks.status, "in_progress")
      )
    ));
  }
  async createTask(task) {
    const [newTask] = await db.insert(maintenanceTasks).values(task).returning();
    return newTask;
  }
  async assignTask(taskId, crewId) {
    await db.update(maintenanceTasks).set({
      crewId,
      status: "assigned",
      assignedAt: sql2`now()`
    }).where(eq(maintenanceTasks.id, taskId));
  }
  async updateTaskStatus(taskId, status) {
    const updates = { status };
    if (status === "completed") {
      updates.completedAt = sql2`now()`;
    }
    await db.update(maintenanceTasks).set(updates).where(eq(maintenanceTasks.id, taskId));
  }
  // Maintenance history methods
  async getMaintenanceHistory() {
    return await db.select().from(maintenanceHistory).orderBy(desc(maintenanceHistory.completedAt));
  }
  async createMaintenanceRecord(record) {
    const [newRecord] = await db.insert(maintenanceHistory).values(record).returning();
    return newRecord;
  }
  // Dashboard analytics
  async getFleetStats() {
    const [stats] = await db.select({
      totalBikes: sql2`count(*)::int`,
      activeBikes: sql2`count(*) filter (where status = 'active')::int`,
      maintenanceDue: sql2`count(*) filter (where status = 'maintenance')::int`,
      underRepair: sql2`count(*) filter (where status = 'repair')::int`
    }).from(bikes);
    const [criticalCount] = await db.select({
      criticalIssues: sql2`count(distinct bike_id)::int`
    }).from(componentPredictions).where(eq(componentPredictions.riskLevel, "critical"));
    return {
      ...stats,
      criticalIssues: criticalCount.criticalIssues || 0
    };
  }
  async getKPIData() {
    const fleetStats = await this.getFleetStats();
    const [predictionsCount] = await db.select({
      count: sql2`count(*)::int`
    }).from(componentPredictions).where(or(
      eq(componentPredictions.riskLevel, "high"),
      eq(componentPredictions.riskLevel, "critical")
    ));
    const [tasksCount] = await db.select({
      count: sql2`count(*)::int`
    }).from(maintenanceTasks).where(or(
      eq(maintenanceTasks.status, "assigned"),
      eq(maintenanceTasks.status, "in_progress")
    ));
    const [costData] = await db.select({
      totalCost: sql2`coalesce(sum(cost), 0)::numeric`
    }).from(maintenanceHistory).where(sql2`completed_at >= date_trunc('month', current_date)`);
    const fleetAvailability = fleetStats.totalBikes > 0 ? fleetStats.activeBikes / fleetStats.totalBikes * 100 : 0;
    return {
      fleetAvailability: parseFloat(fleetAvailability.toFixed(1)),
      predictedFailures: predictionsCount.count || 0,
      maintenanceCost: parseFloat(costData.totalCost?.toString() || "0"),
      activeTasks: tasksCount.count || 0
    };
  }
};
var storage = new DatabaseStorage();

// server/routes.ts
import { z } from "zod";
async function registerRoutes(app2) {
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }
    // 10MB limit
  });
  app2.get("/api/fleet/stats", async (req, res) => {
    try {
      const stats = await storage.getFleetStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching fleet stats:", error);
      res.status(500).json({ error: "Failed to fetch fleet statistics" });
    }
  });
  app2.get("/api/dashboard/kpi", async (req, res) => {
    try {
      const kpiData = await storage.getKPIData();
      res.json(kpiData);
    } catch (error) {
      console.error("Error fetching KPI data:", error);
      res.status(500).json({ error: "Failed to fetch KPI data" });
    }
  });
  app2.get("/api/bikes", async (req, res) => {
    try {
      const allBikes = await storage.getAllBikes();
      res.json(allBikes);
    } catch (error) {
      console.error("Error fetching bikes:", error);
      res.status(500).json({ error: "Failed to fetch bikes" });
    }
  });
  app2.get("/api/bikes/:id", async (req, res) => {
    try {
      const bike = await storage.getBike(req.params.id);
      if (!bike) {
        return res.status(404).json({ error: "Bike not found" });
      }
      res.json(bike);
    } catch (error) {
      console.error("Error fetching bike:", error);
      res.status(500).json({ error: "Failed to fetch bike" });
    }
  });
  app2.post("/api/bikes", async (req, res) => {
    try {
      const bikeData = insertBikeSchema.parse(req.body);
      const bike = await storage.createBike(bikeData);
      res.status(201).json(bike);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid bike data", details: error.errors });
      }
      console.error("Error creating bike:", error);
      res.status(500).json({ error: "Failed to create bike" });
    }
  });
  app2.get("/api/predictions", async (req, res) => {
    try {
      const predictions = await storage.getComponentPredictions();
      res.json(predictions);
    } catch (error) {
      console.error("Error fetching predictions:", error);
      res.status(500).json({ error: "Failed to fetch component predictions" });
    }
  });
  app2.get("/api/bikes/:id/predictions", async (req, res) => {
    try {
      const predictions = await storage.getBikePredictions(req.params.id);
      res.json(predictions);
    } catch (error) {
      console.error("Error fetching bike predictions:", error);
      res.status(500).json({ error: "Failed to fetch bike predictions" });
    }
  });
  app2.get("/api/crew", async (req, res) => {
    try {
      const crew = await storage.getAllCrew();
      res.json(crew);
    } catch (error) {
      console.error("Error fetching crew:", error);
      res.status(500).json({ error: "Failed to fetch maintenance crew" });
    }
  });
  app2.post("/api/crew", async (req, res) => {
    try {
      const crewData = insertMaintenanceCrewSchema.parse(req.body);
      const crew = await storage.createCrew(crewData);
      res.status(201).json(crew);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid crew data", details: error.errors });
      }
      console.error("Error creating crew member:", error);
      res.status(500).json({ error: "Failed to create crew member" });
    }
  });
  app2.patch("/api/crew/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!["available", "on_task", "off_duty"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      await storage.updateCrewStatus(req.params.id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating crew status:", error);
      res.status(500).json({ error: "Failed to update crew status" });
    }
  });
  app2.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getAllTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch maintenance tasks" });
    }
  });
  app2.get("/api/tasks/priority", async (req, res) => {
    try {
      const priorityTasks = await storage.getPriorityTasks();
      res.json(priorityTasks);
    } catch (error) {
      console.error("Error fetching priority tasks:", error);
      res.status(500).json({ error: "Failed to fetch priority tasks" });
    }
  });
  app2.post("/api/tasks", async (req, res) => {
    try {
      const taskData = insertMaintenanceTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);
      res.status(201).json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid task data", details: error.errors });
      }
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create maintenance task" });
    }
  });
  app2.patch("/api/tasks/:id/assign", async (req, res) => {
    try {
      const { crewId } = req.body;
      if (!crewId) {
        return res.status(400).json({ error: "Crew ID is required" });
      }
      await storage.assignTask(req.params.id, crewId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error assigning task:", error);
      res.status(500).json({ error: "Failed to assign task" });
    }
  });
  app2.patch("/api/tasks/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!["pending", "assigned", "in_progress", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      await storage.updateTaskStatus(req.params.id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating task status:", error);
      res.status(500).json({ error: "Failed to update task status" });
    }
  });
  app2.get("/api/history", async (req, res) => {
    try {
      const history = await storage.getMaintenanceHistory();
      res.json(history);
    } catch (error) {
      console.error("Error fetching maintenance history:", error);
      res.status(500).json({ error: "Failed to fetch maintenance history" });
    }
  });
  app2.get("/api/export/fleet", async (req, res) => {
    try {
      const bikes2 = await storage.getAllBikes();
      const predictions = await storage.getComponentPredictions();
      const tasks = await storage.getAllTasks();
      const crew = await storage.getAllCrew();
      const history = await storage.getMaintenanceHistory();
      const exportData = {
        bikes: bikes2,
        predictions,
        tasks,
        crew,
        history,
        exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
        totalRecords: bikes2.length + predictions.length + tasks.length + crew.length + history.length
      };
      res.json(exportData);
    } catch (error) {
      console.error("Error exporting fleet data:", error);
      res.status(500).json({ error: "Failed to export fleet data" });
    }
  });
  app2.post("/api/import/fleet", upload.single("csvFile"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No CSV file provided" });
      }
      const results = [];
      const stream = Readable.from(req.file.buffer.toString());
      await new Promise((resolve, reject) => {
        stream.pipe(csvParser()).on("data", (data) => results.push(data)).on("end", resolve).on("error", reject);
      });
      let imported = 0;
      let errors = [];
      for (const row of results) {
        try {
          if (row["Bike Number"] || row["bikeNumber"]) {
            const bikeData = {
              bikeNumber: row["Bike Number"] || row["bikeNumber"],
              model: row["Model"] || row["model"] || "Standard",
              status: row["Status"] || row["status"] || "available",
              currentLatitude: parseFloat(row["Latitude"] || row["currentLatitude"]) || null,
              currentLongitude: parseFloat(row["Longitude"] || row["currentLongitude"]) || null,
              batteryLevel: parseInt(row["Battery Level"] || row["batteryLevel"]) || null,
              totalDistance: parseFloat(row["Total Distance"] || row["totalDistance"]) || 0,
              lastMaintenanceDate: row["Last Maintenance"] || row["lastMaintenanceDate"] || null
            };
            const validatedBike = insertBikeSchema.parse(bikeData);
            await storage.createBike(validatedBike);
            imported++;
          } else if (row["Component Type"] || row["componentType"]) {
            const predictionData = {
              bikeId: row["Bike ID"] || row["bikeId"],
              componentType: row["Component Type"] || row["componentType"],
              riskScore: parseFloat(row["Risk Score"] || row["riskScore"]) || 0,
              riskLevel: row["Risk Level"] || row["riskLevel"] || "low",
              predictedFailureDate: row["Predicted Failure Date"] || row["predictedFailureDate"] || null
            };
            const validatedPrediction = insertComponentPredictionSchema.parse(predictionData);
            await storage.createComponentPrediction(validatedPrediction);
            imported++;
          } else if (row["Name"] || row["name"]) {
            const crewData = {
              name: row["Name"] || row["name"],
              status: row["Status"] || row["status"] || "available",
              specialization: row["Specialization"] || row["specialization"] || "general",
              currentLatitude: parseFloat(row["Latitude"] || row["currentLatitude"]) || null,
              currentLongitude: parseFloat(row["Longitude"] || row["currentLongitude"]) || null
            };
            const validatedCrew = insertMaintenanceCrewSchema.parse(crewData);
            await storage.createCrew(validatedCrew);
            imported++;
          } else if (row["Description"] || row["description"]) {
            const taskData = {
              bikeId: row["Bike ID"] || row["bikeId"],
              crewId: row["Crew ID"] || row["crewId"] || null,
              componentType: row["Component"] || row["componentType"],
              description: row["Description"] || row["description"],
              priority: row["Priority"] || row["priority"] || "medium",
              status: row["Status"] || row["status"] || "pending",
              estimatedDuration: parseInt(row["Duration"] || row["estimatedDuration"]) || null
            };
            const validatedTask = insertMaintenanceTaskSchema.parse(taskData);
            await storage.createTask(validatedTask);
            imported++;
          }
        } catch (error) {
          errors.push(`Row error: ${error instanceof Error ? error.message : "Invalid data format"}`);
        }
      }
      res.json({
        success: true,
        imported,
        errors,
        message: `Successfully imported ${imported} records with ${errors.length} errors`
      });
    } catch (error) {
      console.error("Error importing fleet data:", error);
      res.status(500).json({ error: "Failed to import fleet data" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
