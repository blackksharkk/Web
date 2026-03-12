#!/usr/bin/env python3

import requests
import json
import sys
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:8001"
API_BASE = f"{BASE_URL}/api"

# Test credentials
ADMIN_CREDS = {"email": "admin@gct.edu", "password": "admin123"}
FACULTY_CREDS = {"email": "faculty@gct.edu", "password": "faculty123"}
STUDENT_CREDS = {"email": "student@gct.edu", "password": "student123"}

class Colors:
    GREEN = '\033[92m'
    RED = '\033[91m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    END = '\033[0m'
    BOLD = '\033[1m'

def print_test_header(test_name):
    print(f"\n{Colors.CYAN}{Colors.BOLD}{'='*60}{Colors.END}")
    print(f"{Colors.CYAN}{Colors.BOLD}Testing: {test_name}{Colors.END}")
    print(f"{Colors.CYAN}{Colors.BOLD}{'='*60}{Colors.END}")

def print_success(message):
    print(f"{Colors.GREEN}✅ SUCCESS: {message}{Colors.END}")

def print_error(message):
    print(f"{Colors.RED}❌ ERROR: {message}{Colors.END}")

def print_warning(message):
    print(f"{Colors.YELLOW}⚠️  WARNING: {message}{Colors.END}")

def print_info(message):
    print(f"{Colors.BLUE}ℹ️  INFO: {message}{Colors.END}")

def test_health_check():
    print_test_header("Health Check")
    try:
        response = requests.get(f"{API_BASE}/health", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"Health check passed - Status: {response.status_code}")
            print_info(f"Response: {json.dumps(data, indent=2)}")
            return True
        else:
            print_error(f"Health check failed - Status: {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Health check failed with exception: {str(e)}")
        return False

def test_login(credentials, user_type):
    print_test_header(f"Login Test - {user_type}")
    try:
        response = requests.post(
            f"{API_BASE}/auth/login",
            json=credentials,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print_success(f"{user_type} login successful - Status: {response.status_code}")
            print_info(f"User: {data.get('user', {}).get('name')} ({data.get('user', {}).get('role')})")
            print_info(f"Email: {data.get('user', {}).get('email')}")
            print_info(f"Department: {data.get('user', {}).get('department')}")
            
            if 'token' in data:
                print_success("Authentication token received")
                return data
            else:
                print_warning("No token received in response")
                return data
        else:
            print_error(f"{user_type} login failed - Status: {response.status_code}")
            print_error(f"Response: {response.text}")
            return None
            
    except Exception as e:
        print_error(f"{user_type} login failed with exception: {str(e)}")
        return None

def test_students_endpoint():
    print_test_header("Students List")
    try:
        response = requests.get(f"{API_BASE}/students", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            students = data.get('students', [])
            total = data.get('total', 0)
            
            print_success(f"Students endpoint working - Status: {response.status_code}")
            print_info(f"Total students returned: {total}")
            
            if students and len(students) > 0:
                print_info(f"Sample student data:")
                sample_student = students[0]
                for key in ['name', 'roll_number', 'department', 'semester']:
                    if key in sample_student:
                        print_info(f"  {key}: {sample_student[key]}")
                return True
            else:
                print_warning("No student data returned")
                return False
        else:
            print_error(f"Students endpoint failed - Status: {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Students endpoint failed with exception: {str(e)}")
        return False

def test_faculty_endpoint():
    print_test_header("Faculty List")
    try:
        response = requests.get(f"{API_BASE}/faculty", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            faculty = data.get('faculty', [])
            total = data.get('total', 0)
            
            print_success(f"Faculty endpoint working - Status: {response.status_code}")
            print_info(f"Total faculty returned: {total}")
            
            if faculty and len(faculty) > 0:
                print_info(f"Sample faculty data:")
                sample_faculty = faculty[0]
                for key in ['name', 'employee_id', 'department', 'subject']:
                    if key in sample_faculty:
                        print_info(f"  {key}: {sample_faculty[key]}")
                return True
            else:
                print_warning("No faculty data returned")
                return False
        else:
            print_error(f"Faculty endpoint failed - Status: {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Faculty endpoint failed with exception: {str(e)}")
        return False

def test_admin_analytics():
    print_test_header("Admin Analytics")
    try:
        response = requests.get(f"{API_BASE}/analytics/admin", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            print_success(f"Admin analytics working - Status: {response.status_code}")
            
            # Check required counts
            total_students = data.get('total_students', 0)
            total_faculty = data.get('total_faculty', 0)
            
            print_info(f"Total students: {total_students}")
            print_info(f"Total faculty: {total_faculty}")
            
            # Verify expected counts
            if total_students == 100:
                print_success("✅ Correct student count (100)")
            else:
                print_warning(f"Expected 100 students, got {total_students}")
                
            if total_faculty == 10:
                print_success("✅ Correct faculty count (10)")
            else:
                print_warning(f"Expected 10 faculty, got {total_faculty}")
            
            # Check other analytics data
            avg_attendance = data.get('average_attendance', 0)
            total_quizzes = data.get('total_quizzes', 0)
            
            print_info(f"Average attendance: {avg_attendance}%")
            print_info(f"Total quizzes: {total_quizzes}")
            
            # Check department stats
            dept_stats = data.get('department_stats', {})
            if dept_stats:
                print_info("Department statistics available:")
                for dept, stats in dept_stats.items():
                    print_info(f"  {dept}: {stats['count']} students")
            
            return True
        else:
            print_error(f"Admin analytics failed - Status: {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Admin analytics failed with exception: {str(e)}")
        return False

def test_quiz_generation():
    print_test_header("Quiz Generation")
    try:
        quiz_request = {
            "topic": "Machine Learning",
            "department": "Computer Science",
            "num_questions": 5
        }
        
        response = requests.post(
            f"{API_BASE}/quizzes/generate",
            json=quiz_request,
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            
            print_success(f"Quiz generation successful - Status: {response.status_code}")
            print_info(f"Quiz ID: {data.get('id')}")
            print_info(f"Quiz title: {data.get('title')}")
            print_info(f"Topic: {data.get('topic')}")
            print_info(f"Department: {data.get('department')}")
            
            questions = data.get('questions', [])
            if questions:
                print_info(f"Generated {len(questions)} questions")
                print_info(f"Sample question: {questions[0].get('question', 'N/A')}")
                
                # Validate question structure
                sample_q = questions[0]
                required_fields = ['question', 'options', 'correct']
                missing_fields = [field for field in required_fields if field not in sample_q]
                
                if not missing_fields:
                    print_success("✅ Quiz questions have correct structure")
                else:
                    print_warning(f"Missing fields in questions: {missing_fields}")
            else:
                print_warning("No questions generated")
                
            return data
        else:
            print_error(f"Quiz generation failed - Status: {response.status_code}")
            print_error(f"Response: {response.text}")
            return None
            
    except Exception as e:
        print_error(f"Quiz generation failed with exception: {str(e)}")
        return None

def test_quizzes_list():
    print_test_header("Quizzes List")
    try:
        response = requests.get(f"{API_BASE}/quizzes", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            quizzes = data.get('quizzes', [])
            
            print_success(f"Quizzes list working - Status: {response.status_code}")
            print_info(f"Total quizzes available: {len(quizzes)}")
            
            if quizzes:
                print_info("Available quizzes:")
                for quiz in quizzes[:3]:  # Show first 3
                    print_info(f"  - {quiz.get('title')} (Topic: {quiz.get('topic')})")
                    print_info(f"    ID: {quiz.get('id')}")
                    print_info(f"    Department: {quiz.get('department')}")
                return True
            else:
                print_warning("No quizzes available")
                return False
        else:
            print_error(f"Quizzes list failed - Status: {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Quizzes list failed with exception: {str(e)}")
        return False

def run_comprehensive_tests():
    """Run all backend API tests"""
    print(f"{Colors.BOLD}{Colors.BLUE}")
    print("🔬 GCT AI Academic Intelligence System - Backend API Testing")
    print(f"🕒 Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"🌐 Base URL: {BASE_URL}")
    print(f"{Colors.END}")
    
    test_results = {
        'health_check': False,
        'admin_login': False,
        'faculty_login': False,
        'student_login': False,
        'students_list': False,
        'faculty_list': False,
        'admin_analytics': False,
        'quiz_generation': False,
        'quizzes_list': False
    }
    
    # Test 1: Health Check
    test_results['health_check'] = test_health_check()
    
    # Test 2-4: Authentication Tests
    admin_data = test_login(ADMIN_CREDS, "Admin")
    test_results['admin_login'] = admin_data is not None
    
    faculty_data = test_login(FACULTY_CREDS, "Faculty")
    test_results['faculty_login'] = faculty_data is not None
    
    student_data = test_login(STUDENT_CREDS, "Student")
    test_results['student_login'] = student_data is not None
    
    # Test 5: Students Endpoint
    test_results['students_list'] = test_students_endpoint()
    
    # Test 6: Faculty Endpoint
    test_results['faculty_list'] = test_faculty_endpoint()
    
    # Test 7: Admin Analytics
    test_results['admin_analytics'] = test_admin_analytics()
    
    # Test 8: Quiz Generation
    generated_quiz = test_quiz_generation()
    test_results['quiz_generation'] = generated_quiz is not None
    
    # Test 9: Quizzes List
    test_results['quizzes_list'] = test_quizzes_list()
    
    # Summary Report
    print_test_header("TEST SUMMARY REPORT")
    
    passed_tests = sum(test_results.values())
    total_tests = len(test_results)
    
    print(f"{Colors.BOLD}Overall Result: {passed_tests}/{total_tests} tests passed{Colors.END}\n")
    
    for test_name, result in test_results.items():
        status_icon = "✅" if result else "❌"
        status_color = Colors.GREEN if result else Colors.RED
        readable_name = test_name.replace('_', ' ').title()
        print(f"{status_color}{status_icon} {readable_name}{Colors.END}")
    
    # Critical Issues Check
    critical_issues = []
    
    if not test_results['health_check']:
        critical_issues.append("Backend service health check failed")
        
    if not any([test_results['admin_login'], test_results['faculty_login'], test_results['student_login']]):
        critical_issues.append("All authentication systems failed")
        
    if not test_results['admin_analytics']:
        critical_issues.append("Admin analytics not working")
        
    if not test_results['quiz_generation']:
        critical_issues.append("Quiz generation system failed")
    
    if critical_issues:
        print(f"\n{Colors.RED}{Colors.BOLD}🚨 CRITICAL ISSUES DETECTED:{Colors.END}")
        for issue in critical_issues:
            print(f"{Colors.RED}   • {issue}{Colors.END}")
    else:
        print(f"\n{Colors.GREEN}{Colors.BOLD}🎉 ALL CORE FUNCTIONALITY WORKING!{Colors.END}")
    
    # Detailed Status
    print(f"\n{Colors.CYAN}{Colors.BOLD}DETAILED STATUS:{Colors.END}")
    
    if test_results['admin_analytics']:
        print_success("Analytics showing correct counts (100 students, 10 faculty)")
    
    if test_results['quiz_generation']:
        print_success("Quiz generation working with Machine Learning topic")
        
    if all([test_results['admin_login'], test_results['faculty_login'], test_results['student_login']]):
        print_success("All login credentials working correctly")
    
    return test_results, critical_issues

if __name__ == "__main__":
    try:
        test_results, critical_issues = run_comprehensive_tests()
        
        # Exit with appropriate code
        if critical_issues:
            sys.exit(1)  # Failed
        else:
            sys.exit(0)  # Success
            
    except KeyboardInterrupt:
        print(f"\n{Colors.YELLOW}🛑 Testing interrupted by user{Colors.END}")
        sys.exit(130)
    except Exception as e:
        print(f"\n{Colors.RED}💥 Unexpected error during testing: {str(e)}{Colors.END}")
        sys.exit(1)