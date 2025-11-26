# Trimble Connect Checklist Addon

## Project Overview
A web extension for Trimble Connect that enables users to create and manage checklists within their project workspace. This addon integrates seamlessly with Trimble Connect's extension framework, providing a productivity tool for construction and engineering projects.

## Architecture

### Technology Stack
- **Frontend**: React with TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js with in-memory storage (localStorage for frontend persistence)
- **Integration**: Trimble Connect Project Workspace API
- **State Management**: TanStack Query (React Query v5)
- **Form Handling**: React Hook Form with Zod validation

### Key Features
1. **Checklist Management**: Create, edit, and delete checklists
2. **Checklist Items**: Add, complete, and remove items with checkbox interface
3. **Progress Tracking**: Visual progress bars showing completion percentage
4. **Trimble Connect Integration**: Embedded within Trimble Connect workspace
5. **Project Context**: Automatically associates checklists with current Trimble Connect project
6. **Responsive Design**: Optimized for desktop, tablet, and mobile viewports

## Project Structure

```
client/
├── src/
│   ├── contexts/
│   │   └── TrimbleConnectContext.tsx    # Trimble Connect API integration
│   ├── components/
│   │   ├── ChecklistCard.tsx            # Individual checklist with accordion
│   │   ├── ChecklistItemRow.tsx         # Checkbox item component
│   │   ├── CreateChecklistDialog.tsx    # Dialog for creating checklists
│   │   ├── EditChecklistDialog.tsx      # Dialog for editing checklists
│   │   ├── CreateItemDialog.tsx         # Dialog for adding items
│   │   ├── EmptyState.tsx               # Empty state UI
│   │   └── LoadingState.tsx             # Loading skeleton
│   ├── pages/
│   │   └── checklists.tsx               # Main checklists page
│   └── App.tsx                          # Root component with routing
server/
├── routes.ts                            # API routes
└── storage.ts                           # Storage interface and implementation
shared/
└── schema.ts                            # TypeScript types and Zod schemas
```

## Data Models

### Checklist
- `id`: Unique identifier
- `title`: Checklist title
- `projectId`: Associated Trimble Connect project ID
- `createdAt`: Creation timestamp

### ChecklistItem
- `id`: Unique identifier
- `checklistId`: Parent checklist ID
- `text`: Item description
- `completed`: Completion status (boolean)
- `dueDate`: Optional due date (timestamp)
- `priority`: Optional priority level (enum: "low", "medium", "high")
- `createdAt`: Creation timestamp

## Trimble Connect Integration

### Extension Configuration
The addon uses the `trimble-connect-project-workspace-api` to integrate with Trimble Connect:
- **Menu Integration**: Appears in left panel navigation
- **Commands**: Handles menu click events
- **Project Context**: Retrieves current project information
- **Extension Manifest**: JSON file with extension metadata

### Extension Manifest (manifest.json)
- **title**: Checklists
- **url**: Extension application URL
- **description**: Manage project checklists
- **icon**: Clipboard icon
- **enabled**: true

## Design System

### Typography
- **Font**: Inter (primary), JetBrains Mono (monospace)
- **Scale**: Page titles (24px), headers (18px), body (14px), metadata (12px)

### Colors
- **Primary**: Blue (#2563EB) for primary actions
- **Background**: Clean white/dark mode support
- **Borders**: Subtle gray borders for definition

### Spacing
- Consistent spacing using Tailwind units: 2, 4, 6, 8, 12
- Card padding: p-6
- Section gaps: gap-4

### Components
- Material Design principles
- Shadcn UI components for consistency
- Responsive layouts with proper touch targets
- Accessible forms with labels and validation

## API Endpoints

### Checklists
- `GET /api/checklists?projectId={id}` - Get all checklists for a project
- `POST /api/checklists` - Create a new checklist
- `PATCH /api/checklists/:id` - Update a checklist
- `DELETE /api/checklists/:id` - Delete a checklist

### Checklist Items
- `GET /api/checklists/:id/items` - Get all items for a checklist
- `POST /api/checklists/:id/items` - Add an item to a checklist
- `PATCH /api/items/:id` - Update an item (toggle completion, edit text)
- `DELETE /api/items/:id` - Delete an item

## Development

### Running the Application
```bash
npm run dev
```
Starts both the Express backend and Vite frontend on the same port.

### Building for Production
```bash
npm run build
```

### Extension Setup in Trimble Connect
1. Navigate to Trimble Connect Web → Project Settings → Extensions
2. Add extension using the manifest file URL
3. Enable the extension for your project
4. The Checklists menu will appear in the left panel

## Recent Changes
- **2025-11-26 (Phase 2)**: Implemented due dates and priority levels
  - Migrated from in-memory storage to PostgreSQL database with Drizzle ORM
  - Extended checklist items schema with dueDate (timestamp) and priority (enum: low/medium/high)
  - Added date picker and priority selector to CreateItemDialog
  - Implemented color-coded badges for due dates and priorities in ChecklistItemRow
  - Fixed React Hooks violation by creating ChecklistCardContainer wrapper
  - Configured Neon serverless driver with WebSocket support for database connectivity
  - Updated schema validation to handle Date objects from forms
  - Added backend date normalization in storage layer
  - Due date badges show overdue (red), today (orange), or future (gray) styling
  - Priority badges show high (red), medium (yellow), or low (blue) styling
  
- **2025-11-26 (Phase 1)**: Complete implementation of checklist addon MVP
  - Created data schemas for checklists and items with Zod validation
  - Built all React components with Material Design following design guidelines
  - Integrated Trimble Connect Project Workspace API for extension framework
  - Configured design tokens (Inter font, Material Design color system)
  - Implemented complete backend storage interface with in-memory persistence
  - Created all API endpoints for checklists and items CRUD operations
  - Connected frontend to backend with TanStack Query v5
  - Added comprehensive error handling and loading states
  - Set up CORS for Trimble Connect manifest access
  - Created extension manifest.json for Trimble Connect integration

## User Preferences
- Material Design with enterprise productivity focus
- Clean, scannable interface with minimal cognitive load
- Efficient use of space within embedded Trimble Connect context
