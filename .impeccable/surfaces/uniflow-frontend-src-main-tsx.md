---
version: 1
slug: "uniflow-frontend-src-main-tsx"
primary_target: "UniFlow-frontend/src/main.tsx"
related_targets: []
---

# UniFlow mobile WebView

## Scope

Student and teacher learning workflows in the existing React application. Mobile-first WebView for MAX, with responsive desktop behavior. Student is the default demo role; teacher mode is available through profile for prototype review. Use backend role and membership rules as the production access model. Preserve the existing bot account claim/login entry point.

## Mode

Operate.

## Audience and job

Students check today's schedule and closest deadline, then open a course or submit work. Teachers manage a course, review student submissions, and open, inspect, correct, or close attendance. A student should reach the next class and deadline in the first screen; a teacher should reach the active review and attendance queues in one or two taps.

## Proof and scope

Implement the confirmed backend-supported core: profile and group selection, schedule, courses, materials, assignments and checkpoints, variant selection, PDF/DOCX submission, work status and grades, QR attendance with personal history, public/course announcements, and permission-aware group membership. The focused screens are home, schedule, course, assignment submission, teacher review, and attendance. Unsupported exams, events, requests, aggregate course points, global search, and notification behavior stay outside the core and are identified as future work if referenced.

## Constraints and states

Russian interface, small-screen readability, accessible touch targets and contrast, WebView-safe navigation, safe-area inset support, and reduced motion. Show loading, empty, network error with retry, no selected group, no schedule, and role or membership denial. Synthetic frontend data must be visibly labelled as demo data. Role switching is a prototype affordance, not an authorization mechanism.

## Direction contract

### THESIS

Use the familiar learning-app model so students and teachers can act without learning a new navigation language. Refuse ambiguous role boundaries and hidden assignment states.

### OWN-WORLD

Follow the category-standard mobile learning app, with a white and lightly tinted neutral canvas, ink-like navy text, and blue reserved for active navigation and actionable controls. Keep the existing VyatSU blue and restrained gold recognizable in brand details and meaningful highlights. Use a clear workhorse sans, readable type sizes, compact schedule rows, and standard tabs, filters, buttons, and file inputs. Canvas Student, Moodle App, and Google Calendar are craft references for their respective scenarios, not component templates.

### STORY

The student opens UniFlow and sees today's next class, then the nearest due item with its current status. From a course, they choose a task, select a variant if required, attach a PDF or DOCX, and see whether it is submitted, under review, or checked. The teacher switches role, opens a course queue, reviews a file and records a result, or opens attendance and corrects a record. Status and membership explain unavailable actions.

### FIRST VIEWPORT

On a 390 by 844 phone, keep a slim UniFlow header with profile access above a short date and group line. The first large region is today's next class with start time, room, and a direct schedule action; the nearest deadline and its submission state follow immediately. A five-destination bottom bar stays thumb-reachable. Teacher home replaces student priority with pending submissions and active attendance. Do not put news or unsupported summary cards above these tasks.

### FORM

Category standard, selected by the user. Seed reference: seed:f3c38a95ab89d550. Operate, code-led.

### FINISH

unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
