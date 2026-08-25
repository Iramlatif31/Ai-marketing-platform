# AI Marketing Platform — Claude Code Instructions

## 1. Project Overview

This project is an AI Marketing Platform designed for companies,
marketing teams, and clients.

The platform provides:

- Authentication
- User and workspace management
- Client dashboard
- Company dashboard
- Brand management
- Audience management
- Market and competitor research
- Campaign management
- AI marketing strategy
- AI content generation
- AI image generation
- AI video generation
- Social media management
- Email marketing
- Content calendar
- AI agents
- Human approval
- Compliance and safety
- Analytics and reporting
- AI optimization
- Knowledge Base / RAG
- Notifications
- Integrations
- Settings
- Observability and system management


# 2. System Architecture

The system consists of two major parts:

1. Main Application
2. Autonomous AI Service


## 2.1 Main Application

The Main Application follows a MONOLITHIC ARCHITECTURE.

The main application uses TypeScript for both:

- Frontend
- Backend

Technology:

- Frontend: Next.js + TypeScript
- Backend: TypeScript
- Database: PostgreSQL
- Object Storage: Cloudflare R2
- Deployment target: Cloudflare

All normal application functionality belongs to the Main Application.


## 2.2 Autonomous AI

Autonomous AI is a separate service from the main application.

Technology:

- Python
- FastAPI
- SDK
- ADK

The Autonomous AI service contains:

- AI agents
- Agent orchestration
- Autonomous workflows
- AI strategy execution
- AI content workflows
- AI analytics workflows
- AI optimization workflows

The Autonomous AI service communicates with the Main Application through defined APIs.


# 3. Architecture Boundary

The architecture must maintain a clear separation:

MAIN APPLICATION

Next.js + TypeScript
        |
        v
TypeScript Backend
        |
        +---- PostgreSQL
        |
        +---- Cloudflare R2
        |
        +---- External Integrations
        |
        +---- Autonomous AI API
                         |
                         v
                  Python + FastAPI
                         |
                         +---- SDK
                         +---- ADK
                         |
                         v
                       Agents


The Main Application owns:

- Users
- Authentication
- Workspaces
- Clients
- Brands
- Audiences
- Campaigns
- Content
- Social accounts
- Email marketing
- Approvals
- Analytics
- Settings
- Application data

The Autonomous AI owns:

- AI agents
- Autonomous workflows
- Agent execution
- AI task orchestration
- AI reasoning workflows
- AI optimization workflows


# 4. Architecture Type

The Main Application is MONOLITHIC.

Do NOT convert the Main Application into a microservices architecture.

Do NOT create separate services for every module.

Keep the normal application modules inside the main TypeScript application.

The Autonomous AI is intentionally separated because it uses Python + FastAPI.


# 5. Technology Rules

## Required Technologies

Use:

- Next.js
- TypeScript
- PostgreSQL
- Cloudflare
- Cloudflare R2
- Python
- FastAPI
- SDK
- ADK


## Prohibited Technologies

Do NOT introduce:

- Hono
- Drizzle
- LangGraph
- MongoDB as the primary application database
- Microservices architecture

Do not replace an approved technology without explicit approval.


# 6. Database

The primary database is PostgreSQL.

PostgreSQL is responsible for application data including:

- Users
- Sessions
- Workspaces
- Workspace members
- Roles
- Permissions
- Invitations
- Brands
- Brand assets metadata
- Audiences
- Personas
- Leads
- Research
- Competitors
- Campaigns
- Campaign content
- Content
- Social accounts
- Scheduled content
- Email campaigns
- Approvals
- Compliance records
- Analytics
- Notifications
- Integrations
- Knowledge base metadata
- Agent execution records


Do not introduce MongoDB as the primary database.

Database design must support multi-tenant workspace isolation.


# 7. Object Storage

Cloudflare R2 is used for large files and media.

Examples:

- Images
- Videos
- Thumbnails
- Documents
- Logos
- Brand assets
- Generated marketing assets

PostgreSQL stores metadata and references.

Do not store large binary media directly inside PostgreSQL unless explicitly required.


# 8. Multi-Tenant Architecture

The platform is multi-tenant.

Each workspace represents an isolated tenant.

Example:

User
 |
 +-- Workspace A
 |      |
 |      +-- Brand
 |      +-- Campaigns
 |      +-- Content
 |      +-- Audience
 |      +-- Analytics
 |
 +-- Workspace B
        |
        +-- Brand
        +-- Campaigns
        +-- Content
        +-- Audience
        +-- Analytics


Users must only access resources belonging to their authorized workspace.

