import React, { useState } from 'react';
import { useAuth } from '../../App';
import { quizAPI } from '../../api';
import { Lightbulb, Sparkles, Check, X } from 'lucide-react';
import './Quizzes.css';

const TOPICS = [
  'Machine Learning', 'Data Structures', 'Database Management',
  'Computer Networks', 'Operating Systems', 'Python Programming',
  'Web Development', 'Artificial Intelligence'
];

export default function FacultyQuizzes() {
  const { user } = useAuth();
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [generatedQuiz, setGeneratedQuiz] = useState(null);

  const generateQuiz = async () => {
    if (!topic.trim()) {
      alert('Please enter a topic');
      return;
    }

    setGenerating(true);
    try {
      const quiz = await quizAPI.generate(
        topic,
        user?.department || 'Computer Science',
        numQuestions
      );
      setGeneratedQuiz(quiz);
    } catch (error) {
      console.error('Error generating quiz:', error);
      alert('Failed to generate quiz');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="faculty-quizzes">
      {!generatedQuiz ? (
        <>
          {/* Header */}
          <div className="quiz-header-card">
            <Lightbulb size={32} color="#27ae60" />
            <h2>AI Quiz Generator</h2>
            <p>Enter a topic to generate quiz questions automatically</p>
          </div>

          {/* Form */}
          <div className="quiz-form card">
            <div className="form-group">
              <label>Topic</label>
              <input
                type="text"
                placeholder="Enter topic (e.g., Machine Learning)"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div className="quick-topics">
              <label>Quick Select</label>
              <div className="topics-grid">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    className={`topic-chip ${topic === t ? 'selected' : ''}`}
                    onClick={() => setTopic(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Number of Questions</label>
              <div className="number-buttons">
                {[3, 5, 7].map((n) => (
                  <button
                    key={n}
                    className={`number-btn ${numQuestions === n ? 'selected' : ''}`}
                    onClick={() => setNumQuestions(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <button
              className="generate-btn"
              onClick={generateQuiz}
              disabled={generating}
            >
              <Sparkles size={20} />
              {generating ? 'Generating...' : 'Generate Quiz'}
            </button>
          </div>
        </>
      ) : (
        /* Quiz Preview */
        <div className="quiz-preview">
          <div className="preview-header">
            <h2>{generatedQuiz.title}</h2>
            <p>{generatedQuiz.questions.length} questions • {generatedQuiz.department}</p>
            <button className="close-preview" onClick={() => setGeneratedQuiz(null)}>
              <X size={20} /> Close
            </button>
          </div>

          <div className="questions-list">
            {generatedQuiz.questions.map((q, index) => (
              <div key={index} className="question-card card">
                <div className="question-number">Question {index + 1}</div>
                <h3>{q.question}</h3>
                <div className="options-list">
                  {q.options.map((option, optIndex) => (
                    <div
                      key={optIndex}
                      className={`option-item ${optIndex === q.correct ? 'correct' : ''}`}
                    >
                      <span className="option-letter">{String.fromCharCode(65 + optIndex)}</span>
                      <span>{option}</span>
                      {optIndex === q.correct && <Check size={18} color="#27ae60" />}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="preview-footer">
            <Check size={20} color="#27ae60" />
            <span>Quiz created and available for students!</span>
          </div>
        </div>
      )}
    </div>
  );
}
