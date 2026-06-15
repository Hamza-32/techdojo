# VR Scene Editor

A full-stack 3D web application for the Summer 2026 technical-round assignment.

## Features

- Email/password signup and login
- HTTP-only signed session cookie
- 3D room editor with cubes, spheres, cylinders, and a custom grouped object
- Random object placement
- Mouse drag movement across the floor plane
- Visual active-object feedback while dragging
- Save/load scene objects per user
- MongoDB persistence when configured
- Local JSON persistence for quick development without MongoDB

## Tech Stack

- Next.js App Router
- React
- Three.js
- React Three Fiber
- MongoDB driver
- Vitest

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Without `MONGODB_URI`, the app stores local development data in `.data/db.json`.

## Environment Variables

Copy `.env.example` to `.env.local` and set:

```bash
SESSION_SECRET="a-long-random-secret"
MONGODB_URI="your-mongodb-connection-string"
MONGODB_DB="vr_scene_editor"
```

## Deployment

Deploy the app to Vercel and configure the same environment variables. MongoDB Atlas is recommended for the live demo because Vercel's filesystem is not persistent.

## Challenges

The main challenge is combining browser-based 3D dragging with normal web app persistence. The drag behavior uses the pointer ray from React Three Fiber and intersects it with the floor plane, then saves the resulting object transforms through the API.

Another challenge is making the app easy to run locally without blocking on MongoDB setup. The storage layer uses MongoDB in production but falls back to a local JSON file during development.

## New Knowledge

This project reinforces React Three Fiber pointer events, signed cookie sessions in Next.js route handlers, and swapping storage adapters behind a small interface.

## AI Usage

AI assistance was used for reading the assignment, planning the architecture, generating implementation drafts, and checking tests/build output. The app code and verification were run locally before delivery.

## Completion Estimate

Estimated completion: 90%.

Remaining production polish would include stricter end-to-end tests, richer GLB model loading, and hosted demo configuration.
