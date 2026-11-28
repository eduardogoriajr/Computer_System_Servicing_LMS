# Learn2BuildIT — Computer System Servicing LMS

> **IT0043 Final Project** — FEU Institute of Technology (FEU Tech Manila)

Learn2BuildIT is a static Learning Management System (LMS) for **Computer System Servicing (CSS)** featuring structured PDF modules, interactive quizzes, hardware labeling, and a browser-based PC building simulator.

## Features

- **User Authentication (`index.html`)** — Register and sign in to access the LMS, with per-user accounts and progress saved in the browser.
- **Learning Modules (`Modules.html`)** — Four Computer System Servicing PDF modules (Modules 1–3 free, Module 4 Premium).
- **Assessments & Exercises (`Exercise.html`)**
  - **Quiz 1 & Quiz 2**: 10-item multiple-choice assessments with instant grading and answer review.
  - **Quiz 3**: 8-item computer hardware labeling assessment.
  - **PC Builder Simulation (`quiz4.html`)**: Drag-and-drop or click-to-place motherboard assembly (CPU, GPU, RAM, Cooler).
- **Learner Profile (`Profile.html`)** — Tracks completion percentage, individual quiz scores, demo Premium upgrade, and progress reset.

## Built With

- **HTML5** — Multi-page semantic structure
- **CSS3** — Responsive Flexbox/Grid layout, CSS custom properties, and Google Fonts (`Space Grotesk`, `IBM Plex Sans`, `IBM Plex Mono`)
- **Vanilla JavaScript (ES6+)** — Quiz grading, PC Builder interaction, auth guard, and toast notifications
- **Browser `localStorage`** — Client-side per-user storage (`learn2buildit_db`) for accounts, membership status, and quiz progress *(demo only)*
- **Vercel** — Static site hosting with automatic deployments from GitHub

## Team

- Eduardo S. Goria Jr.
- Krizelle Joyce T. Toledo
- Christine Nicole V. Torres
- Faith Yleine P. Ortillano
