
## About
School Platform is a full-stack web application designed to centralize educational data management for schools, students, and institutional reporting.

## Description
This project combines a **Next.js frontend** and an **Express + MongoDB backend** to provide an admin-oriented system where users can:
- Visualize institutional and student statistics.
- Manage student and school records.
- Explore geolocated school information on maps.
- Access reporting features for decision-making.

## Technologies
- **Frontend:** Next.js 15, React 19, Tailwind CSS, Recharts, Leaflet.
- **Backend:** Node.js, Express, Mongoose, Zod, JWT, bcrypt.
- **Database:** MongoDB.

## Features
- Authentication flow (login and protected routes).
- CRUD operations for students and schools.
- Dashboard with charts and statistics.
- Dynamic filters for educational data.
- Map visualization for school locations.
- Report generation utilities.

## Process
1. **Data source and structure setup** in MongoDB.
2. **Backend API development** for authentication, filters, statistics, students, and schools.
3. **Frontend module development** for dashboards, maps, and admin pages.
4. **Integration and validation** between frontend API routes and backend endpoints.
5. **UI refinement** for usability and responsive behavior.

## How to run the project
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd Escuela-Normal
   ```

2. Install backend dependencies:
   ```bash
   cd Backend
   npm install
   ```

3. Create a `.env` file in `Backend/`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/escuela-normal
   PORT=4000
   ```

4. Start backend server:
   ```bash
   npm run dev
   ```

5. In a new terminal, install and run the frontend:
   ```bash
   cd Frontend
   npm install
   npm run dev
   ```

6. Open the app in your browser:
   - Frontend: `http://localhost:3000`
   - Backend: `http://localhost:4000`

## Preview
Main project sections include:
- Home dashboard with statistics.
- Student management views.
- School management panel.
- Map visualization and geographic filters.
- Reporting modules.

