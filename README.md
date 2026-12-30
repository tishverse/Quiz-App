# Quiz App 🎯

A full-stack quiz application built using **React.js, Django, and Django REST Framework**.

The application allows users to register, log in, attempt multiple-choice quizzes, track their performance, and compare their scores with other users.

## Features

- User registration and login
- JWT-based authentication
- Random MCQ questions
- Three difficulty levels: Easy, Medium, and Hard
- Timer for each quiz
- Automatic score calculation
- Correct and incorrect answer tracking
- Dashboard with quiz statistics
- Leaderboard to compare scores
- Quiz history to view previous attempts

## Technologies Used

**Frontend**
- React.js
- Vite
- Tailwind CSS

**Backend**
- Python
- Django
- Django REST Framework

**Other Tools**
- Simple JWT
- SQLite
- Postman
- Git and GitHub

## Project Structure

```text
quiz-app/
│
├── backend/
│   ├── manage.py
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## Run the Project Locally

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/quiz-app.git
cd quiz-app
```

### 2. Start the Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment.

**Windows PowerShell:**
```powershell
.\venv\Scripts\Activate.ps1
```

Install the required packages:

```bash
pip install -r requirements.txt
```

Run database migrations:

```bash
python manage.py migrate
```

Start the Django server:

```bash
python manage.py runserver
```

### 3. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

**Developed as a full-stack project to learn and practice frontend development, backend development, API integration, and authentication.**