# School Learners Information System (LIS)

A full-stack web application for managing school learners, academics, grades, and attendance.

---

## Project Structure

```
├── lis_backend/          # Django REST Framework backend
│   ├── lis_backend/      # Django project config (settings, urls)
│   ├── learners/         # Learner profiles API
│   ├── academics/        # Subjects, Sections, Enrollment API
│   ├── grades/           # Grades API
│   ├── attendance/       # Attendance tracking API
│   ├── manage.py
│   └── requirements.txt
│
└── lis_frontend/         # React (Vite) frontend
    ├── src/
    │   ├── api/          # Axios service layer
    │   ├── components/   # Layout, Modal, utils
    │   └── pages/        # Dashboard, Learners, Academics, Grades, Attendance
    ├── package.json
    └── vite.config.js
```

---

## Setup & Running

### Backend Setup

1. **Create a virtual environment:**
   ```bash
   cd lis_backend
   python -m venv venv
   venv\Scripts\activate        # Windows
   # source venv/bin/activate   # macOS/Linux
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

4. **Create admin superuser (optional):**
   ```bash
   python manage.py createsuperuser
   ```

5. **Start the development server:**
   ```bash
   python manage.py runserver
   ```
   API available at: `http://localhost:8000/api/`

---

### Frontend Setup

1. **Install dependencies:**
   ```bash
   cd lis_frontend
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   App available at: `http://localhost:5173`

---

## API Endpoints

| Resource     | Base URL                        |
|-------------|----------------------------------|
| Learners     | `/api/learners/`                |
| Subjects     | `/api/academics/subjects/`      |
| Sections     | `/api/academics/sections/`      |
| Enrollments  | `/api/academics/enrollments/`   |
| Grades       | `/api/grades/`                  |
| Attendance   | `/api/attendance/`              |
| Admin        | `/admin/`                       |

---

## Features

- 🎓 **Learners** — Add, edit, delete learner profiles with grade level, section, guardian info
- 📚 **Academics** — Manage subjects, class sections, and enrollment records
- 📝 **Grades** — Record quarterly grades (Q1–Q4); auto-computes Passed/Failed at 75
- 📅 **Attendance** — Daily attendance tracking with Present/Absent/Late/Excused statuses
- 📊 **Dashboard** — Real-time overview of learner stats, grade summary, and today's attendance
