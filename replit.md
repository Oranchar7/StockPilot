# Smart Portfolio - Automated Stock Report System

## Overview

Smart Portfolio is a web-based application that generates personalized stock portfolio reports for prospects. Users input their portfolio information (email, stock holdings, risk tolerance) and receive comprehensive analysis reports including technical analysis, fundamental analysis, and personalized portfolio allocation recommendations. The system uses AI-powered stock analysis and automated email delivery to provide professional-grade investment insights in beginner-friendly language.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system and CSS variables
- **State Management**: React Hook Form for form handling, TanStack Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Responsive design optimized for mobile devices with clean, beginner-friendly interface

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with single main endpoint `/api/submit-portfolio`
- **Middleware**: JSON parsing, URL encoding, request logging, and error handling
- **Development**: Hot reloading with Vite integration for development mode

### Data Storage Solutions
- **Database**: PostgreSQL using Neon serverless platform
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Design**: Four main tables:
  - `users`: Basic user authentication (currently unused in main flow)
  - `submissions`: Prospect form data and portfolio information
  - `stockAnalyses`: AI-generated stock analysis results with grades and recommendations
  - `reports`: Generated report content and email delivery status
- **Migration Strategy**: Drizzle Kit for schema migrations

### Authentication and Authorization
- **Current State**: Basic user schema exists but authentication is not implemented in main user flow
- **Session Management**: PostgreSQL session storage configured but not actively used
- **Security**: Environment variable protection for sensitive credentials

### Business Logic Engine
- **Portfolio Allocation Rules**:
  - Conservative: 50% VTAX, 20% S&P 500, 30% stock allocation (max 10% per stock)
  - Moderate: +10% dividend allocation (taken from S&P 500)
  - Aggressive: Remove S&P 500, redistribute to growth and dividend stocks
- **Stock Grading System**: A-F grading based on technical analysis, fundamentals, and market trends
- **AI Analysis**: OpenAI integration for comprehensive stock evaluation and report generation

### Report Generation System
- **Analysis Pipeline**: Stock analysis → Portfolio allocation → Report compilation → Email delivery
- **Content Types**: Technical analysis, fundamental analysis, portfolio recommendations, educational content
- **Personalization**: Risk tolerance-based allocation, main stock focus, beginner-friendly explanations
- **Output Format**: Structured HTML reports with professional styling

## External Dependencies

### AI Services
- **OpenAI API**: GPT-5 model for stock analysis, fundamental analysis, and report content generation
- **Usage**: Technical analysis, market trend evaluation, investment recommendations, and educational content creation

### Database Platform
- **Neon Database**: Serverless PostgreSQL hosting
- **Connection**: HTTP-based connection using `@neondatabase/serverless`
- **Features**: Automatic scaling, connection pooling, and managed backups

### Email Service
- **SendGrid**: Transactional email delivery platform
- **Configuration**: API key-based authentication, HTML and text email support
- **Fallback**: Graceful degradation when API key is not configured (development mode)

### UI Component Library
- **Radix UI**: Headless, accessible React components for complex UI elements
- **Components**: Dialog, Select, Radio Group, Progress, Toast, and 20+ other primitives
- **Customization**: Custom styling with Tailwind CSS and CSS variables

### Development Tools
- **Vite**: Build tool and development server with React plugin
- **TypeScript**: Static type checking across frontend, backend, and shared code
- **ESBuild**: Production bundling for server-side code
- **Replit Integration**: Development banner, error overlay, and cartographer plugins for Replit environment

### Form Handling and Validation
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema validation
- **Integration**: Drizzle-Zod for automatic schema generation from database models

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional CSS class handling
- **nanoid**: Unique ID generation for sessions and tracking