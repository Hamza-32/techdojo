# VR Scene Editor Design

## Goal

Build a deployable full-stack 3D web application for the technical-round assignment. Users can sign up, log in, add 3D objects to a room, drag them around, save their scene, and reload it on the next login.

## Approved Approach

Use a single Next.js application. This keeps frontend, backend routes, session handling, and deployment in one project, which is simpler for a technical-round submission than a separate React and Express setup.

## Architecture

The app uses the Next.js App Router. Client components render the auth form and 3D editor. Route handlers under `app/api` implement signup, login, logout, current-user lookup, and scene persistence.

Persistence is provided through a small store interface. When `MONGODB_URI` is present, the app uses MongoDB. In local development without MongoDB, it falls back to a JSON file under `.data/` so the full login/save/load flow can be tested immediately.

Sessions use an HTTP-only cookie containing a signed session token. Passwords are hashed with Node's `crypto.scrypt`.

## User Experience

Unauthenticated users see a focused login/signup panel. After login, the user lands directly in a 3D room. A compact toolbar contains Add Objects, Save, Reset Camera, and Sign Out.

Add Objects opens a modal with radio choices for Cube, Sphere, Cylinder, and a custom grouped object. Added objects appear at randomized positions. Users drag objects across the floor plane with the mouse. While an object is held, it becomes visually larger/brighter to show interactivity.

## Data Model

Users are stored with `id`, `email`, `passwordHash`, and timestamps.

Scene objects are stored per user with:

- `id`
- `kind`
- `position`
- `rotation`
- `scale`
- `color`

The scene save endpoint replaces the current user's saved scene with the submitted validated object list.

## Error Handling

Auth endpoints return clear 400/401/409 errors for invalid input, bad credentials, and duplicate users. Scene endpoints require a valid session and validate incoming object data before saving.

The client shows inline form errors and save/load status. If the API is unavailable, the editor remains visible but reports the failed action.

## Testing

Unit tests cover validation, password hashing, session signing, and local store persistence. These are the highest-risk backend behaviors and can run without a browser or MongoDB.

Manual browser verification covers signup, login, adding objects, dragging in the 3D canvas, saving, reloading, and signing out.
