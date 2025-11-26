import {
  type User,
  type InsertUser,
  type Checklist,
  type InsertChecklist,
  type ChecklistItem,
  type InsertChecklistItem,
  type Template,
  type InsertTemplate,
  type TemplateItem,
  type InsertTemplateItem,
  users,
  checklists,
  checklistItems,
  checklistTemplates,
  templateItems,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getChecklistsByProject(projectId: string): Promise<Checklist[]>;
  getChecklistById(id: string): Promise<Checklist | undefined>;
  createChecklist(checklist: InsertChecklist): Promise<Checklist>;
  updateChecklist(id: string, updates: Partial<InsertChecklist>): Promise<Checklist | undefined>;
  deleteChecklist(id: string): Promise<boolean>;
  
  getItemsByChecklist(checklistId: string): Promise<ChecklistItem[]>;
  getItemById(id: string): Promise<ChecklistItem | undefined>;
  createItem(item: InsertChecklistItem): Promise<ChecklistItem>;
  updateItem(id: string, updates: Partial<Omit<InsertChecklistItem, 'checklistId'>>): Promise<ChecklistItem | undefined>;
  deleteItem(id: string): Promise<boolean>;

  // Template methods
  getAllTemplates(): Promise<Template[]>;
  getTemplateById(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  updateTemplate(id: string, updates: Partial<InsertTemplate>): Promise<Template | undefined>;
  deleteTemplate(id: string): Promise<boolean>;

  getItemsByTemplate(templateId: string): Promise<TemplateItem[]>;
  createTemplateItem(item: InsertTemplateItem): Promise<TemplateItem>;
  updateTemplateItem(id: string, updates: Partial<Omit<InsertTemplateItem, 'templateId'>>): Promise<TemplateItem | undefined>;
  deleteTemplateItem(id: string): Promise<boolean>;

  // Create checklist from template
  createChecklistFromTemplate(templateId: string, projectId: string, createdBy?: string, createdByName?: string): Promise<Checklist>;
  // Create template from checklist
  createTemplateFromChecklist(checklistId: string, title: string, description?: string): Promise<Template>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getChecklistsByProject(projectId: string): Promise<Checklist[]> {
    return await db.select().from(checklists).where(eq(checklists.projectId, projectId));
  }

  async getChecklistById(id: string): Promise<Checklist | undefined> {
    const result = await db.select().from(checklists).where(eq(checklists.id, id)).limit(1);
    return result[0];
  }

  async createChecklist(insertChecklist: InsertChecklist): Promise<Checklist> {
    const result = await db.insert(checklists).values(insertChecklist).returning();
    return result[0];
  }

  async updateChecklist(id: string, updates: Partial<InsertChecklist>): Promise<Checklist | undefined> {
    const result = await db
      .update(checklists)
      .set(updates)
      .where(eq(checklists.id, id))
      .returning();
    return result[0];
  }

  async deleteChecklist(id: string): Promise<boolean> {
    await db.delete(checklistItems).where(eq(checklistItems.checklistId, id));
    const result = await db.delete(checklists).where(eq(checklists.id, id)).returning();
    return result.length > 0;
  }

  async getItemsByChecklist(checklistId: string): Promise<ChecklistItem[]> {
    return await db.select().from(checklistItems).where(eq(checklistItems.checklistId, checklistId));
  }

  async getItemById(id: string): Promise<ChecklistItem | undefined> {
    const result = await db.select().from(checklistItems).where(eq(checklistItems.id, id)).limit(1);
    return result[0];
  }

  async createItem(insertItem: InsertChecklistItem): Promise<ChecklistItem> {
    const result = await db.insert(checklistItems).values({
      ...insertItem,
      completed: insertItem.completed ?? false,
      dueDate: insertItem.dueDate ? new Date(insertItem.dueDate) : undefined,
    }).returning();
    return result[0];
  }

  async updateItem(id: string, updates: Partial<Omit<InsertChecklistItem, 'checklistId'>>): Promise<ChecklistItem | undefined> {
    const normalizedUpdates = {
      ...updates,
      ...(updates.dueDate !== undefined && { dueDate: updates.dueDate ? new Date(updates.dueDate) : null }),
    };
    
    const result = await db
      .update(checklistItems)
      .set(normalizedUpdates)
      .where(eq(checklistItems.id, id))
      .returning();
    return result[0];
  }

  async deleteItem(id: string): Promise<boolean> {
    const result = await db.delete(checklistItems).where(eq(checklistItems.id, id)).returning();
    return result.length > 0;
  }

  // Template methods
  async getAllTemplates(): Promise<Template[]> {
    return await db.select().from(checklistTemplates);
  }

  async getTemplateById(id: string): Promise<Template | undefined> {
    const result = await db.select().from(checklistTemplates).where(eq(checklistTemplates.id, id)).limit(1);
    return result[0];
  }

  async createTemplate(insertTemplate: InsertTemplate): Promise<Template> {
    const result = await db.insert(checklistTemplates).values(insertTemplate).returning();
    return result[0];
  }

  async updateTemplate(id: string, updates: Partial<InsertTemplate>): Promise<Template | undefined> {
    const result = await db
      .update(checklistTemplates)
      .set(updates)
      .where(eq(checklistTemplates.id, id))
      .returning();
    return result[0];
  }

  async deleteTemplate(id: string): Promise<boolean> {
    await db.delete(templateItems).where(eq(templateItems.templateId, id));
    const result = await db.delete(checklistTemplates).where(eq(checklistTemplates.id, id)).returning();
    return result.length > 0;
  }

  async getItemsByTemplate(templateId: string): Promise<TemplateItem[]> {
    return await db.select().from(templateItems).where(eq(templateItems.templateId, templateId));
  }

  async createTemplateItem(insertItem: InsertTemplateItem): Promise<TemplateItem> {
    const result = await db.insert(templateItems).values(insertItem).returning();
    return result[0];
  }

  async updateTemplateItem(id: string, updates: Partial<Omit<InsertTemplateItem, 'templateId'>>): Promise<TemplateItem | undefined> {
    const result = await db
      .update(templateItems)
      .set(updates)
      .where(eq(templateItems.id, id))
      .returning();
    return result[0];
  }

  async deleteTemplateItem(id: string): Promise<boolean> {
    const result = await db.delete(templateItems).where(eq(templateItems.id, id)).returning();
    return result.length > 0;
  }

  async createChecklistFromTemplate(templateId: string, projectId: string, createdBy?: string, createdByName?: string): Promise<Checklist> {
    const template = await this.getTemplateById(templateId);
    if (!template) {
      throw new Error("Template not found");
    }

    const checklist = await this.createChecklist({
      title: template.title,
      projectId,
      createdBy,
      createdByName,
    });

    const templateItemsList = await this.getItemsByTemplate(templateId);
    
    for (const templateItem of templateItemsList) {
      await this.createItem({
        checklistId: checklist.id,
        text: templateItem.text,
        priority: templateItem.priority,
        completed: false,
        createdBy,
        createdByName,
      });
    }

    return checklist;
  }

  async createTemplateFromChecklist(checklistId: string, title: string, description?: string): Promise<Template> {
    const checklist = await this.getChecklistById(checklistId);
    if (!checklist) {
      throw new Error("Checklist not found");
    }

    const template = await this.createTemplate({
      title,
      description: description || null,
    });

    const items = await this.getItemsByChecklist(checklistId);
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      await this.createTemplateItem({
        templateId: template.id,
        text: item.text,
        priority: item.priority,
        sortOrder: String(i),
      });
    }

    return template;
  }
}

export const storage = new DatabaseStorage();
