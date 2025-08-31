import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import "./App.css";

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    fetchQuestions();
  }, []);

  function fetchQuestions() {
    fetch("https://the-trivia-api.com/v2/questions?limit=10")
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.map((q) => {
          const options = [...q.incorrectAnswers, q.correctAnswer];
          return { ...q, options: shuffle(options) };
        });
        setQuestions(formatted);
      });
  }

  function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
  }

  function handleAnswer(answer) {
    setSelected(answer);
  }

  function handleNext() {
    if (selected === questions[current].correctAnswer) {
      setScore(score + 1);
    }
    setSelected(null);

    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      setIsFinished(true);
    }
  }

  function handleRestart() {
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setIsFinished(false);
    fetchQuestions();
  }

  useEffect(() => {
    if (isFinished) {
      Swal.fire({
        title: "Quiz Finished 🎉",
        text: `Your Score: ${score} / ${questions.length}`,
        icon: "success",
        confirmButtonText: "OK",
      });
    }
  }, [isFinished]);

  if (questions.length === 0) {
    return (
      <div className="app-container">
        <h2>Loading Questions...</h2>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="app-container result">
        <h1>Quiz Completed ✅</h1>
        <p>
          Your Score: <span>{score}</span> / {questions.length}
        </p>
        <button onClick={handleRestart} className="restart-btn">
          Restart Quiz
        </button>
      </div>
    );
  }

  const question = questions[current];

  return (
    <div className="app-container">
      <h2 className="question">
        Q{current + 1}: {question.question.text}
      </h2>

      <div className="options">
        {question.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(opt)}
            className={`option-btn ${selected === opt ? "selected" : ""}`}
          >
            {opt}
          </button>
        ))}
      </div>

      <div className="bottom-bar">
        <p className="score">
          Score: {score} / {questions.length}
        </p>
        <button
          onClick={handleNext}
          disabled={!selected}
          className={`next-btn ${!selected ? "disabled" : ""}`}
        >
          {current + 1 === questions.length ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}