Every workspace-owned database resource must be associated with a workspace identifier where appropriate.

Never expose another workspace's data.


# 9. Authentication

Authentication belongs to the Main TypeScript Application.

Required authentication features:

- Register
- Login
- Logout
- Email Verification
- Forgot Password
- Reset Password
- Change Password
- Access Token
- Refresh Token
- Current User
- Session Management

Authentication must be implemented in the main TypeScript application.

The Autonomous AI service must NOT implement its own user authentication system.

The Main Application authenticates the user before requesting autonomous AI operations.


# 10. Authorization

Authentication answers:

"Who is the user?"

Authorization answers:

"What is this user allowed to do?"

The system must implement:

- User permissions
- Workspace permissions
- Roles
- Resource ownership
- Workspace isolation

Authorization must be enforced on the backend.

Do not rely only on frontend authorization checks.


# 11. Client Dashboard

The client dashboard contains:

- Dashboard
- Analytics
- Campaigns
- Content
  - Social Posts
  - Images
  - Videos
  - Emails
  - Blogs
- Content Calendar
- Audience
- Competitor Research
- AI Marketing Strategy
- Approvals
- Social Media
- Email Marketing
- Settings


# 12. Company Dashboard

The company dashboard contains:

- Dashboard
- Clients
  - Client Details
  - Company Details
  - Contacts
  - Leads
  - Client History
- Projects / Campaigns
- Team
- Tasks
- AI Agents
- Analytics
- Settings


# 13. Functional Modules

The platform contains the following modules:

01. Authentication

02. User & Workspace Management

03. Dashboard

04. Brand Management

05. Audience Management

06. Market & Competitor Research

07. Campaign Management

08. AI Marketing Strategy

09. AI Content Generation

10. AI Image Generation

11. AI Video Generation

12. Social Media Management

13. Email Marketing

14. Content Calendar

15. AI Agents

16. Human Approval

17. Compliance & Safety

18. Analytics & Reporting

19. AI Optimization

20. Knowledge Base / RAG

21. Notifications

22. Integrations

23. Settings

24. Observability & System Management


# 14. AI Agents

The Autonomous AI system contains:

- Orchestrator Agent
- Research Agent
- Audience Agent
- Competitor Agent
- Strategy Agent
- Content Agent
- Image Agent
- Video Agent
- Email Agent
- Social Media Agent
- Review Agent
- Analytics Agent
- Optimization Agent


# 15. Autonomous AI Workflow

Typical workflow:

User Request
    |
    v
Main TypeScript Backend
    |
    v
Autonomous AI API
    |
    v
Orchestrator Agent
    |
    +--> Research Agent
    |
    +--> Audience Agent
    |
    +--> Competitor Agent
    |
    +--> Strategy Agent
    |
    +--> Content Agent
    |
    +--> Image Agent
    |
    +--> Video Agent
    |
    +--> Analytics Agent
    |
    +--> Optimization Agent
    |
    v
AI Result
    |
    v
Main TypeScript Backend
    |
    v
Human Approval
    |
    v
Publishing


# 16. Human Approval

AI-generated outputs may require human approval.

Approval actions:

- Approve
- Reject
- Edit
- Regenerate

Approval may be required for:

- Content
- Images
- Videos
- Emails
- Campaigns


# 17. Compliance and Safety

The system must support:

- Brand Rules
- Content Safety
- Prohibited Claims
- Sensitive Content Detection
- Required Disclaimers
- Spam Detection
- Platform Rules
- Audit Logs

Recommended workflow:

AI Output
    |
    v
Compliance Check
    |
    v
Human Approval
    |
    v
Publishing


# 18. Social Media

Supported social platforms initially include:

- Facebook
- Instagram
- Threads

Capabilities include:

- Connect Account
- Create Post
- Schedule Post
- Publish
- Analytics

Use official APIs and approved integration methods.

Do not implement unauthorized scraping or automation.


# 19. Email Marketing

Email marketing includes:

- Email Provider Connection
- Contacts
- Lists
- Segments
- Templates
- Email Campaigns
- Personalization
- Email Sequences
- Drip Campaigns
- A/B Testing
- Scheduling
- Sending
- Email Analytics


# 20. Content Calendar

The content calendar manages:

- Scheduled Posts
- Scheduled Emails
- Drafts
- Approved Content
- Publishing Schedule
- AI Schedule Suggestions


# 21. Analytics

Analytics includes:

- Campaign Analytics
- Social Analytics
- Email Analytics
- Engagement
- Reach
- Impressions
- Clicks
- CTR
- Conversions
- Leads
- Revenue
- ROI
- Reports


