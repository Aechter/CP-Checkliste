import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertChecklistSchema, insertChecklistItemSchema, insertTemplateSchema, insertTemplateItemSchema, insertCommentSchema, insertTeamMemberSchema } from "@shared/schema";
import { z } from "zod";
import path from "path";
import fs from "fs";

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve manifest.json with CORS headers for Trimble Connect
  app.get("/manifest.json", (req, res) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    res.header("Content-Type", "application/json");
    
    const manifestPath = path.resolve(process.cwd(), "public", "manifest.json");
    
    if (fs.existsSync(manifestPath)) {
      const manifest = fs.readFileSync(manifestPath, "utf-8");
      res.send(manifest);
    } else {
      res.status(404).json({ error: "Manifest not found" });
    }
  });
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

  // Comment routes
  app.get("/api/items/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const item = await storage.getItemById(id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      const comments = await storage.getCommentsByItem(id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  app.get("/api/items/:id/comments/count", async (req, res) => {
    try {
      const { id } = req.params;
      const count = await storage.getCommentCountByItem(id);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching comment count:", error);
      res.status(500).json({ error: "Failed to fetch comment count" });
    }
  });

  app.post("/api/items/:id/comments", async (req, res) => {
    try {
      const { id } = req.params;
      const item = await storage.getItemById(id);
      if (!item) {
        return res.status(404).json({ error: "Item not found" });
      }
      const validatedData = insertCommentSchema.parse({
        ...req.body,
        itemId: id,
      });
      const comment = await storage.createComment(validatedData);
      broadcast({ type: "comment_added", itemId: id, comment });
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid comment data", details: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  app.patch("/api/comments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: "text is required" });
      }
      const updatedComment = await storage.updateComment(id, text);
      if (!updatedComment) {
        return res.status(404).json({ error: "Comment not found" });
      }
      broadcast({ type: "comment_updated", comment: updatedComment });
      res.json(updatedComment);
    } catch (error) {
      console.error("Error updating comment:", error);
      res.status(500).json({ error: "Failed to update comment" });
    }
  });

  app.delete("/api/comments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const comment = await storage.getCommentById(id);
      const deleted = await storage.deleteComment(id);
      if (!deleted) {
        return res.status(404).json({ error: "Comment not found" });
      }
      if (comment) {
        broadcast({ type: "comment_deleted", commentId: id, itemId: comment.itemId });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // Team members routes
  app.get("/api/team-members", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      if (!projectId) {
        return res.status(400).json({ error: "projectId is required" });
      }
      const members = await storage.getTeamMembersByProject(projectId);
      res.json(members);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ error: "Failed to fetch team members" });
    }
  });

  app.post("/api/team-members/sync", async (req, res) => {
    try {
      const { projectId, members } = req.body;
      if (!projectId || !members) {
        return res.status(400).json({ error: "projectId and members are required" });
      }
      const validatedMembers = z.array(insertTeamMemberSchema).parse(members);
      const synced = await storage.syncTeamMembers(projectId, validatedMembers);
      res.json(synced);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid member data", details: error.errors });
      }
      console.error("Error syncing team members:", error);
      res.status(500).json({ error: "Failed to sync team members" });
    }
  });

  // Assignment routes
  app.post("/api/items/:id/assign", async (req, res) => {
    try {
      const { id } = req.params;
      const { assignedTo, assignedToName } = req.body;
      const updatedItem = await storage.updateItem(id, { assignedTo, assignedToName });
      if (!updatedItem) {
        return res.status(404).json({ error: "Item not found" });
      }
      broadcast({ type: "item_updated", item: updatedItem });
      res.json(updatedItem);
    } catch (error) {
      console.error("Error assigning item:", error);
      res.status(500).json({ error: "Failed to assign item" });
    }
  });

  app.delete("/api/items/:id/assign", async (req, res) => {
    try {
      const { id } = req.params;
      const updatedItem = await storage.updateItem(id, { assignedTo: null, assignedToName: null });
      if (!updatedItem) {
        return res.status(404).json({ error: "Item not found" });
      }
      broadcast({ type: "item_updated", item: updatedItem });
      res.json(updatedItem);
    } catch (error) {
      console.error("Error unassigning item:", error);
      res.status(500).json({ error: "Failed to unassign item" });
    }
  });

  // Search routes
  app.get("/api/checklists/search", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const query = req.query.q as string;
      if (!projectId) {
        return res.status(400).json({ error: "projectId is required" });
      }
      if (!query) {
        const checklists = await storage.getChecklistsByProject(projectId);
        return res.json(checklists);
      }
      const checklists = await storage.searchChecklists(projectId, query);
      res.json(checklists);
    } catch (error) {
      console.error("Error searching checklists:", error);
      res.status(500).json({ error: "Failed to search checklists" });
    }
  });

  app.get("/api/checklists/:id/items/filter", async (req, res) => {
    try {
      const { id } = req.params;
      const { priority, completed, hasAssignment, overdue } = req.query;
      
      const filters: {
        priority?: string;
        completed?: boolean;
        hasAssignment?: boolean;
        overdue?: boolean;
      } = {};
      
      if (priority) filters.priority = priority as string;
      if (completed !== undefined) filters.completed = completed === "true";
      if (hasAssignment !== undefined) filters.hasAssignment = hasAssignment === "true";
      if (overdue !== undefined) filters.overdue = overdue === "true";

      const items = await storage.getFilteredItems(id, filters);
      res.json(items);
    } catch (error) {
      console.error("Error filtering items:", error);
      res.status(500).json({ error: "Failed to filter items" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  const clients = new Set<WebSocket>();

  function broadcast(message: object) {
    const data = JSON.stringify(message);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    });
  }

  wss.on("connection", (ws) => {
    clients.add(ws);
    console.log("WebSocket client connected");

    ws.on("close", () => {
      clients.delete(ws);
      console.log("WebSocket client disconnected");
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
      clients.delete(ws);
    });
  });

  // Expose broadcast function for routes to use
  (app as any).broadcast = broadcast;

  return httpServer;
}
