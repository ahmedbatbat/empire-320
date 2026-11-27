"use client";

import { useState, useEffect } from "react";
import { CURRICULUM_2026 } from "@/data/curriculum";

export default function OnboardingModal({ onComplete }) {
  const [track, setTrack] = useState("oloum");
  const [level, setLevel] = useState("bad");
  const [ratings, setRatings] = useState({});
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const suggestedDays = level === "bad" ? 60 : level === "mid" ? 45 : 30;
  const subjects = CURRICULUM_2026[track]?.subjects || [];

  useEffect(() => {
    const today = new Date();
    const startStr = today.toISOString().split("T")[0];
    const endObj = new Date(today);
    endObj.setDate(today.getDate() + suggestedDays);
    const endStr = endObj.toISOString().split("T")[0];

    setStartDate(startStr);
    setEndDate(endStr);
  }, [suggestedDays]);

  useEffect(() => {
    const defaultRates = {};
    subjects.forEach((s) => {
      defaultRates[s.key] = ratings[s.key] || 3;
    });
    setRatings(defaultRates);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    onComplete({
      track,
      level,
      ratings,
      startDate,
      endDate,
    });
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--bg)",
        zIndex: 10000,
        overflowY: "auto",
        padding: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="card-box"
        style={{
          width: "100%",
          maxWidth: "520px",
          borderTop: "6px solid var(--accent)",
          margin: "auto",
        }}
      >
        <h2 style={{ textAlign: "center", marginTop: 0, fontSize: "1.5rem" }}>
          🚀 خطة النظام الجديد 2026 (320 درجة)
        </h2>
        <p style={{ textAlign: "center", color: "var(--text-muted)", fontWeight: 700 }}>
          جاوب على الأسئلة دي عشان الـ AI يفصلك جدول الـ 5 مواد على مقاسك بالمللي.
        </p>

        <div style={{ marginBottom: "18px" }}>
          <label style={{ display: "block", fontWeight: 700, marginBottom: "8px" }}>
            1. إنت شعبة إيه يا بطل؟
          </label>
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "12px",
              border: "1px solid var(--border)",
              background: "var(--bg)",
              color: "var(--text)",
              fontWeight: 700,
              fontFamily: "inherit",
            }}
          >
            <option value="oloum">علمي علوم 🧬 (عربي - إنجليزي - فيزياء - كيمياء - أحياء)</option>
            <option value="reyada">علمي رياضة 📐 (عربي - إنجليزي - فيزياء - كيمياء - رياضيات)</option>
            <option value="adaby">أدبي 📚 (عربي - إنجليزي - تاريخ - جغرافيا - إحصاء)</option>
          </select>
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label style={{ display: "block", fontWeight: 700, marginBottom: "8px" }}>
            2. مستواك العام في المذاكرة حالياً؟
          </label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "12px",
              border: "1px solid var(--border)",
              background: "var(--bg)",
              color: "var(--text)",
              fontWeight: 700,
              fontFamily: "inherit",
            }}
          >
            <option value="good">دحيح وملم بالمنهج (30 يوم مراجعة وحل مكثف)</option>
            <option value="mid">عادي (45 يوم تظبيط وحل)</option>
            <option value="bad">ضايع (60 يوم بناء المنهج من الصفر)</option>
          </select>
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label style={{ display: "block", fontWeight: 700, marginBottom: "8px" }}>
            3. قيّم مستواك في كل مادة (1 = ضعيف جداً، 5 = ممتاز):
          </label>
          {subjects.map((subj) => (
            <div
              key={subj.key}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "var(--bg)",
                padding: "10px 14px",
                borderRadius: "12px",
                marginBottom: "8px",
                border: "1px solid var(--border)",
              }}
            >
              <span style={{ fontWeight: 700, color: subj.color }}>{subj.name}</span>
              <div style={{ display: "flex", gap: "6px", direction: "ltr" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatings((prev) => ({ ...prev, [subj.key]: star }))}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: "1.5rem",
                      cursor: "pointer",
                      color: (ratings[subj.key] || 3) >= star ? "var(--accent)" : "var(--border)",
                      padding: 0,
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginBottom: "20px",
            background: "var(--bg)",
            padding: "14px",
            borderRadius: "14px",
            border: "1px solid var(--bio)",
          }}
        >
          <div style={{ fontWeight: 700, color: "var(--bio)", marginBottom: "8px" }}>
            🤖 اقتراح الخوارزمية: {suggestedDays} يوم لإنهاء المنهج بضمير
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ flex: 1 }}>
              <small style={{ fontWeight: 700 }}>تاريخ البداية:</small>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "10px",
                  border: "1px solid var(--border)",
                  background: "var(--card-bg)",
                  color: "var(--text)",
                  fontWeight: 700,
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <small style={{ fontWeight: 700 }}>تاريخ النهاية:</small>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "10px",
                  border: "1px solid var(--border)",
                  background: "var(--card-bg)",
                  color: "var(--text)",
                  fontWeight: 700,
                }}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-accent"
          style={{ width: "100%", padding: "14px", fontSize: "1.15rem" }}
        >
          ✨ ابنيلي الإمبراطورية الآن
        </button>
      </form>
    </div>
  );
}
