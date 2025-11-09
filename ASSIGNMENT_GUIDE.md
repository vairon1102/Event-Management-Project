# Hausaufgabe FWE 1.0.2 - Task Guide

## 📋 Assignment Overview

You need to build a **full-stack event management application** that helps users plan and organize events. This is a **30% weighted assignment** worth **200 points total**.

### Key Requirements:
- ⚠️ Must be submitted via GitLab repository
- ⚠️ Repository name: `FWE-WS-25-26-[YOUR_MATRICULATION_NUMBER]`
- ⚠️ Must be **private** and invite reviewers: `@fbi1483` and `@hda10128`
- ⚠️ Code submitted after deadline will **not** be graded
- ⚠️ Minimum **100 points** required to pass (otherwise excluded from course)

---

## 🛠️ Technical Stack Requirements

### Required Technologies:
1. **Backend**: Node.js with TypeScript
2. **Frontend**: React with TypeScript
3. **Database**: PostgreSQL, MySQL, or MongoDB
4. **Docker**: System must run locally via Docker setup
5. **No Frameworks Allowed**: NextJS, Astro, NestJS, Remix, AdonisJS are **forbidden**

### Architecture:
- Separate Backend and Frontend development
- RESTful API design
- TypeScript throughout

---

## 📦 Core Features to Implement

### 1. Events Management (CRUD)
- ✅ Create, Read, Update, Delete events via HTTP API
- **Required fields**: Title, Description, Location, Date, Image
- **Your choice**: Additional properties you want to include
- **Important**: Proper data types and validation

### 2. Tags Management (CRUD)
- ✅ Create, Read, Update, Delete tags via HTTP API
- **Many-to-Many**: Events ↔ Tags relationship
- **Features**:
  - Add/remove tags from events
  - View all events for a specific tag
  - **Color selection**: Each tag must have a color (visible in UI)

### 3. Participants Management (CRUD)
- ✅ Create, Read, Update, Delete participants via HTTP API
- **Many-to-Many**: Participants ↔ Events relationship
- **Features**:
  - Participants managed independently
  - Add/remove participants from events
  - View all events for a specific participant
  - Show past vs. upcoming events for each participant

### 4. Search & Filter Functions
- Search events by name, time range, location
- Combine multiple filters

### 5. UI/UX Requirements
- ✅ Responsive design
- ✅ Modern, functional design (Flexbox/Grid or UI Framework)
- ✅ Clear navigation
- ✅ Intuitive interactions
- ✅ Consistent styling

### 6. Views & Navigation
- **Event List**: Overview of all events
- **Event Detail**: Shows all event info + associated participants
- **Participant List**: Overview of all participants
- **Participant Detail**: Shows participant info + all their events (past/upcoming marked)

### 7. Error Handling & Validation
- ✅ Input validation (required fields, data types)
- ✅ Meaningful error messages (for users and developers)
- ✅ Consistent HTTP status codes
- ✅ Form validation in frontend
- ✅ Protection against XSS, invalid IDs, script injection

### 8. Testing Requirements
- ✅ **Backend**: Automated tests (Unit and/or Integration)
- ✅ **Frontend**: Automated tests (Unit and/or Integration, optionally E2E)
- ✅ **Postman Collection** or similar API testing setup
- ✅ Clear testing instructions in README

### 9. Documentation
- ✅ Comprehensive README.md with:
  - Project structure
  - Installation instructions
  - Usage guide
  - Testing instructions
  - API documentation
  - Technologies used
  - Screenshots/examples

---

## 🎨 Freestyle Feature (20 Points)

**This is mandatory for top grades!**

### Requirements:
- ✅ Must use an **external API** (thematically relevant)
- ✅ Must be **functionally integrated** (not just visual)
- ✅ Must be **fully documented** in README.md

### Ideas:
- Weather API for events
- Maps/Geo-location services
- Calendar synchronization
- Social media integration
- Event categorization APIs
- Or create your own second API

**Resources**: https://github.com/toddmotto/public-apis

---

## 💯 Grading Breakdown (200 Points Total)

