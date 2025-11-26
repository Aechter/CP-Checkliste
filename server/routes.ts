import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertChecklistSchema, insertChecklistItemSchema, insertTemplateSchema, insertTemplateItemSchema } from "@shared/schema";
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

  // Template routes
  app.get("/api/templates", async (req, res) => {
    try {
      const templates = await storage.getAllTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  app.get("/api/templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const template = await storage.getTemplateById(id);
      
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ error: "Failed to fetch template" });
    }
  });

  app.post("/api/templates", async (req, res) => {
    try {
      const validatedData = insertTemplateSchema.parse(req.body);
      const template = await storage.createTemplate(validatedData);
      res.status(201).json(template);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid template data", details: error.errors });
      }
      console.error("Error creating template:", error);
      res.status(500).json({ error: "Failed to create template" });
    }
  });

  app.patch("/api/templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertTemplateSchema.partial().parse(req.body);
      
      const updatedTemplate = await storage.updateTemplate(id, updates);
      
      if (!updatedTemplate) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      res.json(updatedTemplate);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid template data", details: error.errors });
      }
      console.error("Error updating template:", error);
      res.status(500).json({ error: "Failed to update template" });
    }
  });

  app.delete("/api/templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTemplate(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting template:", error);
      res.status(500).json({ error: "Failed to delete template" });
    }
  });

  // Template items routes
  app.get("/api/templates/:id/items", async (req, res) => {
    try {
      const { id } = req.params;
      
      const template = await storage.getTemplateById(id);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      const items = await storage.getItemsByTemplate(id);
      res.json(items);
    } catch (error) {
      console.error("Error fetching template items:", error);
      res.status(500).json({ error: "Failed to fetch template items" });
    }
  });

  app.post("/api/templates/:id/items", async (req, res) => {
    try {
      const { id } = req.params;
      
      const template = await storage.getTemplateById(id);
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      const validatedData = insertTemplateItemSchema.parse({
        ...req.body,
        templateId: id,
      });
      
      const item = await storage.createTemplateItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      console.error("Error creating template item:", error);
      res.status(500).json({ error: "Failed to create template item" });
    }
  });

  app.patch("/api/template-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertTemplateItemSchema.omit({ templateId: true }).partial().parse(req.body);
      
      const updatedItem = await storage.updateTemplateItem(id, updates);
      
      if (!updatedItem) {
        return res.status(404).json({ error: "Template item not found" });
      }
      
      res.json(updatedItem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid item data", details: error.errors });
      }
      console.error("Error updating template item:", error);
      res.status(500).json({ error: "Failed to update template item" });
    }
  });

  app.delete("/api/template-items/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTemplateItem(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Template item not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting template item:", error);
      res.status(500).json({ error: "Failed to delete template item" });
    }
  });

  // Create checklist from template
  app.post("/api/templates/:id/create-checklist", async (req, res) => {
    try {
      const { id } = req.params;
      const { projectId, createdBy, createdByName } = req.body;
      
      if (!projectId) {
        return res.status(400).json({ error: "projectId is required" });
      }
      
      const checklist = await storage.createChecklistFromTemplate(id, projectId, createdBy, createdByName);
      res.status(201).json(checklist);
    } catch (error) {
      console.error("Error creating checklist from template:", error);
      res.status(500).json({ error: "Failed to create checklist from template" });
    }
  });

  // Create template from checklist
  app.post("/api/checklists/:id/create-template", async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description } = req.body;
      
      if (!title) {
        return res.status(400).json({ error: "title is required" });
      }
      
      const template = await storage.createTemplateFromChecklist(id, title, description);
      res.status(201).json(template);
    } catch (error) {
      console.error("Error creating template from checklist:", error);
      res.status(500).json({ error: "Failed to create template from checklist" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
