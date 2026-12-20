# Bug & Test Case Tracker

A MERN stack web application for managing software test cases, recording test execution results, and tracking application bugs.

## Project Overview

Bug & Test Case Tracker helps QA teams organize their testing activities in one place. Users can create and manage test cases, report bugs, update their status, and monitor testing progress through a dashboard.

## Features

### Dashboard
- View total test cases and bugs.
- Track passed and failed test cases.
- Monitor open bugs.
- View the overall test pass rate.
- Display recent test case and bug summaries.
- Visualize test execution progress and bug status distribution.

### Test Case Management
- Create, view, update, and delete test cases.
- Record test steps, expected results, and actual results.
- Set test execution status: Not Run, Passed, or Failed.
- Assign test priorities: Low, Medium, or High.
- Search and filter test cases.
- View detailed test case information.

### Bug Management
- Report and manage application bugs.
- Record bug descriptions and reproduction steps.
- Set severity: Low, Medium, High, or Critical.
- Assign priority: Low, Medium, or High.
- Track bug status: Open, In Progress, Resolved, or Closed.
- Search and filter bugs.
- View detailed bug information.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| API Testing | Jest, Supertest |
| Test Database | MongoDB Memory Server |
| Manual API Testing | cURL |
| Code Coverage | Jest Coverage |
| Version Control | Git, GitHub |
| AI Development Assistant | Code0 VS Code Extension |

## Project Structure

```text
bug-test-tracker/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   │   ├── setup.js
│   │   ├── bug.test.js
│   │   └── testCase.test.js
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/KowsikaMuralikrishnan/bug-test-tracker.git
cd bug-test-tracker
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

Configure your own MongoDB connection string:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
```

Do not commit your actual `.env` file or database credentials.

### 3. Start the backend

```bash
npm run dev
```

The backend runs at:

`http://localhost:5001`

### 4. Configure and start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the Vite development URL displayed in the terminal, usually:

`http://localhost:5173`

## API Endpoints

### Test Cases

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/test-cases` | Retrieve all test cases |
| GET | `/api/test-cases/:id` | Retrieve a test case |
| POST | `/api/test-cases` | Create a test case |
| PUT | `/api/test-cases/:id` | Update a test case |
| DELETE | `/api/test-cases/:id` | Delete a test case |

### Bugs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/bugs` | Retrieve all bugs |
| GET | `/api/bugs/:id` | Retrieve a bug |
| POST | `/api/bugs` | Create a bug |
| PUT | `/api/bugs/:id` | Update a bug |
| DELETE | `/api/bugs/:id` | Delete a bug |

## Automated API Testing

Automated backend API testing is implemented using Jest, Supertest, and MongoDB Memory Server.

The test suites cover:

- Test Case API CRUD operations.
- Bug API CRUD operations.
- Retrieval of individual records.
- Invalid MongoDB ID handling.
- Missing record handling.
- Required-field validation.
- Invalid status, priority, and severity values.
- Empty update requests.
- Verification of deleted records.

### Run Automated Tests

From the `server` directory:

```bash
npm test
```

For detailed test results:

```bash
npm test -- --verbose
```

### Generate Code Coverage Report

```bash
npm run test:coverage
```

### Latest Test Results

| Metric | Result |
|---|---:|
| Test suites passed | 2 |
| Total automated tests | 35 |
| Tests passed | 35 |
| Tests failed | 0 |
| Statement coverage | 77.23% |
| Branch coverage | 77.93% |
| Function coverage | 72.41% |
| Line coverage | 78.51% |

The automated tests use an isolated in-memory MongoDB database, keeping test data separate from the application's MongoDB Atlas database.

## Testing and Verification

The following checks were performed during development:

- Verified MongoDB Atlas connectivity.
- Tested Test Case API CRUD operations.
- Tested Bug API CRUD operations.
- Verified partial updates and field preservation.
- Verified invalid IDs and deleted record handling.
- Tested API validation for invalid and missing inputs.
- Executed 35 automated backend API tests successfully.
- Generated and reviewed Jest code coverage reports.
- Tested frontend creation, editing, viewing, and deletion workflows.
- Verified dashboard statistics using saved test case and bug records.
- Successfully generated the production frontend build using `npm run build`.

### Production Build

```bash
cd client
npm run build
```

The production build completed successfully.

## Code0 Development Activities

The Code0 VS Code extension was used as an AI development assistant during implementation.

1. **MongoDB Atlas Integration:** Used Code0 to implement the database connection. Independently verified connectivity using a Node.js connection check.

2. **Test Case API Development:** Used Code0 to generate the Test Case model, controller, and routes. Tested CRUD operations using cURL and identified a partial-update validation issue, which was corrected.

3. **Bug Management API:** Used Code0 to implement the Bug model, controller, and routes. Independently verified create, retrieve, update, and delete operations.

4. **Frontend Development:** Used Code0 to assist with API integration, dashboard implementation, and frontend components. Manually verified the application workflows in the browser.

5. **Integration and Build Verification:** Reviewed and corrected implementation issues and independently verified dashboard statistics and the successful Vite production build.

## Known Limitations

- The application currently uses a local development configuration.
- Authentication and role-based access control are not implemented.
- Automated frontend test suites are not included.
- Automated backend tests currently focus on API functionality and validation; some error-handling branches remain uncovered.

## Future Enhancements

- User authentication and role-based access.
- Automated test execution.
- Export test reports.
- Advanced dashboard analytics.
- Deployment to a cloud hosting platform.

## Author

**Kowsika Muralikrishnan**

GitHub: https://github.com/KowsikaMuralikrishnan

## Repository

https://github.com/KowsikaMuralikrishnan/bug-test-tracker

## Live Demo

Frontend: https://bug-test-tracker.vercel.app
## Live Demo

Frontend: https://bug-test-tracker.vercel.app

Backend API:
- Test Cases: https://bug-test-tracker-api.onrender.com/api/test-cases
- Bugs: https://bug-test-tracker-api.onrender.com/api/bugs