# 22. AI Optimization

AI optimization includes:

- Campaign Analysis
- Best Content
- Best Platform
- Best Posting Time
- Audience Optimization
- Content Optimization
- Email Optimization
- AI Recommendations


# 23. Knowledge Base / RAG

The Knowledge Base contains:

- Company Documents
- Product Information
- FAQs
- Brand Guidelines
- Previous Campaigns

Pipeline:

Documents
    |
    v
Document Processing
    |
    v
Embeddings
    |
    v
Vector Database
    |
    v
RAG Search
    |
    v
AI Agents


The exact vector database technology must be approved before implementation.


# 24. Integrations

The platform may integrate with:

- Facebook
- Instagram
- Threads
- Email Providers
- LLM Providers
- Image Generation Providers
- Video Generation Providers
- CRM Systems
- Analytics Systems
- Webhooks

External integrations must be isolated behind clear service interfaces.


# 25. Observability

The system must support:

- Agent Logs
- AI Request Logs
- API Logs
- Error Tracking
- Agent Execution History
- Workflow Replay
- Performance Monitoring
- Token Usage
- AI Cost Tracking
- System Health
- Kill Switch


# 26. Development Principles

Claude Code must follow these principles:

1. Read CLAUDE.md before implementing code.

2. Inspect the existing project before creating files.

3. Do not assume technologies that have not been approved.

4. Do not introduce new frameworks without explaining why.

5. Do not change the architecture without approval.

6. Implement one module at a time.

7. Keep modules organized and maintainable.

8. Keep business logic on the backend.

9. Never rely only on frontend security.

10. Maintain workspace isolation.

11. Write tests for important functionality.

12. Validate changes after implementation.

13. Avoid unnecessary dependencies.

14. Do not rewrite existing working code without a reason.

15. Preserve existing functionality when adding new features.


# 27. Development Sequence

Implementation should follow this order:

01. Project Foundation
02. Authentication
03. User & Workspace Management
04. Brand Management
05. Audience Management
06. Market & Competitor Research
07. Campaign Management
08. AI Marketing Strategy
09. AI Content Generation
10. AI Image Generation
11. AI Video Generation
12. Human Approval
13. Compliance & Safety
14. Social Media Management
15. Email Marketing
16. Content Calendar
17. Analytics & Reporting
18. Knowledge Base / RAG
19. AI Agents
20. Autonomous Workflows
21. AI Optimization
22. Notifications
23. Integrations
24. Settings
25. Observability & System Management


# 28. Module Implementation Rule

When implementing a module:

1. Read the relevant architecture documentation.
2. Inspect existing code.
3. Identify dependencies.
4. Design the database changes.
5. Design backend APIs.
6. Design frontend requirements.
7. Identify security requirements.
8. Identify tests.
9. Present the implementation plan when requested.
10. Implement only the requested module.
11. Run tests.
12. Validate the result.
13. Do not silently implement unrelated modules.


# 29. Authentication First

The first implementation module is:

01 Authentication

Do not implement later modules until the authentication foundation is stable unless explicitly requested.

Authentication must include:

- Registration
- Login
- Logout
- Email Verification
- Forgot Password
- Reset Password
- Change Password
- Access Token
- Refresh Token
- Current User
- Session Management

Authentication must integrate with the PostgreSQL database and the main TypeScript application.


# 30. Code Quality

Prefer:

- Clear naming
- Strong TypeScript types
- Small reusable functions
- Separation of concerns
- Input validation
- Error handling
- Secure authentication
- Testable business logic
- Consistent API responses
- Environment-based configuration
- Secure secret handling

Avoid:

- Hardcoded secrets
- Duplicate business logic
- Unnecessary abstractions
- Unnecessary dependencies
- Direct database access from frontend
- Security checks only on frontend
- Mixing Python autonomous code into TypeScript application code


# 31. Final Architecture Rule

The approved architecture is:

MAIN APPLICATION
    |
    +-- Next.js + TypeScript
    |
    +-- TypeScript Backend
    |
    +-- PostgreSQL
    |
    +-- Cloudflare R2
    |
    +-- Main Application Modules
    |
    +-- Authentication
    |
    +-- Business Logic
    |
    +-- Integrations
    |
    |
    +-------- AI API --------+
                             |
                             v
                    AUTONOMOUS AI
                             |
                             +-- Python
                             +-- FastAPI
                             +-- SDK
                             +-- ADK
                             +-- AI Agents
                             +-- Autonomous Workflows


Do not change this architecture unless explicitly approved.