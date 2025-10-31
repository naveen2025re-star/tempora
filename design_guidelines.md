# Tempora Design Guidelines

## Design Approach

**Primary Inspiration**: Notion's minimal aesthetic with Linear's precision and Todoist's task clarity

**Core Principles**:
- Generous whitespace as a design element, not empty space
- View-adaptive layouts that maintain consistency while optimizing for each context
- Subtle depth through shadows and borders, never harsh dividers
- Content-first hierarchy where tasks and information take center stage
- Smooth, purposeful transitions between the three view modes

---

## Typography System

**Font Families**:
- Primary: Inter or SF Pro Display (clean, readable at all sizes)
- Monospace: JetBrains Mono (for time displays, dates, week numbers)

**Hierarchy**:
- View Headers: text-3xl font-semibold (Monthly/Weekly/Daily titles)
- Month/Week Labels: text-2xl font-medium
- Section Headers: text-lg font-medium
- Task Titles: text-base font-normal
- Metadata (dates, times): text-sm font-medium with monospace
- AI Insights: text-sm font-normal italic
- Helper Text: text-xs font-normal

**Line Height**: Generous spacing (leading-relaxed for task lists, leading-normal for headers)

---

## Layout System

**Spacing Primitives**: Consistent use of Tailwind units 2, 4, 6, 8, 12, 16, 20, 24 for padding/margins

**Container Strategy**:
- App Container: max-w-[1400px] mx-auto (wide enough for monthly grid, focused enough for daily view)
- View-specific widths adapt based on content density
- Full viewport height (h-screen) with internal scrolling per view

**View-Specific Layouts**:

**Monthly View**:
- 7-column calendar grid (grid-cols-7)
- Compact day cells with 4:3 aspect ratio
- Month header with navigation arrows and current month/year
- 4-5 week rows visible without scrolling
- Sidebar (w-80) for monthly goals and quick stats
- Day cells: p-2, min-h-[120px], hover state reveals mini-preview

**Weekly View** (Default Landing):
- 7-column equal-width grid (grid-cols-7)
- Full-height columns with internal scrolling
- Week header showing week number and date range
- Each day column: p-4, accommodates 8-12 tasks comfortably
- Today's column highlighted with subtle border treatment
- Top bar with quick-add input (sticky position)
- Optional time guides (hourly) displayed as subtle horizontal lines

**Daily View**:
- Single-column centered layout (max-w-2xl)
- Spacious task list with py-3 per task
- Morning brief card at top (p-6, rounded-lg, subtle background)
- Tasks grouped by priority/time with clear visual separation (mb-8 between groups)
- Optional timeline sidebar (w-64) for time-blocked view
- Tomorrow preview in collapsed section at bottom
- Generous top/bottom padding (py-12) for breathing room

---

## Component Library

**Navigation Bar** (All Views):
- Fixed top bar (h-16) with view switcher buttons
- Breadcrumb trail: Month > Week 2 > Tuesday
- Quick-add input always accessible (right side)
- View toggle buttons with active state indicator
- Subtle border-b divider

**Task Cards**:
- Rounded corners (rounded-md)
- Padding: px-3 py-2 (compact in monthly/weekly), px-4 py-3 (spacious in daily)
- Checkbox on left (w-5 h-5, rounded-sm)
- Task title with inline edit on click
- Metadata row below: time estimate, tags (text-xs, subtle)
- Hover state: subtle shadow lift
- Drag handle appears on hover (left edge)
- Completed tasks: opacity-60 with strikethrough

**Calendar Day Cells** (Monthly):
- Border: border subtle shade
- Day number: top-left corner (text-sm font-medium)
- Event dots: bottom of cell (h-1.5 w-1.5 rounded-full, max 3 visible)
- Overflow indicator: "+2 more" text (text-xs)
- Today: border-2 with accent treatment
- Hover: background shift, scale transform (1.02)

