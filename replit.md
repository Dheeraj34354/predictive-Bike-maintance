# Overview

BikeFleet Pro is a comprehensive fleet management dashboard for bike-sharing systems that provides real-time monitoring, predictive maintenance, and crew management capabilities. The application combines IoT telemetry data with machine learning predictions to optimize fleet operations and minimize downtime through proactive maintenance scheduling.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React and TypeScript, using Vite as the build tool. The application follows a component-based architecture with:

- **UI Framework**: Shadcn/ui components built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

The dashboard is organized into modular components including KPI cards, fleet maps, risk analysis panels, maintenance task management, and crew status monitoring.

## Backend Architecture
The backend uses Express.js with TypeScript in ESM format:

- **API Design**: RESTful endpoints organized by domain (bikes, crew, tasks, predictions)
- **Database Layer**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Request Handling**: Express middleware for JSON parsing, request logging, and error handling
- **Development Setup**: Vite middleware integration for hot module replacement in development

The storage layer abstracts database operations through a comprehensive interface covering all entity management.

## Data Storage Solutions
PostgreSQL database with Drizzle ORM providing:

- **Schema Definition**: Strongly typed schema with enums for status fields and relationships
- **Entity Management**: Tables for bikes, maintenance crews, tasks, component predictions, and maintenance history
- **Data Integrity**: Foreign key relationships and enum constraints for data validation
- **Migration System**: Drizzle Kit for database schema migrations and version control

## Authentication and Authorization
Currently uses a basic user system with username/password authentication. The schema includes a users table, but the implementation appears to be prepared for future enhancement with session management and role-based access control.

## Predictive Maintenance System
The application implements a sophisticated predictive maintenance framework:

- **Component Monitoring**: Tracks various bike components (brakes, tires, chains, batteries, gears, lights)
- **Risk Assessment**: Uses telemetry data to calculate risk scores and failure predictions
- **Task Automation**: Automatically generates maintenance tasks based on risk thresholds
- **Crew Optimization**: Assigns tasks to available maintenance crews with route optimization capabilities

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **WebSocket Support**: Real-time database connections for live updates

## UI and Styling
- **Radix UI**: Headless component primitives for accessibility-first UI development
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library for consistent iconography
- **Font Awesome**: Additional icon set for specialized symbols

## Development Tools
- **Vite**: Fast build tool with HMR and development server
- **TypeScript**: Type safety across the entire application stack
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment plugins for Replit compatibility

## Data Management
- **TanStack React Query**: Server state management with caching and synchronization
- **React Hook Form**: Performant form handling with minimal re-renders
- **Zod**: Schema validation for runtime type checking
- **Date-fns**: Date manipulation and formatting utilities

## Potential Future Integrations
The architecture supports future integration with:
- IoT telemetry systems for real-time bike monitoring
- Mapping services for enhanced fleet visualization
- Route optimization services for maintenance crew dispatch
- Analytics platforms for advanced reporting and insights