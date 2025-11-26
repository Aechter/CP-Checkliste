import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChecklistSchema, insertChecklistItemSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/checklists", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      
      if (!projectId) {
        return res.status(400).json({ error: "projectId is required" });
      }
      
      const checklists = await storage.getChecklistsByProject(projectId);
      res.json(checklists);
    } catch (error) {
      console.error("Error fetching checklists:", error);
      res.status(500).json({ error: "Failed to fetch checklists" });
    }
  });

  app.post("/api/checklists", async (req, res) => {
    try {
      const validatedData = insertChecklistSchema.parse(req.body);
      const checklist = await storage.createChecklist(validatedData);
      res.status(201).json(checklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid checklist data", details: error.errors });
      }
      console.error("Error creating checklist:", error);
      res.status(500).json({ error: "Failed to create checklist" });
    }
  });

  app.patch("/api/checklists/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertChecklistSchema.partial().parse(req.body);
      
      const updatedChecklist = await storage.updateChecklist(id, updates);
      
      if (!updatedChecklist) {
        return res.status(404).json({ error: "Checklist not found" });
      }
      
      res.json(updatedChecklist);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid checklist data", details: error.errors });
      }
      console.error("Error updating checklist:", error);
      res.status(500).json({ error: "Failed to update checklist" });
    }
  });

  app.delete("/api/checklists/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteChecklist(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Checklist not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting checklist:", error);
      res.status(500).json({ error: "Failed to delete checklist" });
    }
  });

  app.get("/api/checklists/:id/items", async (req, res) => {
    try {
      const { id } = req.params;
      
      const checklist = await storage.getChecklistById(id);
      if (!checklist) {
        return res.status(404).json({ error: "Checklist not found" });
      }
      
      const items = await storage.getItemsByChecklist(id);
      res.json(items);
    } catch (error) {
      console.error("Error fetching items:", error);
      res.status(500).json({ error: "Failed to fetch items" });
    }
  });

  app.post("/api/checklists/:id/items", async (req, res) => {
    try {
      const { id } = req.params;
      
      const checklist = await storage.getChecklistById(id);
      if (!checklist) {
        return res.status(404).json({ error: "Checklist not found" });
      }
      
      const validatedData = insertChecklistItemSchema.parse({
        ...req.body,
        checklistId: id,
      });
      
      const item = await storage.createItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      console.error("Error creating item:", error);
      res.status(500).json({ error: "Failed to create item" });
    }
  });

  app.patch("/api/items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertChecklistItemSchema.omit({ checklistId: true }).partial().parse(req.body);
      
      const updatedItem = await storage.updateItem(id, updates);
      
      if (!updatedItem) {
        return res.status(404).json({ error: "Item not found" });
      }
      
      res.json(updatedItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      console.error("Error updating item:", error);
      res.status(500).json({ error: "Failed to update item" });
    }
  });

  app.delete("/api/items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteItem(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Item not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting item:", error);
      res.status(500).json({ error: "Failed to delete item" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
