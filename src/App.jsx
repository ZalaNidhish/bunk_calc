import { useState, useRef, useEffect } from "react";

function SpinnerWheel() {
  const canvasRef = useRef(null);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const angleRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef(null);

  const segments = [
    { label: "BUNK IT", color: "#ef4444", emoji: "😈" },
    { label: "NO BUNK", color: "#22c55e", emoji: "📖" },
    { label: "BUNK IT", color: "#f97316", emoji: "🎉" },
    { label: "NO BUNK", color: "#3b82f6", emoji: "✍️" },
    { label: "BUNK IT", color: "#a855f7", emoji: "🏖️" },
    { label: "NO BUNK", color: "#14b8a6", emoji: "🧠" },
  ];

  const draw = (angle) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = cx - 10;
    const segAngle = (Math.PI * 2) / segments.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    segments.forEach((seg, i) => {
      const start = angle + i * segAngle;
      const end = start + segAngle;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.strokeStyle = "#0a0a14";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + segAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "white";
      ctx.font = "bold 12px 'Syne', sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.5)";
      ctx.shadowBlur = 4;
      ctx.fillText(seg.label, r - 14, 5);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(99,102,241,0.6)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#0a0a14";
    ctx.fill();
    ctx.strokeStyle = "#6366f1";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = "18px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🎰", cx, cy);

    ctx.beginPath();
    ctx.moveTo(cx + r + 10, cy);
    ctx.lineTo(cx + r - 10, cy - 12);
    ctx.lineTo(cx + r - 10, cy + 12);
    ctx.closePath();
    ctx.fillStyle = "#facc15";
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  useEffect(() => { draw(angleRef.current); }, []);

  const spin = () => {
    if (spinning) return;
    setResult(null);
    setSpinning(true);
    velRef.current = 0.22 + Math.random() * 0.18;

    const animate = () => {
      angleRef.current += velRef.current;
      velRef.current *= 0.987;
      draw(angleRef.current);
      if (velRef.current > 0.003) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setSpinning(false);
        const norm = ((-angleRef.current % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const segAngle = (Math.PI * 2) / segments.length;
        const idx = Math.floor(norm / segAngle) % segments.length;
        setResult(segments[idx]);
      }
    };
    rafRef.current = requestAnimationFrame(animate);
  };

  const isBunk = result?.label.includes("BUNK");

  return (
    <div style={{ textAlign: "center" }}>
      <p style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", marginBottom: "1.25rem" }}>
        Still confused? Let fate decide 🔮
      </p>
      <canvas
        ref={canvasRef} width={260} height={260}
        style={{ display: "block", margin: "0 auto", cursor: spinning ? "not-allowed" : "pointer" }}
        onClick={spin}
      />
      <button
        onClick={spin} disabled={spinning}
        style={{
          marginTop: "1.25rem",
          background: spinning ? "rgba(99,102,241,0.3)" : "linear-gradient(135deg, #6366f1, #a855f7)",
          border: "none", color: "white", borderRadius: "14px",
          padding: "0.8rem 2.5rem",
          fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "1rem",
          cursor: spinning ? "not-allowed" : "pointer", letterSpacing: "0.05em",
          boxShadow: spinning ? "none" : "0 0 20px rgba(99,102,241,0.4)", transition: "all 0.2s",
        }}
      >
        {spinning ? "Spinning... 🌀" : "Spin the Wheel!"}
      </button>

      {result && (
        <div style={{
          marginTop: "1.25rem", padding: "1.25rem",
          background: isBunk ? "rgba(239,68,68,0.12)" : "rgba(34,197,94,0.12)",
          border: `2px solid ${isBunk ? "#ef4444" : "#22c55e"}`,
          borderRadius: "18px", animation: "popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "0.4rem" }}>{result.emoji}</div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: isBunk ? "#f87171" : "#4ade80", marginBottom: "0.3rem" }}>
            {result.label}
          </div>
          <div style={{ color: "#94a3b8", fontFamily: "'DM Sans', sans-serif", fontSize: "0.82rem" }}>
            {isBunk ? "The universe says go home. But check your % first! 😅" : "Destiny demands your presence. Show up! 💪"}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [total, setTotal] = useState("");
  const [attended, setAttended] = useState("");
  const [result, setResult] = useState(null);
  const [shake, setShake] = useState(false);

  const check = () => {
    const t = parseInt(total);
    const a = parseInt(attended);
    if (!t || isNaN(a) || a > t || t <= 0 || a < 0) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    const pct = (a / t) * 100;
    const isSafe = pct >= 75;
    if (isSafe) {
      const maxBunks = Math.floor(a / 0.75 - t);
      setResult({ isSafe, pct: pct.toFixed(1), maxBunks });
    } else {
      const needed = Math.ceil((0.75 * t - a) / 0.25);
      setResult({ isSafe, pct: pct.toFixed(1), needed });
    }
  };

  const reset = () => { setTotal(""); setAttended(""); setResult(null); };
  const pctNum = result ? parseFloat(result.pct) : 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a14; min-height: 100vh; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input:focus { border-color: rgba(99,102,241,0.7) !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important; outline: none; }
        @keyframes popIn {
          0% { transform: scale(0.75) translateY(10px); opacity: 0; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        @keyframes slideUp {
          from { transform: translateY(40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .main-card { animation: slideUp 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "2rem 1rem",
        background: "radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, transparent 60%), #0a0a14",
      }}>
        <div style={{ width: "100%", maxWidth: "460px" }}>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <div style={{
              display: "inline-block",
              background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.35)",
              borderRadius: "99px", padding: "0.3rem 1rem",
              color: "#818cf8", fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.78rem", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "1rem",
            }}>
              75% OR BUST 🎓
            </div>
            <h1 style={{
              fontFamily: "'Syne', sans-serif", fontWeight: 900,
              fontSize: "clamp(2.2rem, 8vw, 3.2rem)", color: "#e2e8f0", lineHeight: 1.1, marginBottom: "0.6rem",
            }}>
              Bunk{" "}
              <span style={{ background: "linear-gradient(135deg, #6366f1 0%, #ec4899 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Calculator
              </span>
            </h1>
            <p style={{ color: "#475569", fontFamily: "'DM Sans', sans-serif", fontSize: "0.9rem", lineHeight: 1.6 }}>
              find out if you can afford to disappear today 👻
            </p>
          </div>

          {/* Main Card */}
          <div className="main-card" style={{
            background: "linear-gradient(145deg, #111827 0%, #0f172a 100%)",
            border: "1.5px solid #1e293b", borderRadius: "28px", padding: "2rem",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.03)",
            marginBottom: "1.25rem",
          }}>

            <div style={{ display: "flex", gap: "1rem", marginBottom: "1.25rem" }}>
              {[
                { label: "Total Classes", val: total, set: setTotal, placeholder: "e.g. 40" },
                { label: "Classes Attended", val: attended, set: setAttended, placeholder: "e.g. 28" },
              ].map(({ label, val, set, placeholder }) => (
                <div key={label} style={{ flex: 1 }}>
                  <label style={{
                    display: "block", color: "#64748b", fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.72rem", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.5rem",
                  }}>{label}</label>
                  <input
                    type="number" value={val}
                    onChange={(e) => { set(e.target.value); setResult(null); }}
                    onKeyDown={(e) => e.key === "Enter" && check()}
                    placeholder={placeholder}
                    style={{
                      width: "100%", background: "rgba(255,255,255,0.05)",
                      border: "1.5px solid rgba(255,255,255,0.08)", borderRadius: "14px",
                      padding: "0.85rem 1rem", color: "#e2e8f0",
                      fontFamily: "'DM Sans', sans-serif", fontSize: "1.1rem", fontWeight: 500,
                      transition: "border-color 0.2s, box-shadow 0.2s",
                    }}
                  />
                </div>
              ))}
            </div>

            <button
              onClick={check}
              style={{
                width: "100%",
                background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                border: "none", color: "white", borderRadius: "16px", padding: "1rem",
                fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "1rem",
                cursor: "pointer", letterSpacing: "0.04em",
                boxShadow: "0 4px 20px rgba(99,102,241,0.35)", transition: "transform 0.15s, box-shadow 0.15s",
                animation: shake ? "shake 0.5s ease" : "none",
              }}
              onMouseOver={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(99,102,241,0.5)"; }}
              onMouseOut={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(99,102,241,0.35)"; }}
            >
              Check My Attendance →
            </button>

            {result && (
              <div style={{ marginTop: "1.5rem", animation: "popIn 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
                  <span style={{ color: "#64748b", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem" }}>Your attendance</span>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: "1.8rem", color: result.isSafe ? "#4ade80" : "#f87171", lineHeight: 1 }}>
                    {result.pct}%
                  </span>
                </div>

                <div style={{ position: "relative", background: "rgba(255,255,255,0.07)", borderRadius: "99px", height: "10px", overflow: "hidden", marginBottom: "0.5rem" }}>
                  <div style={{
                    width: `${Math.min(pctNum, 100)}%`, height: "100%",
                    background: result.isSafe ? "linear-gradient(90deg, #4ade80, #22d3ee)" : "linear-gradient(90deg, #f87171, #fb923c)",
                    borderRadius: "99px", transition: "width 1.2s cubic-bezier(0.16,1,0.3,1)",
                    boxShadow: result.isSafe ? "0 0 12px rgba(74,222,128,0.5)" : "0 0 12px rgba(248,113,113,0.5)",
                  }} />
                  <div style={{ position: "absolute", left: "75%", top: 0, bottom: 0, width: "2px", background: "rgba(250,204,21,0.8)" }} />
                </div>
                <div style={{ textAlign: "right", marginBottom: "1.25rem" }}>
                  <span style={{ color: "#facc15", fontFamily: "'DM Sans', sans-serif", fontSize: "0.7rem" }}>← 75% min</span>
                </div>

                <div style={{
                  background: result.isSafe ? "rgba(74,222,128,0.07)" : "rgba(248,113,113,0.07)",
                  border: `1.5px solid ${result.isSafe ? "rgba(74,222,128,0.25)" : "rgba(248,113,113,0.25)"}`,
                  borderRadius: "16px", padding: "1.25rem",
                }}>
                  {result.isSafe ? (
                    <>
                      <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                        {result.maxBunks === 0 ? "😬" : result.maxBunks <= 2 ? "😎" : "🤑"}
                      </div>
                      <p style={{ color: "#86efac", fontFamily: "'DM Sans', sans-serif", fontSize: "0.95rem", lineHeight: 1.6 }}>
                        {result.maxBunks === 0
                          ? "You're sitting exactly at 75%. One more skip and you're cooked. Don't even breathe wrong. 💀"
                          : <>You can bunk{" "}<strong style={{ color: "#4ade80", fontSize: "1.1rem" }}>{result.maxBunks} more class{result.maxBunks > 1 ? "es" : ""}</strong>{" "}and still stay safe.{result.maxBunks >= 5 ? " Living the dream 🌴" : " Use them wisely!"}</>
                        }
                      </p>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                        {result.needed >= 20 ? "💀" : result.needed >= 10 ? "😭" : "😰"}
                      </div>
                      <p style={{ color: "#fca5a5", fontFamily: "'DM Sans', sans-serif", fontSize: "0.95rem", lineHeight: 1.6 }}>
                        You need to attend{" "}
                        <strong style={{ color: "#f87171", fontSize: "1.1rem" }}>{result.needed} consecutive class{result.needed > 1 ? "es" : ""}</strong>{" "}
                        without a single bunk to hit 75%.{" "}
                        {result.needed >= 15 ? "No vacations. No Netflix. Just lectures. 📚" : "Time to stop ghost-moding 👻"}
                      </p>
                    </>
                  )}
                </div>

                <button
                  onClick={reset}
                  style={{
                    marginTop: "1rem", width: "100%", background: "transparent",
                    border: "1.5px solid #1e293b", color: "#64748b", borderRadius: "12px",
                    padding: "0.65rem", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem",
                    cursor: "pointer", transition: "border-color 0.2s, color 0.2s",
                  }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = "#334155"; e.currentTarget.style.color = "#94a3b8"; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = "#1e293b"; e.currentTarget.style.color = "#64748b"; }}
                >
                  ↺ Reset
                </button>
              </div>
            )}
          </div>

          {/* Spinner Card */}
          <div style={{
            background: "linear-gradient(145deg, #111827 0%, #0f172a 100%)",
            border: "1.5px solid #1e293b", borderRadius: "28px", padding: "2rem",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.03)",
          }}>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "1.3rem", color: "#e2e8f0", textAlign: "center", marginBottom: "0.25rem" }}>
              🎡 The Bunk Oracle
            </h2>
            <SpinnerWheel />
          </div>

          <p style={{ textAlign: "center", marginTop: "2rem", color: "#1e293b", fontFamily: "'DM Sans', sans-serif", fontSize: "0.75rem" }}>
            made for professional bunk artists 🎨
          </p>
        </div>
      </div>
    </>
  );
}
