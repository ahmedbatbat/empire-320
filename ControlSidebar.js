"use client";

export default function ControlSidebar({
  isOpen,
  onClose,
  subjects,
  subjectProgress,
  expectedScores,
  onUpdateExpectedScore,
  coins,
  onBuyReward,
  mistakesLog,
  weakLog,
  onSaveNotes,
}) {
  if (!isOpen) return null;

  const totalExpected = subjects.reduce(
    (acc, s) => acc + (Number(expectedScores[s.key]) || 0),
    0
  );
  const percentage = ((totalExpected / 320) * 100).toFixed(1);

  return (
    <>
      <div className="overlay-backdrop" onClick={onClose} />
      <aside className="sidebar-drawer">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0, color: "var(--accent)" }}>لوحة القيادة 🚀</h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: "var(--text)",
            }}
          >
            ✕
          </button>
        </div>

        {/* تقدم كل مادة */}
        <div style={{ marginTop: "20px", paddingBottom: "16px", borderBottom: "1px solid var(--border)" }}>
          <h3 style={{ marginTop: 0 }}>📊 نسبة التقدم في كل مادة</h3>
          {subjects.map((s) => {
            const pct = subjectProgress[s.key] || 0;
            return (
              <div key={s.key} style={{ marginBottom: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "0.9rem" }}>
                  <span>{s.name}</span>
                  <span style={{ color: s.color }}>{pct}%</span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: "8px",
                    background: "var(--border)",
                    borderRadius: "999px",
                    overflow: "hidden",
                    marginTop: "5px",
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: "100%",
                      background: s.color,
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* توقع الدرجات والنسبة المئوية */}
        <div style={{ marginTop: "18px", paddingBottom: "16px", borderBottom: "1px solid var(--border)" }}>
          <h3 style={{ marginTop: 0 }}>🎯 توقع المجموع والنسبة (من 320)</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            {subjects.map((s) => (
              <div key={s.key}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "4px" }}>
                  {s.name} ({s.maxScore})
                </label>
                <input
                  type="number"
                  min="0"
                  max={s.maxScore}
                  value={expectedScores[s.key] ?? ""}
                  placeholder={`من ${s.maxScore}`}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === "") {
                      onUpdateExpectedScore(s.key, "");
                      return;
                    }
                    const val = Math.max(0, Math.min(s.maxScore, Number(raw)));
                    onUpdateExpectedScore(s.key, val);
                  }}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "10px",
                    border: "1px solid var(--border)",
                    textAlign: "center",
                    fontWeight: 700,
                    background: "var(--bg)",
                    color: "var(--text)",
                  }}
                />
              </div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: "14px" }}>
            <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "var(--bio)" }}>
              {totalExpected} / 320
            </div>
            <div
              style={{
                fontSize: "1.3rem",
                fontWeight: 800,
                color: Number(percentage) >= 94 ? "var(--bio)" : "var(--accent)",
              }}
            >
              {percentage}%
            </div>
          </div>
        </div>

        {/* متجر الكوينز */}
        <div style={{ marginTop: "18px", paddingBottom: "16px", borderBottom: "1px solid var(--border)" }}>
          <h3 style={{ marginTop: 0 }}>🛒 متجر الكوينز (رصيدك: {coins} 🪙)</h3>
          <button
            type="button"
            className="btn btn-neutral"
            style={{ width: "100%", marginBottom: "8px", textAlign: "right" }}
            onClick={() => onBuyReward(50, "نص ساعة راحة وموبايل 📱")}
          >
            📱 نص ساعة راحة وموبايل (50 كوينز)
          </button>
          <button
            type="button"
            className="btn btn-neutral"
            style={{ width: "100%", textAlign: "right" }}
            onClick={() => onBuyReward(100, "خروجة أو ماتش كورة ⚽")}
          >
            ⚽ خروجة أو ماتش كورة (100 كوينز)
          </button>
        </div>

        {/* كشكول الأخطاء ونقاط الضعف */}
        <div style={{ marginTop: "18px" }}>
          <h3 style={{ marginTop: 0 }}>📓 كشكول الأخطاء والتريكات</h3>
          <textarea
            value={mistakesLog}
            onChange={(e) => onSaveNotes("mistakes", e.target.value)}
            placeholder="اكتب أهم الأفكار والمسائل اللي غلطت فيها..."
            style={{
              width: "100%",
              height: "85px",
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid var(--border)",
              background: "var(--bg)",
              color: "var(--text)",
              fontFamily: "inherit",
              marginBottom: "14px",
            }}
          />

          <h3 style={{ marginTop: 0 }}>🚧 صندوق نقاط الضعف</h3>
          <textarea
            value={weakLog}
            onChange={(e) => onSaveNotes("weak", e.target.value)}
            placeholder="دروس أو أبواب محتاجة مراجعة إضافية..."
            style={{
              width: "100%",
              height: "85px",
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid var(--border)",
              background: "var(--bg)",
              color: "var(--text)",
              fontFamily: "inherit",
            }}
          />
        </div>
      </aside>
    </>
  );
}
