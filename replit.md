# CP-Checklisten - Trimble Connect Addon

## Project Overview
A German-language web extension called "CP-Checklisten" (Christmann + Pfeifer Checklists) for Trimble Connect that enables users to create and manage checklists within their project workspace AND model view (3D viewer). This addon integrates seamlessly with Trimble Connect's extension framework, providing a productivity tool for construction and engineering projects.

## Architecture

### Technology Stack
- **Frontend**: React with TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js with PostgreSQL database (Neon serverless)
- **ORM**: Drizzle ORM with drizzle-zod for validation
- **Integration**: Trimble Connect Workspace API (supports both Project Workspace and Model View)
- **State Management**: TanStack Query (React Query v5)
- **Form Handling**: React Hook Form with Zod validation
- **Language**: German (all UI labels and messages)

### Key Features
1. **Checklist Management**: Create, edit, and delete checklists (Checklisten)
2. **Checklist Items**: Add, complete, and remove items with checkbox interface
3. **Progress Tracking**: Visual progress bars showing completion percentage
4. **Due Dates**: Optional due date with color-coded badges (overdue, today, future)
5. **Priority Levels**: High (Hoch), Medium (Mittel), Low (Niedrig) with color-coded badges
6. **Templates (Vorlagen)**: Reusable checklist templates for standardized workflows
7. **User Attribution**: Tracks and displays who created each checklist (from Trimble Connect)
8. **Trimble Connect Integration**: Embedded within Trimble Connect workspace
9. **Project Context**: Automatically associates checklists with current Trimble Connect project
10. **Task Assignment**: Assign tasks to team members from Trimble Connect project
11. **Comments on Tasks**: Add and view comments on individual checklist items
12. **Search and Filter**: Filter checklists by search query, priority, completion status, and assignment
13. **Multi-User Collaboration**: WebSocket infrastructure for real-time updates (foundation)

## Project Structure

```
client/
├── src/
│   ├── contexts/
│   │   └── TrimbleConnectContext.tsx    # Trimble Connect API integration + team members
│   ├── components/
│   │   ├── AssignmentPicker.tsx         # Dropdown to assign tasks to team members
│   │   ├── ChecklistCard.tsx            # Individual checklist with accordion
│   │   ├── ChecklistCardContainer.tsx   # Data fetching wrapper for checklist
│   │   ├── ChecklistItemRow.tsx         # Checkbox item with assignment/comments
│   │   ├── CommentsDrawer.tsx           # Slide-out drawer for task comments
│   │   ├── CreateChecklistDialog.tsx    # Dialog for creating checklists
│   │   ├── CreateFromTemplateDialog.tsx # Choose template or empty checklist
│   │   ├── CreateItemDialog.tsx         # Dialog for adding items
│   │   ├── CreateTemplateDialog.tsx     # Dialog for creating templates
│   │   ├── CreateTemplateItemDialog.tsx # Dialog for adding template items
│   │   ├── EditChecklistDialog.tsx      # Dialog for editing checklists
│   │   ├── EditTemplateDialog.tsx       # Dialog for editing templates
│   │   ├── EmptyState.tsx               # Empty state UI
│   │   ├── FilterBar.tsx                # Search input and filter buttons
│   │   ├── LoadingState.tsx             # Loading skeleton
│   │   ├── SaveAsTemplateDialog.tsx     # Save checklist as template
│   │   ├── TemplateCard.tsx             # Individual template with items
│   │   ├── TemplateCardContainer.tsx    # Data fetching wrapper for template
│   │   └── TemplateItemRow.tsx          # Template item display (no checkbox)
│   ├── pages/
│   │   └── checklists.tsx               # Main page with Tabs (Checklisten/Vorlagen)
│   └── App.tsx                          # Root component with routing
server/
├── routes.ts                            # API routes with WebSocket support
├── storage.ts                           # Storage interface and implementation
└── db.ts                                # Database connection (Neon serverless)
shared/
└── schema.ts                            # TypeScript types, Drizzle models, Zod schemas
```

## Data Models

### Checklist
- `id`: Unique identifier (UUID)
- `title`: Checklist title
- `projectId`: Associated Trimble Connect project ID
- `createdBy`: Optional user ID from Trimble Connect
- `createdByName`: Optional user display name from Trimble Connect
- `createdAt`: Creation timestamp

