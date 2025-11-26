import {
  type User,
  type InsertUser,
  type Checklist,
  type InsertChecklist,
  type ChecklistItem,
  type InsertChecklistItem,
} from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private checklists: Map<string, Checklist>;
  private items: Map<string, ChecklistItem>;

  constructor() {
    this.users = new Map();
    this.checklists = new Map();
    this.items = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getChecklistsByProject(projectId: string): Promise<Checklist[]> {
    return Array.from(this.checklists.values()).filter(
      (checklist) => checklist.projectId === projectId
    );
  }

  async getChecklistById(id: string): Promise<Checklist | undefined> {
    return this.checklists.get(id);
  }

  async createChecklist(insertChecklist: InsertChecklist): Promise<Checklist> {
    const id = randomUUID();
    const checklist: Checklist = {
      ...insertChecklist,
      id,
      createdAt: new Date(),
    };
    this.checklists.set(id, checklist);
    return checklist;
  }

  async updateChecklist(id: string, updates: Partial<InsertChecklist>): Promise<Checklist | undefined> {
    const checklist = this.checklists.get(id);
    if (!checklist) return undefined;
    
    const updated: Checklist = { ...checklist, ...updates };
    this.checklists.set(id, updated);
    return updated;
  }

  async deleteChecklist(id: string): Promise<boolean> {
    const deleted = this.checklists.delete(id);
    
    if (deleted) {
      const itemsToDelete = Array.from(this.items.values())
        .filter((item) => item.checklistId === id);
      itemsToDelete.forEach((item) => this.items.delete(item.id));
    }
    
    return deleted;
  }

  async getItemsByChecklist(checklistId: string): Promise<ChecklistItem[]> {
    return Array.from(this.items.values()).filter(
      (item) => item.checklistId === checklistId
    );
  }

  async getItemById(id: string): Promise<ChecklistItem | undefined> {
    return this.items.get(id);
  }

  async createItem(insertItem: InsertChecklistItem): Promise<ChecklistItem> {
    const id = randomUUID();
    const item: ChecklistItem = {
      ...insertItem,
      id,
      completed: insertItem.completed ?? false,
      createdAt: new Date(),
    };
    this.items.set(id, item);
    return item;
  }

  async updateItem(id: string, updates: Partial<Omit<InsertChecklistItem, 'checklistId'>>): Promise<ChecklistItem | undefined> {
    const item = this.items.get(id);
    if (!item) return undefined;
    
    const updated: ChecklistItem = { ...item, ...updates };
    this.items.set(id, updated);
    return updated;
  }

  async deleteItem(id: string): Promise<boolean> {
    return this.items.delete(id);
  }
}

export const storage = new MemStorage();
