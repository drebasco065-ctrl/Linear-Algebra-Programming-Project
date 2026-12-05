# SPAS — Student Performance Analysis System

A browser-based project prototype for the MATH 018 Linear Algebra project.

## What is included
- Student record management (add, edit, delete, search)
- Subject management with percentage weights
- Grade matrix entry and validation
- Weighted grade calculation and ranking
- Subject averages and class summary
- CSV report export
- C source code for core matrix operations

## Run the current web prototype
1. Extract the `SPAS` folder.
2. Open `index.html` in Google Chrome or another modern browser.
3. Start by adding students, then subjects, then grades.
4. Data is stored in that browser's Local Storage.

No installation is required to preview the current web prototype.

## Test the C engine (Windows with GCC)
Open Command Prompt in the SPAS folder and run:

```bash
gcc c-engine/main.c c-engine/matrix.c -o spas_test.exe
.\spas_test.exe
```

Expected weighted results for the built-in sample:
- Student 1: 1.725
- Student 2: 1.450
- Student 3: 1.925

## Important development note
The current browser interface calculates its live preview using JavaScript so the prototype can run immediately in a browser. The C matrix engine is included as source and can be compiled/tested separately. For the final submission, the team should integrate the C engine into the browser using Emscripten/WebAssembly and verify that the browser calls the C functions. Do not claim that the web UI already runs the C engine until that integration is completed.

## Mathematical model
Let A be the student-by-subject grade matrix and W be the subject-weight column vector.

- Student simple average: average of the grades in one row of A.
- Subject average: average of the grades in one column of A.
- Weighted grades: R = A × W.

The weights must sum to 1 (100%). The example weights in the C test are sample values only; confirm actual subject weights with the instructor.

## Data and limitations
- Data is saved only in the current browser on the current device.
- Clearing browser data may remove saved records. Export reports regularly.
- Blank grades are treated as missing. A student is included in weighted ranking only when every configured subject has a grade.
- The 1.00–5.00 scale with 0.25 steps is a configurable prototype assumption, not confirmation of every official grading rule.
- This is a prototype, not a production student information system.