### ChecklistItem
- `id`: Unique identifier (UUID)
- `checklistId`: Parent checklist ID
- `text`: Item description
- `completed`: Completion status (boolean)
- `dueDate`: Optional due date (timestamp)
- `priority`: Optional priority level (enum: "low", "medium", "high")
- `assignedTo`: Optional assigned user ID (for future use)
- `assignedToName`: Optional assigned user name (for future use)
- `createdBy`: Optional creator user ID from Trimble Connect
- `createdByName`: Optional creator display name from Trimble Connect
- `createdAt`: Creation timestamp

### Template (Vorlage)
- `id`: Unique identifier (UUID)
- `title`: Template title
- `description`: Optional description
- `createdAt`: Creation timestamp

### TemplateItem
- `id`: Unique identifier (UUID)
- `templateId`: Parent template ID
- `text`: Item description
- `priority`: Optional priority level (enum: "low", "medium", "high")
- `createdAt`: Creation timestamp

### ItemComment
- `id`: Unique identifier (UUID)
- `itemId`: Parent checklist item ID
- `text`: Comment text
- `createdBy`: Optional user ID from Trimble Connect
- `createdByName`: Optional user display name from Trimble Connect
- `createdAt`: Creation timestamp

### TeamMember (Cache)
- `id`: Unique identifier (UUID)
- `projectId`: Associated Trimble Connect project ID
- `userId`: Trimble Connect user ID
- `displayName`: User display name
- `email`: Optional user email
- `cachedAt`: Cache timestamp

## API Endpoints

### Checklists
- `GET /api/checklists?projectId={id}` - Get all checklists for a project
- `POST /api/checklists` - Create a new checklist
- `PATCH /api/checklists/:id` - Update a checklist
- `DELETE /api/checklists/:id` - Delete a checklist
- `POST /api/checklists/:id/create-template` - Create template from checklist

### Checklist Items
- `GET /api/checklists/:id/items` - Get all items for a checklist
- `POST /api/checklists/:id/items` - Add an item to a checklist
- `PATCH /api/items/:id` - Update an item (toggle completion, edit text)
- `DELETE /api/items/:id` - Delete an item
- `POST /api/items/:id/assign` - Assign item to a user
- `DELETE /api/items/:id/assign` - Unassign item from user

### Item Comments
- `GET /api/items/:id/comments` - Get all comments for an item
- `GET /api/items/:id/comments/count` - Get comment count for an item
- `POST /api/items/:id/comments` - Add a comment to an item

### Team Members
- `GET /api/team-members?projectId={id}` - Get cached team members for project
- `POST /api/team-members/sync` - Sync team members from Trimble Connect

### Search
- `GET /api/search?projectId={id}&q={query}` - Search checklists and items

### Templates
- `GET /api/templates` - Get all templates
- `POST /api/templates` - Create a new template
- `PATCH /api/templates/:id` - Update a template
- `DELETE /api/templates/:id` - Delete a template
- `POST /api/templates/:id/create-checklist` - Create checklist from template

### Template Items
- `GET /api/templates/:id/items` - Get all items for a template
- `POST /api/templates/:id/items` - Add an item to a template
- `PATCH /api/template-items/:id` - Update a template item
- `DELETE /api/template-items/:id` - Delete a template item

## Template Feature

### Creating Templates
1. **New Template**: Click "Neue Vorlage" button on Templates tab
2. **From Checklist**: Click "Als Vorlage speichern" (FileText icon) on a checklist with items

### Using Templates
1. Click "Neue Checkliste" button
2. Choose "Aus Vorlage erstellen" and select a template, or "Leere Checkliste erstellen"
3. Alternatively, click "Verwenden" button directly on a template card

### Template Items
- Template items include text and optional priority
- No due dates (set when creating actual checklist items)
- No completion status (templates are blueprints)

## Design System

### Typography
- **Font**: Inter (primary), JetBrains Mono (monospace)
- **Scale**: Page titles (24px), headers (18px), body (14px), metadata (12px)

