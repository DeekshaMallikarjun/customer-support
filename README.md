# Branch CS Messaging Web App

A modern, responsive customer support messaging application built with Next.js, Tailwind CSS, Prisma, and MongoDB.

## Features

- **Messaging Interface**: Real-time feel messaging interface for customer support agents.
- **User Management**: List of customers who have sent messages, ordered by the latest interaction.
- **Authentication**: Secure agent login using NextAuth.js.
- **Data Seeding**: Automated import of sample message data from CSV.
- **Responsive Design**: Fully responsive UI built with Tailwind CSS.
- **Production Ready**: Includes error handling, input validation, and Docker support.

## Technical Stack

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS
- **Backend**: Next.js API Routes (RESTful)
- **Database**: MongoDB with Prisma ORM
- **Authentication**: NextAuth.js (Credentials Provider)
- **Validation**: Zod
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB instance (or Docker)
- npm or yarn

### Environment Setup

Create a `.env` file in the root directory:

```env
DATABASE_URL="mongodb://your-mongodb-url"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### Default Login

After seeding, use the following credentials to log in:

- **Email**: `agent@branch.co`
- **Password**: `password123`

### Installation

1. Install dependencies:

   ```bash
   npm install
   ```

2. Generate Prisma client:

   ```bash
   npx prisma generate
   ```

3. Seed the database from CSV:

   ```bash
   npm run db:seed
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

### Using Docker

1. Build and run with Docker Compose:
   ```bash
   docker-compose up --build
   ```

The application will be available at `http://localhost:3000`.

## API Endpoints

- `GET /api/customers`: Fetch all customers with their latest message.
- `GET /api/messages/[customerId]`: Fetch conversation history for a specific customer.
- `POST /api/messages`: Send an agent reply to a customer.

## Project Structure

- `/app`: Next.js App Router pages and API routes.
- `/components`: Reusable UI components.
- `/lib`: Shared utilities (Prisma client).
- `/prisma`: Database schema and seeding scripts.
- `/public`: Static assets including the source CSV data.

## Deployment

The application is containerized and ready for deployment to platforms like Vercel, AWS, or DigitalOcean using the provided `Dockerfile`.
