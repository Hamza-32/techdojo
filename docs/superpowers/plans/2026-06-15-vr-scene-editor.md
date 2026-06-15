# VR Scene Editor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js 3D scene editor with session auth and scene save/load persistence.

**Architecture:** A single Next.js App Router project serves the UI and API. Backend logic is split into validation, password/session utilities, and a storage adapter that uses MongoDB when configured or a local JSON file in development.

**Tech Stack:** Next.js, React, TypeScript, Three.js, React Three Fiber, MongoDB driver, Vitest.

---

## File Structure

- `package.json`: scripts and dependencies.
- `app/`: Next.js routes, layout, page, API route handlers, and global styles.
- `components/`: auth panel, editor shell, modal, toolbar, and Three.js scene.
- `lib/`: pure validation/auth/session/storage logic.
- `tests/`: unit tests for pure backend behavior.
- `.env.example`: deployment configuration reference.

## Tasks

### Task 1: Project Scaffold

- [ ] Create package metadata, TypeScript config, Next config, Vitest config, and app shell.
- [ ] Add `.env.example` and keep secrets out of git.
- [ ] Install dependencies.

### Task 2: Test-First Backend Core

- [ ] Write failing tests for email/password validation, scene object validation, password verify, session verify, and local store round trips.
- [ ] Run the tests and confirm they fail because the modules do not exist yet.
- [ ] Implement the minimal `lib/` modules to pass.
- [ ] Re-run tests and keep them green.

### Task 3: API Routes

- [ ] Implement signup, login, logout, and current-user endpoints using the tested auth/session/store helpers.
- [ ] Implement scene GET and PUT endpoints using the tested validation/store helpers.
- [ ] Keep responses small and explicit.

### Task 4: Client App

- [ ] Implement the auth panel with login/signup mode switching and inline errors.
- [ ] Implement the editor shell with toolbar, add-object modal, save/load status, and sign out.
- [ ] Implement the React Three Fiber scene with draggable objects, a floor grid, lighting, camera controls, and active-object feedback.

### Task 5: Verification

- [ ] Run unit tests.
- [ ] Run production build.
- [ ] Start the dev server.
- [ ] Use the in-app browser to verify signup, login, add object, drag object, save, reload, and logout.
