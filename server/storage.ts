import {
  type User,
  type InsertUser,
  type Checklist,
  type InsertChecklist,
  type ChecklistItem,
  type InsertChecklistItem,
  users,
  checklists,
  checklistItems,
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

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
}

export const storage = new DatabaseStorage();
