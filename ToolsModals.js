"use client";

import { useState, useRef, useEffect } from "react";

export function CalculatorModal({ isOpen, onClose }) {
  const [expr, setExpr] = useState("");
  if (!isOpen) return null;

  const handlePress = (val) => {
    if (val === "C") {
      setExpr("");
    } else if (val === "=") {
      try {
        if (/^[0-9+\-*/.() ]+$/.test(expr)) {
          // eslint-disable-next-line no-new-func
          const res = Function(`"use strict"; return (${expr})`)();
          setExpr(String(res));
        }
      } catch {
        setExpr("Error");
      }
    } else {
      setExpr((prev) => (prev === "Error" ? val : prev + val));
    }
  };

  const keys = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "C", "0", ".", "+"];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>🧮 آلة حاسبة سريعة</h3>
        <input
          type="text"
          readOnly
          value={expr}
          style={{
            width: "100%",
            padding: "14px",
            fontSize: "1.6rem",
            textAlign: "left",
            borderRadius: "12px",
            border: "1px solid var(--border)",
            fontFamily: "monospace",
            marginBottom: "12px",
            background: "var(--bg)",
            color: "var(--text)",
          }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px" }}>
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              className="btn btn-neutral"
              style={{ fontSize: "1.2rem" }}
              onClick={() => handlePress(k)}
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            className="btn btn-bio"
            style={{ gridColumn: "span 4", fontSize: "1.3rem" }}
            onClick={() => handlePress("=")}
          >
            =
          </button>
        </div>
        <button
          type="button"
          className="btn btn-neutral"
          style={{ marginTop: "12px", width: "100%" }}
          onClick={onClose}
        >
          إغلاق
        </button>
      </div>
    </div>
  );
}

export function WhiteboardModal({ isOpen, onClose }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const [color, setColor] = useState("#10b981");
  const [brushSize, setBrushSize] = useState(3);

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  }, [isOpen]);

  if (!isOpen) return null;

  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return { x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY };
  };

  const startDraw = (e) => {
    isDrawingRef.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.stroke();
  };

  const stopDraw = () => {
    isDrawingRef.current = false;
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#111",
        zIndex: 3000,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div className="wb-portrait-warning">
        <h2 style={{ color: "var(--accent)" }}>⚠️ اقلب الموبايل بالعرض (Landscape)</h2>
        <p>السبورة الاحترافية بتشتغل بكامل الشاشة في الوضع الأفقي.</p>
        <button type="button" className="btn btn-accent" onClick={onClose}>
          رجوع للمنصة
        </button>
      </div>

      <div
        style={{
          background: "#000",
          color: "#fff",
          padding: "10px 14px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontWeight: 700 }}>🖊️ سبورة الشرح والمسائل</span>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <input
            type="range"
            min="1"
            max="15"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
          />
          <button type="button" className="btn btn-neutral" onClick={() => setColor("#1a1a1a")}>
            ممحاة
          </button>
          <button type="button" className="btn btn-neutral" onClick={clearBoard}>
            مسح الكل
          </button>
          <button
            type="button"
            className="btn"
            style={{ background: "var(--danger)", color: "#fff" }}
            onClick={onClose}
          >
            إغلاق
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={stopDraw}
        onMouseLeave={stopDraw}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={stopDraw}
        style={{ flex: 1, background: "#1a1a1a", touchAction: "none", cursor: "crosshair" }}
      />
    </div>
  );
}

export function AiAssistantModal({ isOpen, onClose, trackLabel }) {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: `أهلاً بك يا بطل (${trackLabel})! اكتب أي مسألة حسابية أو كلمة "تسميع" أو استفسار في منهج 2026.`,
    },
  ]);
  const [input, setInput] = useState("");

  if (!isOpen) return null;

  const sendMessage = () => {
    const q = input.trim();
    if (!q) return;
    setInput("");
    const next = [...messages, { role: "user", text: q }];
    setMessages(next);

    setTimeout(() => {
      let reply = "التزم بجدولك اليومي وراجع مفاهيم كتاب الوزارة وبنك المعرفة المصري.";
      if (q.includes("تسميع")) {
        reply = "جاهز للتسميع! اكتب القانون أو التعريف أو المصطلح الإنجليزي وأنا أراجعه معاك.";
      } else if (/^[0-9+\-*/.() ]+$/.test(q)) {
        try {
          // eslint-disable-next-line no-new-func
          const ans = Function(`"use strict"; return (${q})`)();
          reply = `ناتج العملية الحسابية = ${ans}`;
        } catch {
          reply = "تأكد من صيغة المعادلة الحسابية.";
        }
      }
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    }, 500);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "var(--card-bg)",
        zIndex: 3000,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          background: "#0f172a",
          color: "#fff",
          padding: "14px 18px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontWeight: 700 }}>🤖 مساعد الثانوية الذكي 2026</span>
        <button
          type="button"
          onClick={onClose}
          style={{ background: "none", border: "none", color: "#fff", fontSize: "1.4rem", cursor: "pointer" }}
        >
          ✕
        </button>
      </div>

      <div
        style={{
          flex: 1,
          padding: "16px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          background: "var(--bg)",
        }}
      >
        {messages.map((m, idx) => (
          <div
            key={idx}
            style={{
              maxWidth: "82%",
              padding: "12px 16px",
              borderRadius: "16px",
              alignSelf: m.role === "user" ? "flex-start" : "flex-end",
              background: m.role === "user" ? "var(--bio)" : "var(--card-bg)",
              color: m.role === "user" ? "#ffffff" : "var(--text)",
              border: m.role === "bot" ? "1px solid var(--border)" : "none",
              fontWeight: 600,
            }}
          >
            {m.text}
          </div>
        ))}
      </div>

      <div
        style={{
          padding: "12px",
          display: "flex",
          gap: "10px",
          borderTop: "1px solid var(--border)",
          background: "var(--card-bg)",
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="اكتب سؤالك هنا..."
          style={{
            flex: 1,
            padding: "12px 16px",
            borderRadius: "999px",
            border: "1px solid var(--border)",
            background: "var(--bg)",
            color: "var(--text)",
            fontFamily: "inherit",
          }}
        />
        <button type="button" className="btn btn-bio" onClick={sendMessage}>
          إرسال
        </button>
      </div>
    </div>
  );
}
