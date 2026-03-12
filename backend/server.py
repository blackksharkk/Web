from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
import random
import base64
import io
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'gct_academic_system')]

# Create the main app
app = FastAPI(title="GCT AI Academic Intelligence System")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Helper function to serialize MongoDB documents
def serialize_doc(doc):
    """Convert MongoDB document to JSON-serializable dict"""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(d) for d in doc]
    if isinstance(doc, dict):
        result = {}
        for key, value in doc.items():
            if key == '_id':
                result['_id'] = str(value) if value else None
            elif isinstance(value, ObjectId):
                result[key] = str(value)
            elif isinstance(value, datetime):
                result[key] = value.isoformat()
            elif isinstance(value, list):
                result[key] = serialize_doc(value)
            elif isinstance(value, dict):
                result[key] = serialize_doc(value)
            else:
                result[key] = value
        return result
    if isinstance(doc, ObjectId):
        return str(doc)
    if isinstance(doc, datetime):
        return doc.isoformat()
    return doc

# ============= MODELS =============

class LoginRequest(BaseModel):
    email: str
    password: str

class QuizGenerateRequest(BaseModel):
    topic: str
    department: str
    num_questions: int = 5

class QuizSubmitRequest(BaseModel):
    quiz_id: str
    student_id: str
    answers: List[int]

class DocumentUploadRequest(BaseModel):
    student_id: str
    filename: str
    doc_type: str
    file_data: str

# ============= QUIZ QUESTION TEMPLATES =============

