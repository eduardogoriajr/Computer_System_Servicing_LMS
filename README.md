# Learn2BuildIT — Computer System Servicing LMS

> **IT0043 Final Project** — FEU Institute of Technology (FEU Tech Manila)

Learn2BuildIT is a lightweight Learning Management System (LMS) designed to help beginners learn **Computer System Servicing (CSS)** through structured PDF modules, interactive quizzes, component labeling, and a hands-on PC building simulator.

## Features

- **User Authentication (`index.html`)**: Register and log in to access the LMS dashboard, with per-user accounts and progress stored locally.
- **Learning Modules (`Modules.html`)**: Four Computer System Servicing PDF modules (Modules 1–3 free, Module 4 Premium).
- **Assessments & Exercises (`Exercise.html`)**:
  - **Quiz 1 & Quiz 2**: 10-item multiple-choice assessments with instant grading and answer review.
  - **Quiz 3**: 8-item computer hardware labeling assessment.
  - **PC Builder Simulation (`quiz4.html`)**: Drag-and-drop or click-to-place motherboard component assembly (CPU, GPU, RAM, Cooler).
- **Learner Profile (`Profile.html`)**: Tracks overall completion percentage, individual quiz scores, demo Premium upgrade, and progress reset.

## Technologies Used

- **HTML5** — Semantic multi-page structure
- **CSS3** — Responsive layout using Flexbox, CSS Grid, and CSS custom properties
- **Vanilla JavaScript (ES6+)** — Quiz grading, interactive PC builder, auth guard, and toast notifications
- **Browser `localStorage`** — Client-side per-user database (`learn2buildit_db`) for accounts, membership status, and quiz progress *(demo only; no external backend or payment storage)*

## Running Locally

1. Clone the repository and open the folder.
2. Serve the files with any static server (or open `index.html` directly):
   ```bash
   python -m http.server 8080
   ```
3. Visit `http://localhost:8080` and create an account using the **Register** form.

*(Also compatible with **GitHub Pages** directly from the repository root.)*

## Team

- Eduardo S. Goria Jr.
- Krizelle Joyce T. Toledo
- Christine Nicole V. Torres
- Faith Yleine P. Ortillano
