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
DATABASE_URL="mongodb://localhost:27017/branch"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
AGENT_EMAIL="agent@branch.co"
AGENT_PASSWORD="password123"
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
   npm run prisma:generate
   ```

3. Seed the database from CSV:

   ```bash
   npm run prisma:seed
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

### Using Docker

   ```bash
   docker-compose up --build -d
   ```
