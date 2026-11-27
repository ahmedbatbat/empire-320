"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { CURRICULUM_2026 } from "@/data/curriculum";
import { generateSmartSchedule } from "@/utils/scheduler";
import OnboardingModal from "@/components/OnboardingModal";
import PomodoroTimer from "@/components/PomodoroTimer";
import ExamsTracker from "@/components/ExamsTracker";
import ControlSidebar from "@/components/ControlSidebar";
import { CalculatorModal, WhiteboardModal, AiAssistantModal } from "@/components/ToolsModals";

export default function HomePage() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [config, setConfig] = useState(null);
  const [completedTasks, setCompletedTasks] = useState({});
  const [postponedTasks, setPostponedTasks] = useState({});
  const [coins, setCoins] = useState(0);
  const [examScores, setExamScores] = useState({});
  const [expectedScores, setExpectedScores] = useState({});
  const [notes, setNotes] = useState({ mistakes: "", weak: "" });
  const [darkMode, setDarkMode] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Modals state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [wbOpen, setWbOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const todayCardRef = useRef(null);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  };

  // Load saved state from localStorage
  useEffect(() => {
    try {
      const savedConfig = localStorage.getItem("emp320_config");
      if (savedConfig) setConfig(JSON.parse(savedConfig));

      const savedCompleted = localStorage.getItem("emp320_completed");
      if (savedCompleted) setCompletedTasks(JSON.parse(savedCompleted));

      const savedPostponed = localStorage.getItem("emp320_postponed");
      if (savedPostponed) setPostponedTasks(JSON.parse(savedPostponed));

      const savedCoins = localStorage.getItem("emp320_coins");
      if (savedCoins) setCoins(Number(savedCoins) || 0);

      const savedExams = localStorage.getItem("emp320_exams");
      if (savedExams) setExamScores(JSON.parse(savedExams));

      const savedExpected = localStorage.getItem("emp320_expected");
      if (savedExpected) setExpectedScores(JSON.parse(savedExpected));

      const savedNotes = localStorage.getItem("emp320_notes");
      if (savedNotes) setNotes(JSON.parse(savedNotes));

      const savedDark = localStorage.getItem("emp320_dark") === "true";
      setDarkMode(savedDark);
      if (savedDark) document.body.classList.add("dark-mode");
    } catch (err) {
      console.error("Storage load warning:", err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem("emp320_dark", String(next));
    document.body.classList.toggle("dark-mode", next);
  };

  const handleCompleteOnboarding = (newConfig) => {
    setConfig(newConfig);
    localStorage.setItem("emp320_config", JSON.stringify(newConfig));
    showToast("تم بناء خطتك الخاصة بنجاح 🚀");
  };

  const handleResetPlan = () => {
    if (window.confirm("عايز تعدل الشعبة أو التواريخ؟ (درجاتك ومذاكرتك محفوظة)")) {
      localStorage.removeItem("emp320_config");
      setConfig(null);
    }
  };

  const trackData = config ? CURRICULUM_2026[config.track] : CURRICULUM_2026.oloum;
  const subjects = trackData.subjects;

  const scheduleDays = useMemo(() => {
    if (!config) return [];
    return generateSmartSchedule({
      track: config.track,
      startDate: config.startDate,
      endDate: config.endDate,
      ratings: config.ratings,
      postponed: postponedTasks,
    });
  }, [config, postponedTasks]);

  // Auto-scroll to today
  const scrollToToday = () => {
    if (todayCardRef.current) {
      todayCardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      showToast("اليوم الحالي خارج نطاق التواريخ المحددة");
    }
  };

  useEffect(() => {
    if (config && scheduleDays.length > 0) {
      const timer = setTimeout(scrollToToday, 450);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config]);

  // Calculate overall & per-subject progress
  const { overallProgress, subjectProgress } = useMemo(() => {
    let total = 0;
    let done = 0;
    const perSubjTot = {};
    const perSubjDone = {};

    scheduleDays.forEach((day) => {
      day.tasks.forEach((t) => {
        total += 1;
        perSubjTot[t.subjectKey] = (perSubjTot[t.subjectKey] || 0) + 1;
        if (completedTasks[t.id]) {
          done += 1;
          perSubjDone[t.subjectKey] = (perSubjDone[t.subjectKey] || 0) + 1;
        }
      });
    });

    const overall = total > 0 ? Math.round((done / total) * 100) : 0;
    const subjMap = {};
    subjects.forEach((s) => {
      const st = perSubjTot[s.key] || 0;
      const sd = perSubjDone[s.key] || 0;
      subjMap[s.key] = st > 0 ? Math.round((sd / st) * 100) : 0;
    });

    return { overallProgress: overall, subjectProgress: subjMap };
  }, [scheduleDays, completedTasks, subjects]);

  const handleToggleTask = (taskId) => {
    const isNowDone = !completedTasks[taskId];
    const updated = { ...completedTasks, [taskId]: isNowDone };
    setCompletedTasks(updated);
    localStorage.setItem("emp320_completed", JSON.stringify(updated));

    if (isNowDone) {
      const nextCoins = coins + 5;
      setCoins(nextCoins);
      localStorage.setItem("emp320_coins", String(nextCoins));
      showToast("عاش يا بطل! +5 كوينز 🪙");
    }
  };

  const handlePostponeTask = (dayIdx, task) => {
    const nextDay = dayIdx + 1;
    const updatedPostponed = {
      ...postponedTasks,
      [nextDay]: [
        ...(postponedTasks[nextDay] || []),
        {
          origId: task.id,
          subjectKey: task.subjectKey,
          subjectName: task.subjectName,
          color: task.color,
          title: task.title,
          youtubeQuery: task.youtubeQuery,
        },
      ],
    };
    setPostponedTasks(updatedPostponed);
    localStorage.setItem("emp320_postponed", JSON.stringify(updatedPostponed));

    const updatedCompleted = { ...completedTasks, [task.id]: true };
    setCompletedTasks(updatedCompleted);
    localStorage.setItem("emp320_completed", JSON.stringify(updatedCompleted));

    showToast("تم ترحيل الدرس ليوم بكرة بنجاح ↪️");
  };

  const handleSessionComplete = () => {
    const nextCoins = coins + 15;
    setCoins(nextCoins);
    localStorage.setItem("emp320_coins", String(nextCoins));
    showToast("انتهت جلسة التركيز! كسبت 15 كوينز 🏆");
  };

  const handleBuyReward = (price, rewardName) => {
    if (coins < price) {
      showToast("رصيد الكوينز غير كافٍ.. ذاكر أكتر! 💪");
      return;
    }
    const nextCoins = coins - price;
    setCoins(nextCoins);
    localStorage.setItem("emp320_coins", String(nextCoins));
    showToast(`مبروك المكافأة: ${rewardName}`);
  };

  const handleUpdateExamScore = (cellKey, val) => {
    const updated = { ...examScores, [cellKey]: val };
    setExamScores(updated);
    localStorage.setItem("emp320_exams", JSON.stringify(updated));
  };

  const handleUpdateExpectedScore = (subjKey, val) => {
    const updated = { ...expectedScores, [subjKey]: val };
    setExpectedScores(updated);
    localStorage.setItem("emp320_expected", JSON.stringify(updated));
  };

  const handleSaveNotes = (field, val) => {
    const updated = { ...notes, [field]: val };
    setNotes(updated);
    localStorage.setItem("emp320_notes", JSON.stringify(updated));
  };

  if (!isLoaded) return null;

  if (!config) {
    return <OnboardingModal onComplete={handleCompleteOnboarding} />;
  }

  return (
    <>
      <div className="top-progress-bar" style={{ width: `${overallProgress}%` }} />
      {toastMsg && <div className="toast-banner">{toastMsg}</div>}

      <header className="app-header">
        <div className="header-tools">
          <button type="button" className="icon-circle-btn" onClick={toggleDarkMode} title="الوضع الليلي">
            {darkMode ? "☀️" : "🌙"}
          </button>
          <button
            type="button"
            className="icon-circle-btn"
            style={{ background: "var(--bio)" }}
            onClick={scrollToToday}
            title="الانتقال لليوم الحالي"
          >
            🎯
          </button>
        </div>

        <button type="button" className="reset-pill" onClick={handleResetPlan}>
          ⚙️ تعديل الخطة
        </button>

        <h1 style={{ margin: "0 0 6px", fontSize: "1.7rem" }}>إمبراطورية الـ 320</h1>
        <div style={{ color: "#fbbf24", fontWeight: 700, fontSize: "0.95rem" }}>
          شعبة: {trackData.label} | النظام الجديد 2026 (5 مواد)
        </div>

        <div className="stats-strip">
          <span>🏆 {coins} كوينز</span>
          <span>🔥 الإنجاز الكلي: {overallProgress}%</span>
          <span>📅 {scheduleDays.length} يوم</span>
        </div>
      </header>

      <main className="main-container">
        <PomodoroTimer onCompleteSession={handleSessionComplete} />

        {/* الجدول اليومي */}
        {scheduleDays.map((day) => {
          const doneCount = day.tasks.filter((t) => completedTasks[t.id]).length;
          return (
            <section
              key={day.dayIndex}
              ref={day.isToday ? todayCardRef : null}
              className={`day-card ${day.isToday ? "today" : ""}`}
            >
              <div className="day-header">
                <span className="date-badge">
                  {day.displayDate} {day.isToday ? "(النهاردة 🎯)" : ""}
                </span>
                <span style={{ fontWeight: 800, color: "var(--accent)", fontSize: "0.9rem" }}>
                  إنجاز: {doneCount} / {day.tasks.length}
                </span>
              </div>

              {day.tasks.map((task) => {
                const isDone = Boolean(completedTasks[task.id]);
                const ytHref = `https://www.youtube.com/results?search_query=${encodeURIComponent(
                  task.youtubeQuery
                )}`;

                return (
                  <div key={task.id} className={`task-item ${isDone ? "done" : ""}`}>
                    <div className="task-main">
                      <input
                        type="checkbox"
                        className="task-checkbox"
                        checked={isDone}
                        onChange={() => handleToggleTask(task.id)}
                      />
                      <div style={{ flex: 1 }}>
                        <span className="subject-pill" style={{ background: task.color }}>
                          {task.subjectName}
                        </span>
                        <span className="task-title">{task.title}</span>

                        {!isDone && (
                          <div className="task-actions">
                            <a
                              href={ytHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mini-btn yt-link"
                            >
                              ▶️ شرح يوتيوب
                            </a>
                            {!task.isPostponed && (
                              <button
                                type="button"
                                className="mini-btn delay-link"
                                onClick={() => handlePostponeTask(day.dayIndex, task)}
                              >
                                ↪️ تأجيل لبكرة
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          );
        })}

        <ExamsTracker
          subjects={subjects}
          examScores={examScores}
          onUpdateScore={handleUpdateExamScore}
        />
      </main>

      {/* الأزرار العائمة */}
      <button type="button" className="fab fab-br" onClick={() => setSidebarOpen(true)} title="لوحة القيادة">
        ⚙️
      </button>
      <button type="button" className="fab fab-bl" onClick={() => setAiOpen(true)} title="المساعد الذكي">
        🤖
      </button>
      <button type="button" className="fab fab-tr" onClick={() => setCalcOpen(true)} title="الآلة الحاسبة">
        🧮
      </button>
      <button type="button" className="fab fab-tl" onClick={() => setWbOpen(true)} title="السبورة">
        🖊️
      </button>

      {/* النوافذ الجانبية والمنبثقة */}
      <ControlSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        subjects={subjects}
        subjectProgress={subjectProgress}
        expectedScores={expectedScores}
        onUpdateExpectedScore={handleUpdateExpectedScore}
        coins={coins}
        onBuyReward={handleBuyReward}
        mistakesLog={notes.mistakes}
        weakLog={notes.weak}
        onSaveNotes={handleSaveNotes}
      />

      <CalculatorModal isOpen={calcOpen} onClose={() => setCalcOpen(false)} />
      <WhiteboardModal isOpen={wbOpen} onClose={() => setWbOpen(false)} />
      <AiAssistantModal
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        trackLabel={trackData.label}
      />
    </>
  );
}
