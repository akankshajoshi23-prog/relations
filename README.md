# MongoDB Relations Demo

A React + Express + MongoDB project demonstrating:

- **One-to-Many**: One Department → Many Employees (via `departmentId` foreign key)
- **Many-to-Many**: Employees ↔ Projects (via `projectIds` array of refs)

## Prerequisites

- Node.js installed
- MongoDB running locally on `mongodb://localhost:27017`

## Project Structure

```
relations-demo/
├── server/          ← Express + Mongoose backend
│   ├── models/
│   │   ├── Department.js
│   │   ├── Employee.js     ← has departmentId + projectIds[]
│   │   └── Project.js
│   ├── routes/
│   │   ├── departments.js
│   │   ├── employees.js
│   │   └── projects.js
│   ├── index.js
│   ├── .env
│   └── package.json
└── client/          ← React + Vite frontend
    ├── src/
    │   ├── pages/
    │   │   ├── Departments.jsx  ← One-to-Many demo
    │   │   ├── Employees.jsx    ← Both relationships
    │   │   └── Projects.jsx     ← Many-to-Many demo
    │   ├── App.jsx
    │   ├── api.js
    │   └── index.css
    └── package.json
```

## How to Run

### Terminal 1 — Backend

```bash
cd server
npm install
npm start
```

Server runs on http://localhost:5000

### Terminal 2 — Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on http://localhost:5173

## Relationship Design

### One-to-Many (Department → Employees)

Each Employee stores a single `departmentId` referencing its parent Department.

```js
// Employee document
{
  name: "Alice",
  role: "Engineer",
  departmentId: ObjectId("dept_id_here"),  // ← FK to Department
  projectIds: [...]
}
```

Query all employees in a department:
```js
Employee.find({ departmentId: deptId }).populate('departmentId')
```

### Many-to-Many (Employees ↔ Projects)

Each Employee stores an array of `projectIds`. A Project can appear in many employees' arrays.

```js
// Employee document
{
  name: "Alice",
  projectIds: [
    ObjectId("proj1"),
    ObjectId("proj2")
  ]
}
```

Assign a project:
```js
Employee.findByIdAndUpdate(empId, { $addToSet: { projectIds: projId } })
```

Remove a project:
```js
Employee.findByIdAndUpdate(empId, { $pull: { projectIds: projId } })
```

Find all employees on a project:
```js
Employee.find({ projectIds: projectId }).populate('departmentId')
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/departments | Get all departments |
| POST | /api/departments | Create department |
| PUT | /api/departments/:id | Update department |
| DELETE | /api/departments/:id | Delete department |
| GET | /api/departments/:id/employees | Get dept with its employees |
| GET | /api/employees | Get all employees (populated) |
| POST | /api/employees | Create employee |
| PUT | /api/employees/:id | Update employee |
| DELETE | /api/employees/:id | Delete employee |
| POST | /api/employees/:id/assign-project | Add project to employee |
| POST | /api/employees/:id/remove-project | Remove project from employee |
| GET | /api/projects | Get all projects |
| POST | /api/projects | Create project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| GET | /api/projects/:id/employees | Get project with its employees |
