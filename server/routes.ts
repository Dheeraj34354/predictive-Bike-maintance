import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import csvParser from "csv-parser";
import { Readable } from "stream";
import { storage } from "./storage";
import { insertBikeSchema, insertMaintenanceCrewSchema, insertMaintenanceTaskSchema, insertComponentPredictionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Configure multer for file uploads
  const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
  });

  // Fleet dashboard API routes
  
  // Get fleet statistics
  app.get("/api/fleet/stats", async (req, res) => {
    try {
      const stats = await storage.getFleetStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching fleet stats:", error);
      res.status(500).json({ error: "Failed to fetch fleet statistics" });
    }
  });

  // Get KPI data
  app.get("/api/dashboard/kpi", async (req, res) => {
    try {
      const kpiData = await storage.getKPIData();
      res.json(kpiData);
    } catch (error) {
      console.error("Error fetching KPI data:", error);
      res.status(500).json({ error: "Failed to fetch KPI data" });
    }
  });

  // Bike routes
  app.get("/api/bikes", async (req, res) => {
    try {
      const allBikes = await storage.getAllBikes();
      res.json(allBikes);
    } catch (error) {
      console.error("Error fetching bikes:", error);
      res.status(500).json({ error: "Failed to fetch bikes" });
    }
  });

  app.get("/api/bikes/:id", async (req, res) => {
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

  app.post("/api/bikes", async (req, res) => {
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

  // Component predictions routes
  app.get("/api/predictions", async (req, res) => {
    try {
      const predictions = await storage.getComponentPredictions();
      res.json(predictions);
    } catch (error) {
      console.error("Error fetching predictions:", error);
      res.status(500).json({ error: "Failed to fetch component predictions" });
    }
  });

  app.get("/api/bikes/:id/predictions", async (req, res) => {
    try {
      const predictions = await storage.getBikePredictions(req.params.id);
      res.json(predictions);
    } catch (error) {
      console.error("Error fetching bike predictions:", error);
      res.status(500).json({ error: "Failed to fetch bike predictions" });
    }
  });

  // Maintenance crew routes
  app.get("/api/crew", async (req, res) => {
    try {
      const crew = await storage.getAllCrew();
      res.json(crew);
    } catch (error) {
      console.error("Error fetching crew:", error);
      res.status(500).json({ error: "Failed to fetch maintenance crew" });
    }
  });

  app.post("/api/crew", async (req, res) => {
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

  app.patch("/api/crew/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!['available', 'on_task', 'off_duty'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      await storage.updateCrewStatus(req.params.id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating crew status:", error);
      res.status(500).json({ error: "Failed to update crew status" });
    }
  });

  // Maintenance tasks routes
  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getAllTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch maintenance tasks" });
    }
  });

  app.get("/api/tasks/priority", async (req, res) => {
    try {
      const priorityTasks = await storage.getPriorityTasks();
      res.json(priorityTasks);
    } catch (error) {
      console.error("Error fetching priority tasks:", error);
      res.status(500).json({ error: "Failed to fetch priority tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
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

  app.patch("/api/tasks/:id/assign", async (req, res) => {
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

  app.patch("/api/tasks/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!['pending', 'assigned', 'in_progress', 'completed', 'cancelled'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      await storage.updateTaskStatus(req.params.id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating task status:", error);
      res.status(500).json({ error: "Failed to update task status" });
    }
  });

  // Maintenance history routes
  app.get("/api/history", async (req, res) => {
    try {
      const history = await storage.getMaintenanceHistory();
      res.json(history);
    } catch (error) {
      console.error("Error fetching maintenance history:", error);
      res.status(500).json({ error: "Failed to fetch maintenance history" });
    }
  });

  // Export data routes
  app.get("/api/export/fleet", async (req, res) => {
    try {
      const bikes = await storage.getAllBikes();
      const predictions = await storage.getComponentPredictions();
      const tasks = await storage.getAllTasks();
      const crew = await storage.getAllCrew();
      const history = await storage.getMaintenanceHistory();
      
      const exportData = {
        bikes,
        predictions,
        tasks,
        crew,
        history,
        exportedAt: new Date().toISOString(),
        totalRecords: bikes.length + predictions.length + tasks.length + crew.length + history.length
      };
      
      res.json(exportData);
    } catch (error) {
      console.error("Error exporting fleet data:", error);
      res.status(500).json({ error: "Failed to export fleet data" });
    }
  });

  // Import data routes
  app.post("/api/import/fleet", upload.single('csvFile'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No CSV file provided" });
      }

      const results: any[] = [];
      const stream = Readable.from(req.file.buffer.toString());
      
      await new Promise((resolve, reject) => {
        stream
          .pipe(csvParser())
          .on('data', (data) => results.push(data))
          .on('end', resolve)
          .on('error', reject);
      });

      let imported = 0;
      let errors: string[] = [];

      for (const row of results) {
        try {
          // Determine data type and import accordingly
          if (row['Bike Number'] || row['bikeNumber']) {
            // This is bike data
            const bikeData = {
              bikeNumber: row['Bike Number'] || row['bikeNumber'],
              model: row['Model'] || row['model'] || 'Standard',
              status: row['Status'] || row['status'] || 'available',
              currentLatitude: parseFloat(row['Latitude'] || row['currentLatitude']) || null,
              currentLongitude: parseFloat(row['Longitude'] || row['currentLongitude']) || null,
              batteryLevel: parseInt(row['Battery Level'] || row['batteryLevel']) || null,
              totalDistance: parseFloat(row['Total Distance'] || row['totalDistance']) || 0,
              lastMaintenanceDate: row['Last Maintenance'] || row['lastMaintenanceDate'] || null
            };
            
            const validatedBike = insertBikeSchema.parse(bikeData);
            await storage.createBike(validatedBike);
            imported++;
          } else if (row['Component Type'] || row['componentType']) {
            // This is prediction data
            const predictionData = {
              bikeId: row['Bike ID'] || row['bikeId'],
              componentType: row['Component Type'] || row['componentType'],
              riskScore: parseFloat(row['Risk Score'] || row['riskScore']) || 0,
              riskLevel: row['Risk Level'] || row['riskLevel'] || 'low',
              predictedFailureDate: row['Predicted Failure Date'] || row['predictedFailureDate'] || null
            };
            
            const validatedPrediction = insertComponentPredictionSchema.parse(predictionData);
            await storage.createComponentPrediction(validatedPrediction);
            imported++;
          } else if (row['Name'] || row['name']) {
            // This is crew data
            const crewData = {
              name: row['Name'] || row['name'],
              status: row['Status'] || row['status'] || 'available',
              specialization: row['Specialization'] || row['specialization'] || 'general',
              currentLatitude: parseFloat(row['Latitude'] || row['currentLatitude']) || null,
              currentLongitude: parseFloat(row['Longitude'] || row['currentLongitude']) || null
            };
            
            const validatedCrew = insertMaintenanceCrewSchema.parse(crewData);
            await storage.createCrew(validatedCrew);
            imported++;
          } else if (row['Description'] || row['description']) {
            // This is task data
            const taskData = {
              bikeId: row['Bike ID'] || row['bikeId'],
              crewId: row['Crew ID'] || row['crewId'] || null,
              componentType: row['Component'] || row['componentType'],
              description: row['Description'] || row['description'],
              priority: row['Priority'] || row['priority'] || 'medium',
              status: row['Status'] || row['status'] || 'pending',
              estimatedDuration: parseInt(row['Duration'] || row['estimatedDuration']) || null
            };
            
            const validatedTask = insertMaintenanceTaskSchema.parse(taskData);
            await storage.createTask(validatedTask);
            imported++;
          }
        } catch (error) {
          errors.push(`Row error: ${error instanceof Error ? error.message : 'Invalid data format'}`);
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

  const httpServer = createServer(app);
  return httpServer;
}
