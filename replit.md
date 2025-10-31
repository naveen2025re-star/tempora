# Tempora - Minimal Weekly Planner

## Overview

Tempora is a beautifully simple planning application that combines the intuitive feel of pen and paper with AI intelligence. The app provides three natural planning perspectives—Monthly, Weekly, and Daily views—that seamlessly transition between each other. Built with a focus on minimalism and clarity, Tempora follows design principles inspired by Notion's aesthetic, Linear's precision, and Todoist's task clarity.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework Stack:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- TanStack Query (React Query) for server state management and data fetching
- React Router implied through the single-page application structure

**UI Component System:**
- shadcn/ui component library (New York style variant) built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- CSS variables for theme customization supporting light/dark modes
- Custom color system with HSL values for consistent theming across all components

**State Management:**
- React Query handles all server state (tasks, goals, AI suggestions)
- Local React state for UI interactions and view transitions
- No global state management library - leveraging React Query's caching and QueryClient

**Key UI Features:**
- Drag-and-drop functionality using @dnd-kit for task management across days/weeks
- Three distinct view components (MonthlyView, WeeklyView, DailyView) with shared navigation
- Keyboard shortcuts for rapid view switching (M/W/D keys)
- Theme persistence using localStorage with manual dark/light mode toggle
- Focus Mode with Pomodoro timer (25/5/15 min presets + custom durations)
- Optional background focus music using Web Audio API synthesized tones
- Rich text editing for task descriptions using Tiptap (bold, italic, lists, headings)

**Design System:**
- Typography: Inter for general text, JetBrains Mono for dates/times
- Consistent spacing using Tailwind's 2-4-6-8-12-16-20-24 unit system
- Max container width of 1400px for optimal readability
- Generous whitespace and subtle depth through shadows/borders
- Custom border radius values (9px/6px/3px for lg/md/sm)

### Backend Architecture

**Server Framework:**
- Express.js server with TypeScript
- RESTful API design pattern
- Development/production mode handling with environment-specific configurations

**API Structure:**
- `/api/tasks` - CRUD operations for task management, date range filtering
- `/api/goals` - Goal management with monthly organization
- `/api/suggestions` - AI-generated insights and recommendations
- `/api/tasks/parse` - Natural language input parsing endpoint
- `/api/goals/breakdown` - AI-powered goal decomposition
- `/api/focus-sessions` - Focus mode session tracking with Pomodoro timer support

**Storage Layer:**
- Abstracted storage interface (IStorage) allowing multiple implementations
- Current implementation: PostgreSQL database using Drizzle ORM
- Schema defined with Drizzle ORM for type-safe database operations
- Data models: Tasks, Goals, AI Suggestions, Focus Sessions with relationships and metadata

**AI Integration:**
- OpenAI API integration via Replit's AI Integrations service
- GPT-5 model for natural language processing and intelligent suggestions
- Context-aware parsing (considers current view and date)
- Three AI capabilities:
  1. Natural language task parsing with date/priority extraction
  2. View-specific contextual suggestions
  3. Goal breakdown into weekly milestones and daily tasks

**Data Validation:**
- Zod schemas for runtime type validation on all API endpoints
- Drizzle-Zod integration for automatic schema generation from database models
- Request body validation with detailed error reporting

### Data Models

**Tasks:**
- Core fields: title, description, date, completed status
- Metadata: priority (low/medium/high), category, time estimate
- Support for tags array
- Automatic UUID generation and timestamps

**Goals:**
- Monthly-scoped planning items
- Progress tracking (0-100)
- Optional target dates for deadline management
- Description field for detailed context

**AI Suggestions:**
- Type-based categorization (insights, recommendations, breakdowns)
- View context binding (monthly/weekly/daily)
- Accept/dismiss state tracking
- JSON metadata field for extensibility

**Focus Sessions:**
- Pomodoro timer tracking with customizable durations
- Optional task association for focused work sessions
- Music enabled flag for background focus music
- Completion tracking with timestamps
- Session history for productivity insights

### Development Environment

**Build Configuration:**
- TypeScript compilation with strict mode enabled
- Path aliases for clean imports (@/, @shared/, @assets/)
- Separate client and server build processes
- ESM module system throughout

**Development Tools:**
- Vite HMR for instant client-side updates
- Replit-specific plugins (cartographer, dev banner, error overlay)
- Express middleware for request logging and JSON handling
- Development server proxying for API requests

**Code Organization:**
- Monorepo structure with shared types between client/server
- Component co-location pattern (components alongside their UI dependencies)
- Separation of concerns: routing, storage, AI logic, and UI components

## External Dependencies

**Database:**
- PostgreSQL via Drizzle ORM with Neon Database serverless driver
- Full production database with migrations for tasks, goals, AI suggestions, and focus sessions
- Schema evolution via drizzle-kit migrations
- Connection via DATABASE_URL environment variable

**AI Services:**
- OpenAI API accessed through Replit's AI Integrations
- Environment variables: AI_INTEGRATIONS_OPENAI_BASE_URL, AI_INTEGRATIONS_OPENAI_API_KEY
- No direct OpenAI API key required - uses Replit's proxy service
- GPT-5 model for all AI operations

**UI Component Libraries:**
- Radix UI primitives for accessible component foundations (15+ components)
- date-fns for date manipulation and formatting
- Lucide React for icon system
- cmdk for command palette functionality

**Styling:**
- Tailwind CSS v3+ with custom configuration
- PostCSS for CSS processing
- class-variance-authority for variant-based component styling
- clsx and tailwind-merge for conditional class management

**Development Dependencies:**
- TypeScript for static typing
- Vite plugins for Replit integration and development experience
- ESBuild for server-side bundling in production

**Fonts:**
- Google Fonts: Inter (variable) and JetBrains Mono (variable)
- Preconnect optimization for faster font loading