**Weekly Day Columns**:
- Vertical dividers between days (border-r)
- Day header: date and day name (sticky top)
- Task stack with 2-unit spacing between tasks
- Add task button at column bottom (ghost style, always visible)
- Weekend columns: slightly different background treatment

**AI Insight Cards**:
- Distinct card style: rounded-lg, p-4
- Icon on left (sparkle/brain icon)
- Italic text for AI voice
- Action buttons inline (accept/dismiss)
- Appears contextually in each view (top of daily, sidebar in weekly, floating in monthly)

**Quick-Add Input**:
- Full-width in weekly view (sticky top)
- Rounded input field (rounded-full, px-4 py-2)
- Placeholder adapts to view context
- Auto-complete dropdown for dates/times
- Submit on Enter, suggestions appear below

**Modals/Overlays**:
- Task detail modal: centered (max-w-2xl), backdrop blur
- Date picker: inline popover style (not full modal)
- AI breakdown modal: shows monthly → weekly → daily cascade
- Smooth fade + scale entrance animation

---

## Interaction & Animation

**View Transitions**:
- Zoom animation when switching views (scale and fade)
- 300ms duration with ease-in-out timing
- Maintain spatial context (clicked day expands to fill view)
- Breadcrumb updates smoothly
- Content fades in after view transition completes

**Micro-Interactions**:
- Task completion: checkbox fills, text strikes through, slight fade (200ms)
- Drag and drop: dragged item lifts with shadow, drop zones highlight
- Hover states: subtle background change + shadow (100ms transition)
- Add task: new task slides in from top (150ms)
- AI suggestions: gentle slide-in from side (200ms)

**Keyboard Navigation**:
- Focus indicators: ring-2 with offset
- Tab through tasks maintains visual hierarchy
- Shortcuts (M/W/D/T) trigger instant view switches

---

## View-Adaptive Design Elements

**Density Variation**:
- Monthly: High density, compact cells, overview optimized
- Weekly: Balanced density, readable task titles, planning optimized
- Daily: Low density, spacious layout, focus optimized

**Whitespace Scaling**:
- Monthly: Minimal padding (p-2), tight spacing (gap-1)
- Weekly: Moderate padding (p-4), comfortable spacing (gap-2)
- Daily: Generous padding (p-6), relaxed spacing (gap-4)

**Information Display**:
- Monthly: Show counts and dots, hide details
- Weekly: Show task titles and times, hide descriptions
- Daily: Show full task details, notes, subtasks

**Header Treatments**:
- Monthly: Compact month selector with arrow navigation
- Weekly: Week number + date range + navigation
- Daily: Large date with contextual greeting ("Good morning, it's Tuesday")

---

## Responsive Behavior

**Desktop (lg+)**: All views optimized as described
**Tablet (md)**: Monthly grid scales down (smaller cells), weekly shows 7 columns stacked
**Mobile (base)**: 
- Monthly: Shows week strips instead of full grid
- Weekly: Single-day carousel with swipe
- Daily: Full-width single column (optimal mobile experience)

---

## Accessibility

- All interactive elements have min-height of h-11
- Focus states clearly visible across all views
- Keyboard shortcuts discoverable via tooltip
- Screen reader labels for all icons and actions
- Sufficient contrast ratios throughout
- Drag handles accessible via keyboard (spacebar to pick up)

---

## Special Design Considerations

**Empty States**:
- Welcoming first-time messaging with inline guidance
- Empty day/week shows "Add your first task" with subtle prompt
- AI offers templates for new users

**Overflow Handling**:
- Monthly cells show "+X more" when >3 items
- Weekly columns scroll internally, sticky day header
- Daily view shows all tasks, grouped sections collapsible

**Cross-View Consistency**:
- Task card design consistent across all views (scaled appropriately)
- Navigation breadcrumb always shows current location
- Add task functionality identical in all views
- Color coding/categories maintain meaning across views