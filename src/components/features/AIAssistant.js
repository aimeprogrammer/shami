/**
 * AI Weather Assistant Feature Component
 * Smart weather advisor based on current conditions
 */

import React, { useState } from 'react';
import {
  Input,
  Button,
  Modal,
} from '../common/CommonComponents';
import { generateWeatherAdvice } from '../../utils/weatherUtils';

import '../../styles/ai-assistant.css';

export const AIAssistant = ({ 
  weatherData, 
  isOpen, 
  onClose 
}) => {
  const [question, setQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);

  const commonQuestions = [
    'Do I need an umbrella?',
    'Is it good for jogging?',
    'Can I go outside?',
    'What is the visibility?',
    'Should I bring a jacket?'
  ];

  const handleAskQuestion = () => {
    if (!question.trim() || !weatherData) return;

    const advice = generateWeatherAdvice(question, weatherData);
    
    setChatHistory((prev) => [
      ...prev,
      { type: 'user', message: question },
      { type: 'assistant', message: advice }
    ]);
    
    setQuestion('');
  };

  const handleQuickQuestion = (q) => {
    setQuestion(q);
    setTimeout(() => handleAskQuestion(), 100);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="🤖 Weather Assistant">
      <div className="ai-assistant-container">
        <div className="chat-history">
          {chatHistory.length === 0 ? (
            <div className="welcome-message">
              <p>👋 Ask me anything about the weather!</p>
              <p className="sub-text">Try asking questions like:</p>
            </div>
          ) : (
            chatHistory.map((item, idx) => (
              <div key={idx} className={`chat-message ${item.type}`}>
                <p>{item.message}</p>
              </div>
            ))
          )}
        </div>

        <div className="quick-questions">
          {commonQuestions.map((q) => (
            <Button
              key={q}
              size="small"
              variant="secondary"
              onClick={() => handleQuickQuestion(q)}
              className="quick-btn"
            >
              {q}
            </Button>
          ))}
        </div>

        <div className="question-input-area">
          <Input
            placeholder="Ask me anything..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') handleAskQuestion();
            }}
          />
          <Button
            onClick={handleAskQuestion}
            variant="primary"
            disabled={!question.trim()}
            icon="🔍"
          >
            Ask
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AIAssistant;