QUIZ_TEMPLATES = {
    "Machine Learning": [
        {"question": "What is the primary goal of supervised learning?", "options": ["To find patterns in unlabeled data", "To learn from labeled training data", "To maximize reward signals", "To compress data"], "correct": 1},
        {"question": "Which algorithm is commonly used for classification tasks?", "options": ["Linear Regression", "K-Means Clustering", "Decision Tree", "PCA"], "correct": 2},
        {"question": "What does 'overfitting' mean in machine learning?", "options": ["Model performs well on all data", "Model is too simple", "Model memorizes training data but fails on new data", "Model trains too slowly"], "correct": 2},
        {"question": "What is a neural network's activation function used for?", "options": ["To store weights", "To introduce non-linearity", "To reduce data size", "To speed up training"], "correct": 1},
        {"question": "Which metric is commonly used for regression problems?", "options": ["Accuracy", "F1 Score", "Mean Squared Error", "Precision"], "correct": 2},
        {"question": "What is cross-validation used for?", "options": ["To train faster", "To evaluate model performance", "To reduce features", "To increase data size"], "correct": 1},
        {"question": "Which of these is an unsupervised learning algorithm?", "options": ["Logistic Regression", "Random Forest", "K-Means", "SVM"], "correct": 2}
    ],
    "Data Structures": [
        {"question": "What is the time complexity of searching in a balanced BST?", "options": ["O(1)", "O(n)", "O(log n)", "O(n log n)"], "correct": 2},
        {"question": "Which data structure uses LIFO principle?", "options": ["Queue", "Stack", "Array", "Linked List"], "correct": 1},
        {"question": "What is the space complexity of a recursive Fibonacci function?", "options": ["O(1)", "O(n)", "O(log n)", "O(2^n)"], "correct": 1},
        {"question": "Which data structure is best for implementing a priority queue?", "options": ["Array", "Linked List", "Heap", "Stack"], "correct": 2},
        {"question": "What is the worst-case time complexity of QuickSort?", "options": ["O(n)", "O(n log n)", "O(n^2)", "O(log n)"], "correct": 2},
        {"question": "In a hash table, what is used to handle collisions?", "options": ["Binary search", "Chaining or Open Addressing", "Recursion", "Sorting"], "correct": 1},
        {"question": "What is the main advantage of a linked list over an array?", "options": ["Faster access", "Dynamic size", "Less memory", "Faster search"], "correct": 1}
    ],
    "Database Management": [
        {"question": "What does SQL stand for?", "options": ["Simple Query Language", "Structured Query Language", "System Query Language", "Standard Query Language"], "correct": 1},
        {"question": "Which normal form eliminates transitive dependencies?", "options": ["1NF", "2NF", "3NF", "BCNF"], "correct": 2},
        {"question": "What is a primary key?", "options": ["Any column in a table", "A unique identifier for each row", "A foreign key reference", "An index"], "correct": 1},
        {"question": "Which JOIN returns all rows from both tables?", "options": ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"], "correct": 3},
        {"question": "What is ACID in database transactions?", "options": ["A programming language", "Properties ensuring reliable transactions", "A type of database", "A query optimizer"], "correct": 1},
        {"question": "What does indexing improve in a database?", "options": ["Storage space", "Query performance", "Data integrity", "Security"], "correct": 1},
        {"question": "Which command is used to remove all rows from a table?", "options": ["DELETE", "DROP", "TRUNCATE", "REMOVE"], "correct": 2}
    ],
    "Computer Networks": [
        {"question": "Which layer of OSI model handles routing?", "options": ["Physical", "Data Link", "Network", "Transport"], "correct": 2},
        {"question": "What protocol is used for secure web browsing?", "options": ["HTTP", "FTP", "HTTPS", "SMTP"], "correct": 2},
        {"question": "What is the purpose of DNS?", "options": ["To encrypt data", "To translate domain names to IP addresses", "To route packets", "To compress files"], "correct": 1},
        {"question": "Which protocol is connection-oriented?", "options": ["UDP", "TCP", "ICMP", "ARP"], "correct": 1},
        {"question": "What is the default port for HTTP?", "options": ["21", "22", "80", "443"], "correct": 2},
        {"question": "What does IP stand for?", "options": ["Internet Protocol", "Internal Process", "Information Path", "Input Protocol"], "correct": 0},
        {"question": "Which device operates at the Data Link layer?", "options": ["Router", "Switch", "Hub", "Repeater"], "correct": 1}
    ],
    "Operating Systems": [
        {"question": "What is a process in an operating system?", "options": ["A file on disk", "A program in execution", "A hardware component", "A user account"], "correct": 1},
        {"question": "Which scheduling algorithm is non-preemptive?", "options": ["Round Robin", "SRTF", "FCFS", "Priority Scheduling"], "correct": 2},
        {"question": "What is virtual memory?", "options": ["RAM", "A technique to extend physical memory using disk", "Cache memory", "ROM"], "correct": 1},
        {"question": "What causes a deadlock?", "options": ["Too much memory", "Circular wait among processes", "Fast CPU", "Large files"], "correct": 1},
        {"question": "What is the purpose of a semaphore?", "options": ["File management", "Process synchronization", "Memory allocation", "Network communication"], "correct": 1},
        {"question": "Which memory allocation strategy suffers from external fragmentation?", "options": ["Paging", "Segmentation", "Virtual Memory", "Cache"], "correct": 1},
        {"question": "What is thrashing?", "options": ["Fast execution", "Excessive paging reducing performance", "Memory leak", "CPU overheating"], "correct": 1}
    ],
    "Python Programming": [
        {"question": "What is the output of print(type([]))?", "options": ["<class 'tuple'>", "<class 'list'>", "<class 'dict'>", "<class 'set'>"], "correct": 1},
        {"question": "Which keyword is used to define a function in Python?", "options": ["function", "func", "def", "define"], "correct": 2},
        {"question": "What is a Python decorator?", "options": ["A comment", "A function that modifies another function", "A variable type", "An import statement"], "correct": 1},
        {"question": "What does 'pip' stand for?", "options": ["Python Install Package", "Pip Installs Packages", "Package In Python", "Python Interface Program"], "correct": 1},
        {"question": "Which of these is immutable in Python?", "options": ["List", "Dictionary", "Tuple", "Set"], "correct": 2},
        {"question": "What is the purpose of __init__ method?", "options": ["To delete an object", "To initialize an object", "To print an object", "To copy an object"], "correct": 1},
        {"question": "How do you handle exceptions in Python?", "options": ["if-else", "try-except", "for-while", "switch-case"], "correct": 1}
    ],
    "Web Development": [
        {"question": "What does HTML stand for?", "options": ["Hyper Text Markup Language", "High Tech Modern Language", "Hyper Transfer Markup Language", "Home Tool Markup Language"], "correct": 0},
        {"question": "Which CSS property is used to change text color?", "options": ["font-color", "text-color", "color", "background-color"], "correct": 2},
        {"question": "What is the purpose of JavaScript?", "options": ["Styling web pages", "Adding interactivity to web pages", "Creating databases", "Server configuration"], "correct": 1},
        {"question": "Which HTTP method is used to submit form data?", "options": ["GET", "POST", "PUT", "DELETE"], "correct": 1},
        {"question": "What is React?", "options": ["A database", "A JavaScript library for building UIs", "A CSS framework", "A server"], "correct": 1},
        {"question": "What does API stand for?", "options": ["Application Programming Interface", "Advanced Program Integration", "Automated Process Interface", "Application Process Integration"], "correct": 0},
        {"question": "Which is a NoSQL database?", "options": ["MySQL", "PostgreSQL", "MongoDB", "Oracle"], "correct": 2}
    ],
    "Artificial Intelligence": [
        {"question": "What is the Turing Test used for?", "options": ["Testing software bugs", "Measuring machine intelligence", "Checking network speed", "Validating databases"], "correct": 1},
        {"question": "Which search algorithm is guaranteed to find the shortest path?", "options": ["DFS", "BFS", "Random Search", "Hill Climbing"], "correct": 1},
        {"question": "What is a heuristic in AI?", "options": ["An exact solution", "A rule of thumb for problem solving", "A type of neural network", "A database query"], "correct": 1},
        {"question": "What does NLP stand for?", "options": ["New Language Processing", "Natural Language Processing", "Network Layer Protocol", "Neural Learning Process"], "correct": 1},
        {"question": "Which is an example of a knowledge representation?", "options": ["Binary code", "Semantic networks", "Machine code", "Assembly language"], "correct": 1},
        {"question": "What is reinforcement learning?", "options": ["Learning from labeled data", "Learning through rewards and penalties", "Learning by memorization", "Learning from images"], "correct": 1},
        {"question": "What is an expert system?", "options": ["A very fast computer", "A system that mimics human expert decisions", "A search engine", "A database system"], "correct": 1}
    ]
}

DEFAULT_TEMPLATE = [
    {"question": "What is the fundamental concept in this subject?", "options": ["Basic principles", "Advanced theory", "Practical application", "Historical background"], "correct": 0},
    {"question": "Which approach is most effective for learning this topic?", "options": ["Memorization only", "Practice and understanding", "Reading only", "Watching videos only"], "correct": 1},
    {"question": "What is the importance of this subject in the real world?", "options": ["No practical use", "Limited applications", "Wide range of applications", "Only theoretical"], "correct": 2},
    {"question": "How does this topic relate to other subjects?", "options": ["Completely isolated", "Interconnected with many fields", "Only related to one field", "No relation"], "correct": 1},
    {"question": "What skill is most important for mastering this subject?", "options": ["Critical thinking", "Memorization", "Speed reading", "Guessing"], "correct": 0}
]

# ============= INDIAN NAMES DATA =============

INDIAN_BOY_NAMES = ["Aarav", "Arjun", "Rohan", "Rahul", "Vikram", "Aditya", "Karthik", "Sanjay", "Ankit", "Pranav",
    "Suresh", "Ramesh", "Ganesh", "Mahesh", "Rajesh", "Vivek", "Nikhil", "Akash", "Deepak", "Ravi",
    "Krishna", "Siddharth", "Varun", "Amit", "Ajay", "Vijay", "Mohan", "Gopal", "Hari", "Shyam",
    "Manish", "Arun", "Sachin", "Ashwin", "Naveen", "Saurabh", "Tarun", "Vishal", "Harsh", "Gaurav",
    "Rohit", "Kunal", "Tushar", "Dhruv", "Ishaan", "Kabir", "Lakshya", "Mayank", "Neeraj", "Om"]

INDIAN_GIRL_NAMES = ["Ananya", "Priya", "Sneha", "Kavya", "Pooja", "Shruti", "Divya", "Neha", "Swati", "Meera",
    "Lakshmi", "Saraswati", "Radha", "Sita", "Gita", "Anita", "Sunita", "Nandini", "Padmini", "Rashmi",
    "Aishwarya", "Deepika", "Rani", "Devi", "Gauri", "Janaki", "Kamala", "Lalita", "Malini", "Nalini",
    "Pallavi", "Revathi", "Sandhya", "Tanvi", "Uma", "Vani", "Yamini", "Zara", "Aditi", "Bhavya",
    "Charulata", "Damini", "Ekta", "Fatima", "Gitanjali", "Hema", "Isha", "Jyoti", "Kirti", "Leela"]

INDIAN_SURNAMES = ["Sharma", "Reddy", "Gupta", "Patel", "Nair", "Verma", "Iyer", "Menon", "Kumar", "Singh",
    "Rao", "Pillai", "Choudhary", "Joshi", "Agarwal", "Mishra", "Pandey", "Chauhan", "Kapoor", "Malhotra",
    "Banerjee", "Chatterjee", "Mukherjee", "Das", "Sen", "Bose", "Ghosh", "Roy", "Dutta", "Sarkar"]

DEPARTMENTS = ["Computer Science", "Electronics", "Mechanical", "Civil", "Electrical"]

FACULTY_SUBJECTS = {
    "Computer Science": ["Data Structures", "Machine Learning", "Database Management", "Web Development", "Python Programming", "Artificial Intelligence"],
    "Electronics": ["Digital Electronics", "Microprocessors", "Signal Processing", "Communication Systems", "VLSI Design"],
    "Mechanical": ["Thermodynamics", "Fluid Mechanics", "Machine Design", "Manufacturing", "CAD/CAM"],
    "Civil": ["Structural Engineering", "Surveying", "Environmental Engineering", "Geotechnical", "Transportation"],
    "Electrical": ["Power Systems", "Control Systems", "Electrical Machines", "Power Electronics", "Renewable Energy"]
}

# ============= SEED DATA FUNCTION =============

async def seed_database():
    """Seed the database with demo data"""
    existing_students = await db.students.count_documents({})
    if existing_students > 0:
        logger.info("Database already seeded, skipping...")
        return
    
    logger.info("Seeding database with demo data...")
    
    # Create admin user
    admin = {
        "id": str(uuid.uuid4()),
        "email": "admin@gct.edu",
        "password": "admin123",
        "name": "Dr. Gnanamani",
        "role": "admin",
        "department": "Administration",
        "created_at": datetime.utcnow()
    }
    await db.users.insert_one(admin)
    
    # Create 10 faculty members
    faculty_list = []
    faculty_names = [
        ("Rajesh", "Kumar"), ("Meena", "Lakshmi"), ("Suresh", "Iyer"), ("Kavitha", "Nair"),
        ("Venkatesh", "Rao"), ("Padma", "Pillai"), ("Krishnan", "Menon"), ("Lakshmi", "Sharma"),
        ("Ramachandran", "Verma"), ("Sarojini", "Reddy")
    ]
    
    for i, (first, last) in enumerate(faculty_names):
        dept = DEPARTMENTS[i % len(DEPARTMENTS)]
        prefix = random.choice(["Dr.", "Prof."])
        full_name = f"{prefix} {first} {last}"
        subjects = FACULTY_SUBJECTS.get(dept, ["General"])
        
        faculty = {
            "id": str(uuid.uuid4()),
            "name": full_name,
            "email": f"faculty{i+1}@gct.edu" if i > 0 else "faculty@gct.edu",
            "password": "faculty123",
            "employee_id": f"FAC{1001 + i}",
            "department": dept,
            "subject": random.choice(subjects),
            "role": "faculty",
            "created_at": datetime.utcnow()
        }
        faculty_list.append(faculty)
    
    await db.users.insert_many(faculty_list)
    await db.faculty.insert_many([{k: v for k, v in f.items() if k != 'password'} for f in faculty_list])
    
    # Create 100 students
    students_list = []
    for i in range(100):
        if i < 50:
            first_name = random.choice(INDIAN_BOY_NAMES)
        else:
            first_name = random.choice(INDIAN_GIRL_NAMES)
        
        surname = random.choice(INDIAN_SURNAMES)
        full_name = f"{first_name} {surname}"
        dept = random.choice(DEPARTMENTS)
        
        quiz_scores = []
        for q in range(random.randint(3, 8)):
            quiz_scores.append({
                "quiz_id": str(uuid.uuid4()),
                "topic": random.choice(list(QUIZ_TEMPLATES.keys())),
                "score": random.randint(2, 5),
                "total": 5,
                "date": datetime.utcnow().isoformat()
            })
        
        student = {
            "id": str(uuid.uuid4()),
            "name": full_name,
            "email": f"student{i+1}@gct.edu" if i > 0 else "student@gct.edu",
            "password": "student123",
            "roll_number": f"21CS{1001 + i}",
            "department": dept,
            "semester": random.randint(1, 8),
            "attendance_percentage": round(random.uniform(65, 98), 1),
            "quiz_scores": quiz_scores,
            "role": "student",
            "created_at": datetime.utcnow()
        }
        students_list.append(student)
    
    await db.users.insert_many([{k: v for k, v in s.items() if k not in ['quiz_scores']} for s in students_list])
    await db.students.insert_many([{k: v for k, v in s.items() if k != 'password'} for s in students_list])
    
    # Create sample quizzes
    sample_quizzes = []
    for topic in ["Machine Learning", "Data Structures", "Database Management"]:
        questions = random.sample(QUIZ_TEMPLATES.get(topic, DEFAULT_TEMPLATE), min(5, len(QUIZ_TEMPLATES.get(topic, DEFAULT_TEMPLATE))))
        quiz = {
            "id": str(uuid.uuid4()),
            "title": f"{topic} Quiz",
            "topic": topic,
            "department": "Computer Science",
            "questions": questions,
            "created_by": faculty_list[0]["id"],
            "created_at": datetime.utcnow(),
            "is_active": True
        }
        sample_quizzes.append(quiz)
    
    await db.quizzes.insert_many(sample_quizzes)
    logger.info(f"Seeded database with 1 admin, {len(faculty_list)} faculty, and {len(students_list)} students")

# ============= API ENDPOINTS =============

@api_router.get("/")
async def root():
    return {"message": "GCT AI Academic Intelligence System API", "version": "1.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

@api_router.post("/auth/login")
async def login(request: LoginRequest):
    user = await db.users.find_one({"email": request.email, "password": request.password})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = base64.b64encode(f"{user['email']}:{user['role']}:{user['id']}".encode()).decode()
    
    return {
        "success": True,
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "role": user["role"],
            "department": user.get("department", "")
        },
        "token": token
    }

@api_router.get("/students")
async def get_students(department: Optional[str] = None, limit: int = 100):
    query = {}
    if department:
        query["department"] = department
    
    cursor = db.students.find(query).limit(limit)
    students = await cursor.to_list(limit)
    return {"students": serialize_doc(students), "total": len(students)}

@api_router.get("/students/{student_id}")
async def get_student(student_id: str):
    student = await db.students.find_one({"id": student_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return serialize_doc(student)

@api_router.get("/students/{student_id}/quizzes")
async def get_student_quizzes(student_id: str):
    student = await db.students.find_one({"id": student_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    active_quizzes = await db.quizzes.find({"is_active": True}).to_list(100)
    submissions = await db.quiz_submissions.find({"student_id": student_id}).to_list(100)
    submitted_quiz_ids = {s["quiz_id"] for s in submissions}
    
    available_quizzes = [q for q in active_quizzes if q["id"] not in submitted_quiz_ids]
    
    return {
        "available": serialize_doc(available_quizzes),
        "completed": serialize_doc(submissions),
        "scores": student.get("quiz_scores", [])
    }

@api_router.get("/faculty")
async def get_faculty():
    faculty = await db.faculty.find().to_list(100)
    return {"faculty": serialize_doc(faculty), "total": len(faculty)}

@api_router.get("/faculty/{faculty_id}")
async def get_faculty_member(faculty_id: str):
    faculty = await db.faculty.find_one({"id": faculty_id})
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    return serialize_doc(faculty)

@api_router.post("/quizzes/generate")
async def generate_quiz(request: QuizGenerateRequest):
    topic = request.topic
    template = None
    topic_lower = topic.lower()
    
    for key in QUIZ_TEMPLATES:
        if key.lower() in topic_lower or topic_lower in key.lower():
            template = QUIZ_TEMPLATES[key]
            break
    
    if not template:
        for key in QUIZ_TEMPLATES:
            if any(word in topic_lower for word in key.lower().split()):
                template = QUIZ_TEMPLATES[key]
                break
    
    if not template:
        template = DEFAULT_TEMPLATE
    
    num_questions = min(request.num_questions, len(template))
    questions = random.sample(template, num_questions)
    
    quiz = {
        "id": str(uuid.uuid4()),
        "title": f"{topic} Quiz",
        "topic": topic,
        "department": request.department,
        "questions": questions,
        "created_by": "system",
        "created_at": datetime.utcnow(),
        "is_active": True
    }
    
    await db.quizzes.insert_one(quiz)
    return serialize_doc(quiz)

@api_router.get("/quizzes")
async def get_quizzes(department: Optional[str] = None, is_active: bool = True):
    query = {"is_active": is_active}
    if department:
        query["department"] = department
    
    quizzes = await db.quizzes.find(query).to_list(100)
    return {"quizzes": serialize_doc(quizzes)}

@api_router.get("/quizzes/{quiz_id}")
async def get_quiz(quiz_id: str):
    quiz = await db.quizzes.find_one({"id": quiz_id})
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return serialize_doc(quiz)

@api_router.post("/quizzes/submit")
async def submit_quiz(request: QuizSubmitRequest):
    quiz = await db.quizzes.find_one({"id": request.quiz_id})
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    score = 0
    questions = quiz["questions"]
    
    for i, answer in enumerate(request.answers):
        if i < len(questions) and answer == questions[i]["correct"]:
            score += 1
    
    submission = {
        "id": str(uuid.uuid4()),
        "quiz_id": request.quiz_id,
        "student_id": request.student_id,
        "answers": request.answers,
        "score": score,
        "total": len(questions),
        "submitted_at": datetime.utcnow()
    }
    
    await db.quiz_submissions.insert_one(submission)
    
    await db.students.update_one(
        {"id": request.student_id},
        {"$push": {"quiz_scores": {
            "quiz_id": request.quiz_id,
            "topic": quiz["topic"],
            "score": score,
            "total": len(questions),
            "date": datetime.utcnow().isoformat()
        }}}
    )
    
    return {
        "submission_id": submission["id"],
        "score": score,
        "total": len(questions),
        "percentage": round((score / len(questions)) * 100, 1)
    }

@api_router.get("/quizzes/{quiz_id}/results")
async def get_quiz_results(quiz_id: str):
    submissions = await db.quiz_submissions.find({"quiz_id": quiz_id}).to_list(1000)
    
    if not submissions:
        return {"submissions": [], "average_score": 0, "total_submissions": 0}
    
    results = []
    for sub in submissions:
        student = await db.students.find_one({"id": sub["student_id"]})
        results.append({
            **serialize_doc(sub),
            "student_name": student["name"] if student else "Unknown",
            "student_roll": student["roll_number"] if student else "Unknown"
        })
    
    avg_score = sum(s["score"] for s in submissions) / len(submissions)
    
    return {
        "submissions": results,
        "average_score": round(avg_score, 2),
        "total_submissions": len(submissions)
    }

@api_router.post("/documents/upload")
async def upload_document(request: DocumentUploadRequest):
    document = {
        "id": str(uuid.uuid4()),
        "student_id": request.student_id,
        "filename": request.filename,
        "doc_type": request.doc_type,
        "file_data": request.file_data,
        "uploaded_at": datetime.utcnow()
    }
    
    await db.documents.insert_one(document)
    return {"id": document["id"], "message": "Document uploaded successfully"}

@api_router.get("/documents/{student_id}")
async def get_student_documents(student_id: str):
    documents = await db.documents.find({"student_id": student_id}).to_list(100)
    return {"documents": serialize_doc([{**d, "file_data": None} for d in documents])}

@api_router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str):
    result = await db.documents.delete_one({"id": doc_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"message": "Document deleted successfully"}

@api_router.get("/analytics/admin")
async def get_admin_analytics():
    total_students = await db.students.count_documents({})
    total_faculty = await db.faculty.count_documents({})
    total_quizzes = await db.quizzes.count_documents({})
    
    students = await db.students.find().to_list(1000)
    
    avg_attendance = sum(s.get("attendance_percentage", 0) for s in students) / len(students) if students else 0
    
    dept_stats = {}
    for dept in DEPARTMENTS:
        dept_students = [s for s in students if s.get("department") == dept]
        if dept_students:
            dept_stats[dept] = {
                "count": len(dept_students),
                "avg_attendance": round(sum(s.get("attendance_percentage", 0) for s in dept_students) / len(dept_students), 1),
                "avg_quiz_score": round(
                    sum(
                        sum(q.get("score", 0) for q in s.get("quiz_scores", [])) / max(len(s.get("quiz_scores", [])), 1)
                        for s in dept_students
                    ) / len(dept_students) * 20, 1
                )
            }
    
    performance_dist = {"excellent": 0, "good": 0, "average": 0, "poor": 0}
    for s in students:
        scores = s.get("quiz_scores", [])
        if scores:
            avg = sum(q.get("score", 0) / q.get("total", 1) for q in scores) / len(scores) * 100
            if avg >= 80:
                performance_dist["excellent"] += 1
            elif avg >= 60:
                performance_dist["good"] += 1
            elif avg >= 40:
                performance_dist["average"] += 1
            else:
                performance_dist["poor"] += 1
    
    attendance_dist = {"above_90": 0, "75_to_90": 0, "60_to_75": 0, "below_60": 0}
    for s in students:
        att = s.get("attendance_percentage", 0)
        if att >= 90:
            attendance_dist["above_90"] += 1
        elif att >= 75:
            attendance_dist["75_to_90"] += 1
        elif att >= 60:
            attendance_dist["60_to_75"] += 1
        else:
            attendance_dist["below_60"] += 1
    
    return {
        "total_students": total_students,
        "total_faculty": total_faculty,
        "total_quizzes": total_quizzes,
        "average_attendance": round(avg_attendance, 1),
        "department_stats": dept_stats,
        "performance_distribution": performance_dist,
        "attendance_distribution": attendance_dist
    }

@api_router.get("/analytics/faculty/{faculty_id}")
async def get_faculty_analytics(faculty_id: str):
    faculty = await db.faculty.find_one({"id": faculty_id})
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    dept = faculty.get("department")
    students = await db.students.find({"department": dept}).to_list(1000)
    
    total_scores = []
    for s in students:
        scores = s.get("quiz_scores", [])
        if scores:
            avg = sum(q.get("score", 0) / q.get("total", 1) for q in scores) / len(scores) * 100
            total_scores.append({"student": s["name"], "id": s["id"], "avg": round(avg, 1), "attendance": s.get("attendance_percentage", 0)})
    
    class_avg = sum(t["avg"] for t in total_scores) / len(total_scores) if total_scores else 0
    weak_students = [t for t in total_scores if t["avg"] < 50]
    quizzes = await db.quizzes.find({"created_by": faculty_id}).to_list(100)
    
    return {
        "department": dept,
        "total_students": len(students),
        "class_average": round(class_avg, 1),
        "weak_students": weak_students,
        "student_scores": sorted(total_scores, key=lambda x: x["avg"], reverse=True),
        "quizzes_created": len(quizzes)
    }

@api_router.get("/analytics/student/{student_id}")
async def get_student_analytics(student_id: str):
    student = await db.students.find_one({"id": student_id})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    quiz_scores = student.get("quiz_scores", [])
    
    if quiz_scores:
        overall_avg = sum(q.get("score", 0) / q.get("total", 1) for q in quiz_scores) / len(quiz_scores) * 100
    else:
        overall_avg = 0
    
    topic_performance = {}
    for q in quiz_scores:
        topic = q.get("topic", "Unknown")
        if topic not in topic_performance:
            topic_performance[topic] = {"scores": [], "total": 0}
        topic_performance[topic]["scores"].append(q.get("score", 0) / q.get("total", 1) * 100)
        topic_performance[topic]["total"] += 1
    
    for topic in topic_performance:
        topic_performance[topic]["average"] = round(
            sum(topic_performance[topic]["scores"]) / len(topic_performance[topic]["scores"]), 1
        )
    
    return {
        "student": {
            "id": student["id"],
            "name": student["name"],
            "roll_number": student["roll_number"],
            "department": student["department"],
            "semester": student["semester"]
        },
        "attendance_percentage": student.get("attendance_percentage", 0),
        "overall_average": round(overall_avg, 1),
        "quiz_scores": quiz_scores,
        "topic_performance": topic_performance,
        "total_quizzes_taken": len(quiz_scores)
    }

@api_router.get("/export/students")
async def export_students(department: Optional[str] = None):
    query = {}
    if department:
        query["department"] = department
    
    students = await db.students.find(query).to_list(1000)
    
    csv_content = "Roll Number,Name,Department,Semester,Attendance %,Quiz Average\n"
    
    for s in students:
        scores = s.get("quiz_scores", [])
        quiz_avg = (sum(q.get("score", 0) / q.get("total", 1) for q in scores) / len(scores) * 100) if scores else 0
        csv_content += f"{s['roll_number']},{s['name']},{s['department']},{s['semester']},{s['attendance_percentage']},{round(quiz_avg, 1)}\n"
    
    return StreamingResponse(
        io.StringIO(csv_content),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=students_data.csv"}
    )

@api_router.post("/seed")
async def trigger_seed():
    await db.users.delete_many({})
    await db.students.delete_many({})
    await db.faculty.delete_many({})
    await db.quizzes.delete_many({})
    await db.quiz_submissions.delete_many({})
    await db.documents.delete_many({})
    
    await seed_database()
    return {"message": "Database seeded successfully"}

# Include the router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_db_client():
    await seed_database()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
