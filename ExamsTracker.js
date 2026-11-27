"use client";

export default function ExamsTracker({ subjects, examScores, onUpdateScore }) {
  const rows = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const getRowTotal = (rowIdx) =>
    subjects.reduce((acc, s) => acc + (Number(examScores[`${rowIdx}-${s.key}`]) || 0), 0);

  return (
    <div className="card-box" style={{ overflowX: "auto" }}>
      <h3 style={{ textAlign: "center", marginTop: 0 }}>
        📈 المخطط البياني والامتحانات الاسترشادية (من 320)
      </h3>

      {/* الرسم البياني التفاعلي */}
      <div className="chart-container">
        {rows.map((r) => {
          const total = getRowTotal(r);
          const heightPct = Math.min(100, Math.round((total / 320) * 100));
          return (
            <div
              key={r}
              className="chart-bar"
              style={{ height: `${total > 0 ? Math.max(8, heightPct) : 4}%` }}
              title={`امتحان ${r}: ${total} / 320`}
            >
              {total > 0 && <span className="chart-bar-label">{total}</span>}
            </div>
          );
        })}
      </div>

      {/* جدول إدخال الدرجات */}
      <div style={{ overflowX: "auto" }}>
        <table className="exams-table">
          <thead>
            <tr>
              <th>م</th>
              {subjects.map((s) => (
                <th key={s.key} style={{ color: s.color }}>
                  {s.name} ({s.maxScore})
                </th>
              ))}
              <th style={{ color: "var(--accent)" }}>المجموع (320)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const total = getRowTotal(r);
              return (
                <tr key={r}>
                  <td style={{ fontWeight: 700 }}>{r}</td>
                  {subjects.map((s) => {
                    const cellKey = `${r}-${s.key}`;
                    return (
                      <td key={s.key}>
                        <input
                          type="number"
                          min="0"
                          max={s.maxScore}
                          className="score-input"
                          value={examScores[cellKey] ?? ""}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === "") {
                              onUpdateScore(cellKey, "");
                              return;
                            }
                            const clamped = Math.max(0, Math.min(s.maxScore, Number(raw)));
                            onUpdateScore(cellKey, clamped);
                          }}
                        />
                      </td>
                    );
                  })}
                  <td style={{ fontWeight: 900, color: "var(--accent)" }}>{total}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
