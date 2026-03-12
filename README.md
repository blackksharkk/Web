# Gnanamani College of Technology
## AI Academic Intelligence System

A smart classroom assessment and academic analytics platform for students, faculty, and administrators.

![Login](https://via.placeholder.com/800x400/1a73e8/ffffff?text=GCT+Academic+System)

---

## Features

### 🎓 Student Dashboard
- View available quizzes and take them
- Track marks and performance charts
- Monitor attendance percentage
- Upload documents (Aadhar, certificates, photos)

### 👨‍🏫 Faculty Dashboard
- Generate AI-powered quizzes from topics
- View class average scores
- Identify weak students needing attention
- Export student data to CSV/Excel

### 📊 Admin Dashboard
- View total students and faculty count
- Monitor average attendance across departments
- Performance analytics and distribution
- Department-wise summary

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| 🛡️ Admin | admin@gct.edu | admin123 |
| 👨‍🏫 Faculty | faculty@gct.edu | faculty123 |
| 🎓 Student | student@gct.edu | student123 |

---

## Tech Stack

- **Frontend**: React + Vite
- **Backend**: Python FastAPI
- **Database**: MongoDB
- **Charts**: Recharts
- **Icons**: Lucide React

---

## 🚀 Local Setup with Docker

### Prerequisites
- Docker Desktop installed on your Mac/Windows/Linux

### Quick Start

1. **Clone or download the project**
   ```bash
   git clone <repository-url>
   cd gct-academic-system
   ```

2. **Run with Docker Compose**
   ```bash
   docker compose up --build
   ```

3. **Access the application**
   - 🌐 Frontend: http://localhost:3000
   - 💻 Backend API: http://localhost:8001
   - 📚 API Docs: http://localhost:8001/docs

4. **Stop the application**
   ```bash
   docker compose down
   ```

---

## 🛠️ Manual Setup (Without Docker)

### Backend Setup
```bash
cd backend
pip install fastapi uvicorn motor pydantic python-dotenv
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Students
- `GET /api/students` - List all students
- `GET /api/students/{id}` - Get student details
- `GET /api/students/{id}/quizzes` - Get student's quizzes

### Faculty
- `GET /api/faculty` - List all faculty
- `GET /api/analytics/faculty/{id}` - Get faculty analytics

### Quizzes
- `POST /api/quizzes/generate` - Generate quiz from topic
- `GET /api/quizzes` - List all quizzes
- `POST /api/quizzes/submit` - Submit quiz answers

### Documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/{student_id}` - Get documents
- `DELETE /api/documents/{id}` - Delete document

### Analytics
- `GET /api/analytics/admin` - Admin dashboard data
- `GET /api/analytics/student/{id}` - Student analytics

### Export
- `GET /api/export/students` - Export to CSV

---

## Demo Data

The system automatically seeds with:
- **100 Indian students** with realistic names
- **10 faculty members** with Indian names
- **Sample quizzes** on various topics
- **Random attendance** (65-98%)
- **Random quiz scores**

---

## Quiz Topics

- Machine Learning
- Data Structures
- Database Management
- Computer Networks
- Operating Systems
- Python Programming
- Web Development
- Artificial Intelligence

---

## Project Structure

```
gct-academic-system/
├── backend/
│   ├── server.py         # FastAPI application
│   ├── requirements.txt  # Python dependencies
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/        # React pages
│   │   ├── components/   # Shared components
│   │   ├── api.js        # API service
│   │   └── App.jsx       # Main app
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml    # Docker orchestration
└── README.md
```

---

## License

This project is for educational/demonstration purposes only.

---

## Credits

**Gnanamani College of Technology**  
*AI Academic Intelligence System*

Developed for college project demonstration.
