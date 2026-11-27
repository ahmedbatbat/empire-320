"use client";

import { useState, useEffect } from "react";

export default function PomodoroTimer({ onCompleteSession }) {
  const [minutesInput, setMinutesInput] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          onCompleteSession();
          return minutesInput * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, minutesInput, onCompleteSession]);

  const handleMinutesChange = (val) => {
    const mins = Math.max(1, Math.min(180, Number(val) || 25));
    setMinutesInput(mins);
    if (!isRunning) {
      setSecondsLeft(mins * 60);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(minutesInput * 60);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="card-box" style={{ textAlign: "center", borderTop: "5px solid var(--accent)" }}>
      <div style={{ fontWeight: 700, color: "var(--accent)", fontSize: "1.05rem" }}>
        ⏱️ فورمة المذاكرة (بومودورو +15 كوينز)
      </div>
      <div
        style={{
          fontSize: "4.2rem",
          fontWeight: 900,
          margin: "12px 0",
          fontFamily: "monospace",
        }}
      >
        {mins}:{secs}
      </div>
      <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
        <input
          type="number"
          min="1"
          max="180"
          value={minutesInput}
          onChange={(e) => handleMinutesChange(e.target.value)}
          style={{
            width: "75px",
            padding: "10px",
            borderRadius: "12px",
            textAlign: "center",
            border: "1px solid var(--border)",
            fontWeight: 700,
            fontSize: "1.05rem",
            background: "var(--bg)",
            color: "var(--text)",
          }}
        />
        <button
          type="button"
          onClick={() => setIsRunning(!isRunning)}
          className="btn"
          style={{
            flex: 1,
            background: isRunning ? "var(--danger)" : "var(--accent)",
            color: "#ffffff",
          }}
        >
          {isRunning ? "إيقاف مؤقت" : "ابدأ الدشملة"}
        </button>
        <button type="button" onClick={handleReset} className="btn btn-neutral">
          🔄
        </button>
      </div>
    </div>
  );
}
