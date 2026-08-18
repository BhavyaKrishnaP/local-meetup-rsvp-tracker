# Local Meetup RSVP Tracker

A full-stack web application for creating local meetup events, browsing events, and managing RSVPs.

Built with:

- Next.js
- React
- Node.js
- Express.js
- MySQL
- JWT Authentication
- bcrypt
- Docker Compose
- Tailwind CSS

---

## Features

### Authentication

- Login using seeded users
- JWT-based authentication
- Passwords stored using bcrypt hashing
- Protected API routes

### Events

- Browse all meetup events
- View individual event details
- Create new events
- Edit events
- Delete events
- Only the event creator can edit or delete their own event

### RSVP

Users can respond to an event with:

- Going
- Maybe
- Declined

Users can update their RSVP status.

The event details page displays:

- Going count
- Maybe count
- Declined count
- Total attendees
- Attendee names
- Attendee RSVP status

---

## Tech Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- Express.js
- JWT
- bcrypt
- MySQL2

### Database

- MySQL 8.4

### Development / Deployment

- Docker
- Docker Compose

---

## Project Structure

```text
local-meetup-rsvp-tracker/
│
├── docker-compose.yml
├── README.md
│
├── database/
│   └── init.sql
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── app.js
│       └── seed.js
│
└── frontend/
    └── src/
        └── app/
            ├── page.tsx
            ├── login/
            └── events/