### Colors
- **Primary**: Blue (#2563EB) for primary actions
- **Priority High (Hoch)**: Red background
- **Priority Medium (Mittel)**: Yellow background
- **Priority Low (Niedrig)**: Blue background
- **Due Date Overdue**: Red background
- **Due Date Today**: Orange background
- **Due Date Future**: Gray background

### Components
- Material Design principles
- Shadcn UI components for consistency
- Tabs for Checklisten/Vorlagen navigation
- Cards with expandable content
- Progress bars for completion tracking

## German UI Labels
- Checklisten = Checklists
- Vorlagen = Templates
- Aufgabe = Task
- Aufgabe hinzufügen = Add task
- Neue Checkliste = New checklist
- Neue Vorlage = New template
- Als Vorlage speichern = Save as template
- Aus Vorlage erstellen = Create from template
- Leere Checkliste erstellen = Create empty checklist
- Verwenden = Use (create from template)
- Hoch/Mittel/Niedrig = High/Medium/Low priority
- Fällig = Due
- Heute = Today
- Überfällig = Overdue

## Development

### Running the Application
```bash
npm run dev
```
Starts both the Express backend and Vite frontend on the same port.

### Database
Using PostgreSQL with Drizzle ORM. Push schema changes with:
```bash
npm run db:push
```

## Recent Changes

### 2025-11-26 (Phase 6): Model View Support
- Updated to use unified `trimble-connect-workspace-api` package for both contexts
- Added manifest.json locations for both `project_workspace` and `model` view types
- Extended TrimbleConnectContext with viewer-specific methods:
  - `viewContext`: Detects if running in project workspace, model view, or standalone
  - `selectedObjects`: Tracks objects selected in 3D viewer
  - `highlightObjects()`: Highlight objects in 3D viewer
  - `selectObjects()`: Select objects and zoom to them in 3D viewer
  - `getSnapshot()`: Capture current 3D view as image
- Added CORS-enabled Express route for manifest.json serving
- Extension now works in both Trimble Connect project workspace and 3D model viewer

### 2025-11-26 (Phase 5): Multi-User Collaboration
- Added itemComments and teamMembers database tables
- Implemented task assignment to team members (AssignmentPicker component)
- Added comments feature on individual checklist items (CommentsDrawer component)
- Created FilterBar component for search and filtering checklists
- Extended TrimbleConnectContext to fetch and cache team members from Trimble Connect API
- Added WebSocket server foundation for future real-time updates
- Integrated assignment and comment features into ChecklistItemRow component
- All API endpoints validated with Zod schemas

### 2025-11-26 (Phase 4): User Attribution
- Added createdBy and createdByName fields to checklists and checklist items
- TrimbleConnectContext now fetches user info from Trimble Connect API
- Checklists display creator name with User icon ("Erstellt von [Name]")
- User info persists when creating checklists directly or from templates
- All checklist items also track creator for future multi-user features

### 2025-11-26 (Phase 3): Templates Feature
- Added checklistTemplates and templateItems database tables
- Implemented full CRUD operations for templates and template items
- Created UI components: TemplateCard, TemplateCardContainer, TemplateItemRow
- Added dialogs: CreateTemplateDialog, EditTemplateDialog, CreateTemplateItemDialog
- Added dialogs: SaveAsTemplateDialog, CreateFromTemplateDialog
- Updated main page with Tabs for switching between Checklisten and Vorlagen
- "Save as Template" button on checklists with items
- "Create from Template" option when creating new checklists
- "Use Template" button on template cards

### 2025-11-26 (Phase 2): Due Dates and Priority Levels
- Migrated from in-memory storage to PostgreSQL database with Drizzle ORM
- Extended checklist items schema with dueDate and priority fields
- Added date picker and priority selector to CreateItemDialog
- Implemented color-coded badges for due dates and priorities

### 2025-11-26 (Phase 1): Initial MVP
- Complete German translation with "CP-Checklisten" branding
- Integrated Christmann + Pfeifer company logo
- Created data schemas for checklists and items
- Built all React components with Material Design
- Integrated Trimble Connect Project Workspace API

## User Preferences
- German language interface
- Material Design with enterprise productivity focus
- Clean, scannable interface with minimal cognitive load
- Christmann + Pfeifer branding (CP logo in header)
