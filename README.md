# QuickOps Assessment - Render Queue implementation

## Tech Stack
- Next.js
- TypeScript
- PostgreSQL
- Prisma
- Tailwind CSS
- Vitest


## Getting Started

### 1. Clone the repository
```
git clone <repository-url>
cd <project-folder>
```
### 2. Install dependencies
```
npm install
```
### 3.  Configure the database and environment variables

Create a PostgreSQL database named QuickopsDB.

Add the following variables to your .env file:
```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/QuickopsDB"
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/
```
### 4. Run database migrations
```
npx prisma generate
npx prisma migrate dev
```
### 5. Start the application
```
npm run dev
```
Open http://localhost:3000

## Running Tests
```
npm run test:run
```
## API Routes

- GET  /api/agents          - Get all agents
- GET  /api/requests        - Get all requests, including assignment details
- POST /api/requests        - Create a new request
- POST /api/requests/assign - Run the assignment operation

## Design Notes

### Data Model

The application uses three tables:

1. Agent
   - id
   - name
   - capacityPoints

2. AgentSkill
   - id
   - agentId
   - skill

   Stores the skills supported by each agent. An agent can have multiple skills.

3. Request
   - id
   - title
   - priority
   - createdAt
   - skill
   - effortPoints
   - assignedAgentId
   - assignmentReason

- Skills are stored using an enum with the values api, ui, data, and security.
- Priority is stored using value 1,2,3.
- EffortPoints is store using value 1-5.

Assignment logic:
1. Only unassigned requests are processed. 
2. Requests are sorted by priority, creation time, and ID.
3. Eligible agents are selected based on skill and remaining capacity. 
4. The agent with the most remaining capacity after assignment is selected. (Agent ID is used to break ties.)

Possible improvement:
Add more automated tests for request validation and additional assignment edge cases.

## Project Status

- Request creation and queue display implemented.
- Agent and request APIs implemented.
- Priority and assignment filters implemented.
- Assignment logic implemented.
- Four assignment tests passing.
- Database persistence implemented.

Time spent: 4:30 hrs.

AI assistance: AI assistance was not used during development.

Screenshots:
- After Assignment
<img width="1531" height="686" alt="image" src="https://github.com/user-attachments/assets/c7cce804-03d2-44d0-84d8-c24c39ca909d" />

- Before Assignment
<img width="1531" height="682" alt="image" src="https://github.com/user-attachments/assets/fefbfbb2-96b9-4bb8-81dc-43419a5ba638" />
