# Trimble Connect Checklist Addon - Design Guidelines

## Design Approach

**Selected System**: Material Design with enterprise productivity focus
**Justification**: As a utility-focused productivity tool embedded within Trimble Connect's workspace, the design prioritizes clarity, efficiency, and data organization over visual flair. Material Design provides the necessary structure for information-dense interfaces while maintaining professional polish.

**Design Principles**:
- Clarity and scannability for quick task review
- Minimal cognitive load with clear visual hierarchy
- Efficient use of space within embedded context
- Professional aesthetic matching enterprise environment

## Typography

**Font Family**: 
- Primary: Inter (Google Fonts) - clean, highly legible for UI
- Monospace: JetBrains Mono - for IDs or technical references if needed

**Type Scale**:
- Page Title: text-2xl (24px), font-semibold
- Section Headers: text-lg (18px), font-semibold
- Checklist Titles: text-base (16px), font-medium
- Checklist Items: text-sm (14px), font-normal
- Metadata/Timestamps: text-xs (12px), font-normal
- Button Text: text-sm (14px), font-medium

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, and 12 consistently
- Component padding: p-4 or p-6
- Section gaps: gap-4 or gap-6
- Card margins: m-4
- Form field spacing: space-y-4
- Icon margins: mr-2 or ml-2

**Container Structure**:
- Main content: max-w-5xl mx-auto with px-6
- Cards/Panels: rounded-lg with appropriate padding
- Form layouts: Single column, full-width inputs

## Component Library

### Core Layout Components

**Header Bar**:
- Fixed height h-14
- Flex layout with space-between alignment
- Contains: Page title (left), Action buttons (right)
- Border bottom for definition

**Checklist Container**:
- Vertical stack with gap-4
- Each checklist as a card component
- Collapsible accordion pattern for checklist items

### Checklist Card Component

**Structure**:
- Card border with rounded-lg
- Padding: p-6
- Header section (flex justify-between items-center):
  - Left: Checklist title + item count badge
  - Right: Action icons (edit, delete, expand/collapse)
- Divider (h-px, my-4)
- Items list section

**Badge Component** (Item Count):
- Rounded-full, px-3 py-1
- Text: text-xs font-medium
- Displays "X/Y completed"

### Checklist Item Component

**Layout**:
- Flex row with items-center, gap-3, py-3
- Hover state with subtle background change
- Border-bottom on all except last item

**Elements** (left to right):
- Checkbox: w-5 h-5, rounded border-2
- Item text: flex-1, text-sm
- Metadata: text-xs (timestamp/creator)
- Actions: Icon buttons (edit, delete) visible on hover

**Checkbox States**:
- Unchecked: Empty square
- Checked: Checkmark icon inside
- Hover: Border weight increase

### Form Components

**Input Fields**:
- Full width inputs with h-10
- Padding: px-4
- Rounded border
- Focus ring for accessibility

**Textarea** (for item descriptions):
- min-h-24
- Padding: p-3
- Rounded border

**Button Hierarchy**:
- Primary action: px-4 py-2, rounded-md, font-medium
- Secondary: Border variant with same sizing
- Icon buttons: w-8 h-8, rounded hover background
- Add new: Prominent with plus icon, "Add Checklist Item" text

### Navigation & Modal Components

**Create/Edit Modal**:
- Centered overlay with backdrop blur
- Max width: max-w-lg
- Padding: p-6
- Rounded: rounded-xl
- Form layout with space-y-4
- Footer with Cancel/Save buttons (gap-3)

**Empty State**:
- Centered content with py-12
- Icon (large, 64x64)
- Heading: text-lg font-medium
- Description: text-sm
- Call-to-action button

**Status Messages**:
- Toast notifications: Fixed position top-right
- Auto-dismiss after 3 seconds
- Contains icon + message + dismiss button
- Padding: p-4, rounded-lg

### Data Display Components

**Progress Indicator**:
- Linear progress bar showing completion percentage
- Height: h-2, rounded-full
- Width: Full width of container
- Animate width changes

**Metadata Row**:
- Flex layout with gap-4
- Small text (text-xs)
- Icons paired with text (calendar, user, etc.)

## Icons

**Library**: Heroicons (via CDN)
**Usage**:
- Navigation: Outline style, 20x20px
- Actions: Outline style, 16x16px  
- Status indicators: Solid style, 16x16px
- Empty states: Outline style, 48x48px

**Key Icons Needed**:
- Plus (add items/checklists)
- Check (completed items)
- Pencil (edit)
- Trash (delete)
- ChevronDown/Up (expand/collapse)
- ClipboardList (checklist icon)
- Calendar, User (metadata)

## Animations

Use sparingly for functional feedback only:
- Checkbox check: Quick scale animation (100ms)
- Accordion expand/collapse: Height transition (200ms ease)
- Modal entrance: Fade + slight scale (150ms)
- Toast notifications: Slide in from right (200ms)

## Accessibility

- All interactive elements: min-height h-10 (40px touch target)
- Form inputs: Associated labels with for/id
- Keyboard navigation: Focus visible states on all interactive elements
- ARIA labels: For icon-only buttons
- Skip links: Not needed (embedded context)
- Contrast: Ensure text meets WCAG AA standards

## Responsive Considerations

Since this runs embedded in Trimble Connect:
- Optimize for desktop viewport (1024px+)
- Tablet: Maintain single column, slightly reduced spacing (p-4 instead of p-6)
- Mobile: Stack all elements, full-width buttons, larger touch targets