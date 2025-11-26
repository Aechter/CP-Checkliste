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
  type Comment,
  type InsertComment,
  type TeamMember,
  type InsertTeamMember,
  users,
  checklists,
  checklistItems,
  checklistTemplates,
  templateItems,
  comments,
  teamMembers,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, ilike, desc, sql } from "drizzle-orm";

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

  // Comment methods
  getCommentsByItem(itemId: string): Promise<Comment[]>;
  getCommentById(id: string): Promise<Comment | undefined>;
  createComment(comment: InsertComment): Promise<Comment>;
  updateComment(id: string, text: string): Promise<Comment | undefined>;
  deleteComment(id: string): Promise<boolean>;
  getCommentCountByItem(itemId: string): Promise<number>;

  // Team member methods
  getTeamMembersByProject(projectId: string): Promise<TeamMember[]>;
  getTeamMemberById(id: string): Promise<TeamMember | undefined>;
  upsertTeamMember(member: InsertTeamMember): Promise<TeamMember>;
  syncTeamMembers(projectId: string, members: InsertTeamMember[]): Promise<TeamMember[]>;

  // Search and filter methods
  searchChecklists(projectId: string, query: string): Promise<Checklist[]>;
  getFilteredItems(checklistId: string, filters: {
    priority?: string;
    completed?: boolean;
    hasAssignment?: boolean;
    overdue?: boolean;
  }): Promise<ChecklistItem[]>;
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

  // Comment methods
  async getCommentsByItem(itemId: string): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.itemId, itemId)).orderBy(desc(comments.createdAt));
  }

  async getCommentById(id: string): Promise<Comment | undefined> {
    const result = await db.select().from(comments).where(eq(comments.id, id)).limit(1);
    return result[0];
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const result = await db.insert(comments).values(insertComment).returning();
    return result[0];
  }

  async updateComment(id: string, text: string): Promise<Comment | undefined> {
    const result = await db.update(comments).set({ text }).where(eq(comments.id, id)).returning();
    return result[0];
  }

  async deleteComment(id: string): Promise<boolean> {
    const result = await db.delete(comments).where(eq(comments.id, id)).returning();
    return result.length > 0;
  }

  async getCommentCountByItem(itemId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(comments).where(eq(comments.itemId, itemId));
    return Number(result[0]?.count ?? 0);
  }

  // Team member methods
  async getTeamMembersByProject(projectId: string): Promise<TeamMember[]> {
    return await db.select().from(teamMembers).where(eq(teamMembers.projectId, projectId));
  }

  async getTeamMemberById(id: string): Promise<TeamMember | undefined> {
    const result = await db.select().from(teamMembers).where(eq(teamMembers.id, id)).limit(1);
    return result[0];
  }

  async upsertTeamMember(member: InsertTeamMember): Promise<TeamMember> {
    const result = await db
      .insert(teamMembers)
      .values({ ...member, lastSynced: new Date() })
      .onConflictDoUpdate({
        target: teamMembers.id,
        set: { 
          displayName: member.displayName,
          email: member.email,
          role: member.role,
          lastSynced: new Date(),
        },
      })
      .returning();
    return result[0];
  }

  async syncTeamMembers(projectId: string, members: InsertTeamMember[]): Promise<TeamMember[]> {
    const results: TeamMember[] = [];
    for (const member of members) {
      const result = await this.upsertTeamMember({ ...member, projectId });
      results.push(result);
    }
    return results;
  }

  // Search and filter methods
  async searchChecklists(projectId: string, query: string): Promise<Checklist[]> {
    return await db.select().from(checklists).where(
      and(
        eq(checklists.projectId, projectId),
        ilike(checklists.title, `%${query}%`)
      )
    );
  }

  async getFilteredItems(checklistId: string, filters: {
    priority?: string;
    completed?: boolean;
    hasAssignment?: boolean;
    overdue?: boolean;
  }): Promise<ChecklistItem[]> {
    const conditions = [eq(checklistItems.checklistId, checklistId)];

    if (filters.priority) {
      conditions.push(eq(checklistItems.priority, filters.priority));
    }

    if (filters.completed !== undefined) {
      conditions.push(eq(checklistItems.completed, filters.completed));
    }

    if (filters.hasAssignment !== undefined) {
      if (filters.hasAssignment) {
        conditions.push(sql`${checklistItems.assignedTo} IS NOT NULL`);
      } else {
        conditions.push(sql`${checklistItems.assignedTo} IS NULL`);
      }
    }

    if (filters.overdue) {
      conditions.push(sql`${checklistItems.dueDate} < NOW() AND ${checklistItems.completed} = false`);
    }

    return await db.select().from(checklistItems).where(and(...conditions));
  }
}

export const storage = new DatabaseStorage();