| Category | Points | Focus Areas |
|----------|--------|-------------|
| **Documentation & Functionality** | 20 | README quality, setup instructions, examples |
| **Code Quality & Architecture** | 30 | Clean code, TypeScript usage, structure, naming |
| **Core Functionality** | 50 | CRUD operations, relationships, search/filter, UI |
| **Error Handling & Validation** | 20 | Input validation, error messages, HTTP codes |
| **Architecture, Components & Routing** | 20 | REST design, component structure, routing |
| **Search, Filter & Display** | 20 | Search functionality, filter combinations, UI |
| **Tests & Testability** | 20 | Automated tests, test coverage, test docs |
| **Freestyle Feature** | 20 | External API integration, functional value |

---

## 🚀 Getting Started - Step by Step

### Phase 1: Project Setup
1. Create repository structure:
   ```
   fwe-ws-25-26-[MATRICULATION]/
   ├── backend/
   ├── frontend/
   ├── docker-compose.yml
   ├── README.md
   └── .gitignore
   ```

2. Initialize Backend:
   - Set up Node.js + TypeScript
   - Install Express/Fastify
   - Set up database connection
   - Create basic folder structure (controllers, services, models, routes)

3. Initialize Frontend:
   - Set up React + TypeScript
   - Install React Router
   - Set up basic component structure
   - Choose UI framework/library (optional)

4. Docker Setup:
   - Create Dockerfile for backend
   - Create Dockerfile for frontend
   - Create docker-compose.yml with backend, frontend, and database

### Phase 2: Backend Development
1. **Database Schema**:
   - Design tables/collections for Events, Tags, Participants
   - Set up many-to-many relationships

2. **API Endpoints**:
   - Events CRUD: `/api/events` (GET, POST, PUT, DELETE, GET/:id)
   - Tags CRUD: `/api/tags` (GET, POST, PUT, DELETE, GET/:id)
   - Participants CRUD: `/api/participants` (GET, POST, PUT, DELETE, GET/:id)
   - Relationship endpoints: add/remove tags/participants from events

3. **Search & Filter**:
   - Implement search endpoint (e.g., `/api/events/search?q=...&location=...&dateFrom=...&dateTo=...`)

4. **Validation & Error Handling**:
   - Add input validation middleware
   - Proper error responses with HTTP status codes

### Phase 3: Frontend Development
1. **Routing Setup**:
   - `/` - Home/Dashboard
   - `/events` - Event list
   - `/events/:id` - Event detail
   - `/participants` - Participant list
   - `/participants/:id` - Participant detail
   - `/tags` - Tag management

2. **Components**:
   - EventList, EventDetail, EventForm
   - ParticipantList, ParticipantDetail, ParticipantForm
   - TagList, TagForm, TagColorPicker
   - SearchBar, FilterPanel
   - Common: Button, Input, Card, Modal

3. **State Management**:
   - Use React hooks (useState, useEffect, useContext)
   - Or consider Context API / Redux if needed

4. **API Integration**:
   - Create API service functions
   - Handle loading/error states
   - Display user-friendly messages

### Phase 4: Testing
1. **Backend Tests**:
   - Unit tests for services/models
   - Integration tests for API endpoints
   - Create Postman collection

2. **Frontend Tests**:
   - Component tests
   - Integration tests for user flows
   - Optional: E2E tests

### Phase 5: Freestyle Feature
1. Choose external API
2. Implement backend integration
3. Add frontend UI for the feature
4. Document in README

### Phase 6: Documentation & Polish
1. Complete README.md
2. Add screenshots
3. Test full installation process
4. Code cleanup and formatting
5. Final testing

---

## 📝 Important Notes

### ⚠️ What NOT to Include:
- ❌ User accounts, sessions, login (single-user system)
- ❌ `node_modules/` in repository
- ❌ Environment variables or API keys in code
- ❌ Any framework from the forbidden list

### ✅ What You CAN Add:
- ✅ Additional fields/tables that make sense
- ✅ Any helpful libraries for UI/validation
- ✅ Additional relationships between entities

### 📤 Submission Checklist:
- [ ] Repository is private
- [ ] Repository name follows pattern: `FWE-WS-25-26-[MATRICULATION]`
- [ ] Reviewers invited: `@fbi1483` and `@hda10128`
- [ ] README.md is complete and detailed
- [ ] System runs with Docker locally
- [ ] All tests pass
- [ ] Freestyle feature documented
- [ ] No sensitive data in repository
- [ ] If using paid API: Key sent via Discord/Email

---

## 🎯 Next Steps

I'll help you:
1. Set up the initial project structure
2. Configure Docker
3. Implement each feature step by step
4. Write tests
5. Create documentation

Let me know when you're ready to start, or if you want to begin with a specific part!

