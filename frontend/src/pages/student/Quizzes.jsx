import React, { useEffect, useState } from 'react';
import { useAuth } from '../../App';
import { studentAPI, quizAPI } from '../../api';
import { FileText, CheckCircle, Clock, ChevronRight, ChevronLeft, X, Award } from 'lucide-react';
import './Quizzes.css';

export default function StudentQuizzes() {
  const { user } = useAuth();
  const [availableQuizzes, setAvailableQuizzes] = useState([]);
  const [completedQuizzes, setCompletedQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadQuizzes();
  }, []);

  const loadQuizzes = async () => {
    try {
      const data = await studentAPI.getQuizzes(user.id);
      setAvailableQuizzes(data.available || []);
      setCompletedQuizzes(data.completed || []);
    } catch (error) {
      console.error('Error loading quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setCurrentQuestion(0);
    setAnswers(new Array(quiz.questions.length).fill(-1));
    setShowResult(false);
    setResult(null);
  };

  const selectAnswer = (answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const submitQuiz = async () => {
    if (answers.includes(-1)) {
      alert('Please answer all questions before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await quizAPI.submit(selectedQuiz.id, user.id, answers);
      setResult(response);
      setShowResult(true);
      loadQuizzes();
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to submit quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const closeQuiz = () => {
    setSelectedQuiz(null);
    setShowResult(false);
    setResult(null);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="quizzes-page">
      {!selectedQuiz ? (
        <>
          {/* Available Quizzes */}
          <section className="quiz-section">
            <h2>Available Quizzes</h2>
            {availableQuizzes.length > 0 ? (
              <div className="quiz-grid">
                {availableQuizzes.map((quiz) => (
                  <div key={quiz.id} className="quiz-card" onClick={() => startQuiz(quiz)}>
                    <div className="quiz-card-icon">
                      <FileText size={24} />
                    </div>
                    <div className="quiz-card-content">
                      <h3>{quiz.title}</h3>
                      <p>{quiz.questions.length} questions • {quiz.department}</p>
                    </div>
                    <ChevronRight size={20} className="quiz-arrow" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Clock size={48} />
                <p>No quizzes available at the moment</p>
              </div>
            )}
          </section>

          {/* Completed Quizzes */}
          <section className="quiz-section">
            <h2>Completed Quizzes</h2>
            {completedQuizzes.length > 0 ? (
              <div className="quiz-grid">
                {completedQuizzes.map((submission, index) => (
                  <div key={index} className="quiz-card completed">
                    <div className="quiz-card-icon completed">
                      <CheckCircle size={24} />
                    </div>
                    <div className="quiz-card-content">
                      <h3>Quiz #{index + 1}</h3>
                      <p>Score: {submission.score}/{submission.total}</p>
                    </div>
                    <div className="quiz-score-badge">
                      {Math.round((submission.score / submission.total) * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FileText size={48} />
                <p>No completed quizzes yet</p>
              </div>
            )}
          </section>
        </>
      ) : !showResult ? (
        /* Quiz Taking View */
        <div className="quiz-modal">
          <div className="quiz-header">
            <button className="close-btn" onClick={closeQuiz}>
              <X size={24} />
            </button>
            <h2>{selectedQuiz.title}</h2>
            <span className="question-count">
              {currentQuestion + 1}/{selectedQuiz.questions.length}
            </span>
          </div>

          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${((currentQuestion + 1) / selectedQuiz.questions.length) * 100}%` }}
            />
          </div>

          <div className="question-container">
            <h3 className="question-text">
              {selectedQuiz.questions[currentQuestion].question}
            </h3>

            <div className="options-list">
              {selectedQuiz.questions[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  className={`option-btn ${answers[currentQuestion] === index ? 'selected' : ''}`}
                  onClick={() => selectAnswer(index)}
                >
                  <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                  <span className="option-text">{option}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="quiz-navigation">
            <button
              className="nav-btn"
              onClick={() => setCurrentQuestion(currentQuestion - 1)}
              disabled={currentQuestion === 0}
            >
              <ChevronLeft size={20} />
              Previous
            </button>

            {currentQuestion === selectedQuiz.questions.length - 1 ? (
              <button
                className="submit-btn"
                onClick={submitQuiz}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            ) : (
              <button
                className="nav-btn primary"
                onClick={() => setCurrentQuestion(currentQuestion + 1)}
              >
                Next
                <ChevronRight size={20} />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Result View */
        <div className="result-modal">
          <div className="result-icon">
            <Award size={80} color={result?.percentage >= 60 ? '#f1c40f' : '#e74c3c'} />
          </div>
          <h2>Quiz Completed!</h2>
          <div className="result-score">
            {result?.score}/{result?.total}
          </div>
          <div className="result-percentage">{result?.percentage}%</div>
          <p className="result-message">
            {result?.percentage >= 80
              ? 'Excellent work!'
              : result?.percentage >= 60
              ? 'Good job!'
              : 'Keep practicing!'}
          </p>
          <button className="close-result-btn" onClick={closeQuiz}>
            Back to Quizzes
          </button>
        </div>
      )}
    </div>
  );
}
