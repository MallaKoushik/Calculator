import { useState, useEffect, useCallback } from "react";

const FONT_IMPORT = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Share+Tech+Mono&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

body { background: #000; }

@keyframes flicker {
  0%, 100% { opacity: 1; }
  92% { opacity: 1; }
  93% { opacity: 0.85; }
  94% { opacity: 1; }
  96% { opacity: 0.9; }
  97% { opacity: 1; }
}

@keyframes scanline {
  0% { transform: translateY(-100%); }
  100% { transform: translateY(100vh); }
}

@keyframes pulse-ring {
  0% { box-shadow: 0 0 0 0 rgba(0,255,255,0.4); }
  70% { box-shadow: 0 0 0 10px rgba(0,255,255,0); }
  100% { box-shadow: 0 0 0 0 rgba(0,255,255,0); }
}

@keyframes boot {
  0% { opacity: 0; transform: scaleY(0.02); filter: brightness(4); }
  15% { opacity: 1; transform: scaleY(0.02); filter: brightness(4); }
  30% { transform: scaleY(1.02); filter: brightness(1.5); }
  50% { transform: scaleY(0.99); }
  70% { transform: scaleY(1.005); }
  100% { transform: scaleY(1); filter: brightness(1); opacity: 1; }
}

@keyframes glitch {
  0% { clip-path: inset(0 0 100% 0); transform: translate(0); }
  10% { clip-path: inset(20% 0 50% 0); transform: translate(-2px, 1px); }
  20% { clip-path: inset(60% 0 10% 0); transform: translate(2px, -1px); }
  30% { clip-path: inset(40% 0 30% 0); transform: translate(-1px, 2px); }
  40% { clip-path: inset(10% 0 70% 0); transform: translate(1px, -2px); }
  50% { clip-path: inset(80% 0 5% 0); transform: translate(-2px, 1px); }
  60% { clip-path: inset(30% 0 50% 0); transform: translate(0); }
  100% { clip-path: inset(0 0 0 0); transform: translate(0); }
}

@keyframes neon-flicker {
  0%, 100% { text-shadow: 0 0 7px #0ff, 0 0 15px #0ff, 0 0 30px #0ff; }
  50% { text-shadow: 0 0 5px #0ff, 0 0 10px #0ff; }
}

@keyframes rotate-border {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes btn-press {
  0% { transform: scale(1); }
  40% { transform: scale(0.92); }
  100% { transform: scale(1); }
}

.calc-btn:active { animation: btn-press 0.15s ease; }

@keyframes display-flash {
  0%, 100% { background: rgba(0, 255, 255, 0.04); }
  50% { background: rgba(0, 255, 255, 0.08); }
}

@keyframes history-slide {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}
`;

const ops = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => (b === 0 ? "ERR:DIV0" : a / b),
  "^": (a, b) => Math.pow(a, b),
  "%": (a, b) => a % b,
};

function formatNum(n) {
  if (typeof n === "string") return n;
  if (!isFinite(n)) return "OVERFLOW";
  const s = parseFloat(n.toPrecision(12));
  if (Math.abs(s) >= 1e12 || (Math.abs(s) < 1e-6 && s !== 0)) return s.toExponential(4);
  return s.toString();
}

export default function FuturisticCalculator() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [operand, setOperand] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState([]);
  const [mode, setMode] = useState("standard");
  const [memory, setMemory] = useState(0);
  const [booted, setBooted] = useState(false);
  const [glitching, setGlitching] = useState(false);
  const [pressedKey, setPressedKey] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => setBooted(true), 200);
    return () => clearTimeout(t);
  }, []);

  const triggerGlitch = () => {
    setGlitching(true);
    setTimeout(() => setGlitching(false), 400);
  };

  const flashKey = (k) => {
    setPressedKey(k);
    setTimeout(() => setPressedKey(null), 150);
  };

  const inputDigit = useCallback((digit) => {
    flashKey(digit);
    if (waitingForOperand) {
      setDisplay(String(digit));
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? String(digit) : display + digit);
    }
  }, [display, waitingForOperand]);

  const inputDot = useCallback(() => {
    flashKey(".");
    if (waitingForOperand) { setDisplay("0."); setWaitingForOperand(false); return; }
    if (!display.includes(".")) setDisplay(display + ".");
  }, [display, waitingForOperand]);

  const toggleSign = useCallback(() => {
    flashKey("±");
    const val = parseFloat(display);
    if (val !== 0) setDisplay(formatNum(-val));
  }, [display]);

  const inputPercent = useCallback(() => {
    flashKey("percent");
    setDisplay(formatNum(parseFloat(display) / 100));
  }, [display]);

  const handleOperator = useCallback((nextOp) => {
    flashKey(nextOp);
    const curr = parseFloat(display);
    if (operand !== null && !waitingForOperand && operator) {
      const result = ops[operator](operand, curr);
      const res = typeof result === "string" ? result : formatNum(result);
      setDisplay(res);
      setExpression(`${formatNum(operand)} ${operator} ${formatNum(curr)} =`);
      setOperand(typeof result === "string" ? 0 : result);
      addHistory(`${formatNum(operand)} ${operator} ${formatNum(curr)}`, res);
      triggerGlitch();
    } else {
      setOperand(curr);
    }
    setExpression(formatNum(curr) + " " + nextOp);
    setWaitingForOperand(true);
    setOperator(nextOp);
  }, [display, operand, operator, waitingForOperand]);

  const handleEquals = useCallback(() => {
    flashKey("=");
    if (operator && operand !== null) {
      const curr = parseFloat(display);
      const result = ops[operator](operand, curr);
      const res = typeof result === "string" ? result : formatNum(result);
      const expr = `${formatNum(operand)} ${operator} ${formatNum(curr)}`;
      setExpression(expr + " =");
      setDisplay(res);
      addHistory(expr, res);
      setOperand(null);
      setOperator(null);
      setWaitingForOperand(true);
      triggerGlitch();
    }
  }, [display, operand, operator]);

  const handleClear = useCallback(() => {
    flashKey("AC");
    setDisplay("0");
    setExpression("");
    setOperand(null);
    setOperator(null);
    setWaitingForOperand(false);
  }, []);

  const handleBackspace = useCallback(() => {
    flashKey("⌫");
    if (!waitingForOperand) {
      setDisplay(display.length > 1 ? display.slice(0, -1) : "0");
    }
  }, [display, waitingForOperand]);

  const addHistory = (expr, result) => {
    setHistory(h => [{expr, result, id: Date.now()}, ...h].slice(0, 8));
  };

  const sciFunc = useCallback((fn) => {
    flashKey(fn);
    const val = parseFloat(display);
    const funcs = {
      sin: v => Math.sin(v * Math.PI / 180),
      cos: v => Math.cos(v * Math.PI / 180),
      tan: v => Math.tan(v * Math.PI / 180),
      ln: v => v > 0 ? Math.log(v) : "ERR",
      log: v => v > 0 ? Math.log10(v) : "ERR",
      "√": v => v >= 0 ? Math.sqrt(v) : "ERR",
      "x²": v => v * v,
      "1/x": v => v !== 0 ? 1 / v : "ERR:DIV0",
      "π": () => Math.PI,
      "e": () => Math.E,
      "n!": v => {
        if (v < 0 || !Number.isInteger(v)) return "ERR";
        if (v > 170) return "OVERFLOW";
        let r = 1; for (let i = 2; i <= v; i++) r *= i; return r;
      },
      "abs": v => Math.abs(v),
    };
    if (funcs[fn]) {
      const result = funcs[fn](val);
      const res = typeof result === "string" ? result : formatNum(result);
      addHistory(`${fn}(${formatNum(val)})`, res);
      setDisplay(res);
      setWaitingForOperand(true);
      triggerGlitch();
    }
  }, [display]);

  const memOp = useCallback((op) => {
    flashKey("mem" + op);
    if (op === "MC") setMemory(0);
    else if (op === "MR") { setDisplay(formatNum(memory)); setWaitingForOperand(false); }
    else if (op === "M+") setMemory(memory + parseFloat(display));
    else if (op === "M-") setMemory(memory - parseFloat(display));
    else if (op === "MS") setMemory(parseFloat(display));
  }, [display, memory]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ("0123456789".includes(e.key)) inputDigit(e.key);
      else if (e.key === ".") inputDot();
      else if (e.key === "+" ) handleOperator("+");
      else if (e.key === "-") handleOperator("-");
      else if (e.key === "*") handleOperator("×");
      else if (e.key === "/") { e.preventDefault(); handleOperator("÷"); }
      else if (e.key === "Enter" || e.key === "=") handleEquals();
      else if (e.key === "Escape") handleClear();
      else if (e.key === "Backspace") handleBackspace();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputDigit, inputDot, handleOperator, handleEquals, handleClear, handleBackspace]);

  const numBtn = (digit) => (
    <Button
      label={String(digit)} accent="normal"
      onPress={() => inputDigit(String(digit))}
      pressed={pressedKey === String(digit)}
    />
  );

  return (
    <>
      <style>{FONT_IMPORT}</style>
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: "#000", fontFamily: "'Orbitron', monospace",
        animation: booted ? "flicker 8s infinite" : "none",
        padding: "20px",
      }}>
        {/* Grid bg */}
        <div style={{
          position: "fixed", inset: 0, zIndex: 0,
          backgroundImage: `
            linear-gradient(rgba(0,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
          pointerEvents: "none",
        }} />
        {/* Radial glow center */}
        <div style={{
          position: "fixed", inset: 0, zIndex: 0,
          background: "radial-gradient(ellipse at center, rgba(0,50,80,0.4) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div style={{
          position: "relative", zIndex: 1, width: "100%", maxWidth: mode === "sci" ? 540 : 380,
          animation: booted ? "boot 0.8s ease-out forwards" : "none",
        }}>
          {/* Outer border frame */}
          <div style={{
            position: "relative",
            background: "linear-gradient(145deg, rgba(0,30,40,0.95), rgba(0,10,20,0.98))",
            border: "1px solid rgba(0,255,255,0.25)",
            borderRadius: 16,
            padding: 2,
            boxShadow: `0 0 30px rgba(0,255,255,0.12), 0 0 60px rgba(0,200,255,0.06), inset 0 1px 0 rgba(0,255,255,0.15)`,
          }}>
            {/* Corner accents */}
            {["topLeft","topRight","bottomLeft","bottomRight"].map(pos => (
              <div key={pos} style={{
                position: "absolute",
                width: 16, height: 16, zIndex: 10,
                ...(pos === "topLeft" ? {top: -1, left: -1, borderTop: "2px solid #0ff", borderLeft: "2px solid #0ff", borderRadius: "4px 0 0 0"} :
                   pos === "topRight" ? {top: -1, right: -1, borderTop: "2px solid #0ff", borderRight: "2px solid #0ff", borderRadius: "0 4px 0 0"} :
                   pos === "bottomLeft" ? {bottom: -1, left: -1, borderBottom: "2px solid #0ff", borderLeft: "2px solid #0ff", borderRadius: "0 0 0 4px"} :
                   {bottom: -1, right: -1, borderBottom: "2px solid #0ff", borderRight: "2px solid #0ff", borderRadius: "0 0 4px 0"}),
              }} />
            ))}

            <div style={{
              background: "rgba(0,8,16,0.98)", borderRadius: 14,
              padding: "20px",
              overflow: "hidden",
            }}>
              {/* Header */}
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                marginBottom: 16,
              }}>
                <div style={{
                  fontFamily: "'Orbitron', monospace", fontSize: 9, fontWeight: 700,
                  color: "rgba(0,255,255,0.5)", letterSpacing: "0.3em", textTransform: "uppercase",
                }}>
                  CALC-7X ◆ SYSTEM ACTIVE
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {["standard", "sci"].map(m => (
                    <button key={m} onClick={() => setMode(m)} style={{
                      fontFamily: "'Orbitron', monospace", fontSize: 8, fontWeight: 700,
                      letterSpacing: "0.15em", padding: "4px 10px", cursor: "pointer",
                      background: mode === m ? "rgba(0,255,255,0.15)" : "transparent",
                      border: `1px solid ${mode === m ? "rgba(0,255,255,0.6)" : "rgba(0,255,255,0.15)"}`,
                      color: mode === m ? "#0ff" : "rgba(0,255,255,0.35)",
                      borderRadius: 4, transition: "all 0.2s",
                      textTransform: "uppercase",
                    }}>
                      {m === "standard" ? "STD" : "SCI"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Display */}
              <div style={{
                background: "rgba(0,20,30,0.8)",
                border: "1px solid rgba(0,255,255,0.2)",
                borderRadius: 8, padding: "12px 16px",
                marginBottom: 16, position: "relative",
                overflow: "hidden",
                animation: "display-flash 3s ease-in-out infinite",
              }}>
                {/* Scanline */}
                <div style={{
                  position: "absolute", left: 0, right: 0, height: 2,
                  background: "linear-gradient(transparent, rgba(0,255,255,0.06), transparent)",
                  animation: "scanline 3s linear infinite",
                  pointerEvents: "none",
                }} />
                {/* Expression */}
                <div style={{
                  fontFamily: "'Share Tech Mono', monospace", fontSize: 12,
                  color: "rgba(0,255,255,0.45)", textAlign: "right",
                  minHeight: 18, letterSpacing: "0.05em",
                  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  marginBottom: 4,
                }}>
                  {expression || (memory !== 0 ? `M: ${formatNum(memory)}` : "\u00a0")}
                </div>
                {/* Main display */}
                <div style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: display.length > 14 ? 18 : display.length > 10 ? 24 : 36,
                  fontWeight: 400, color: "#0ff",
                  textAlign: "right", letterSpacing: "0.05em",
                  textShadow: "0 0 8px rgba(0,255,255,0.8), 0 0 16px rgba(0,255,255,0.4), 0 0 30px rgba(0,255,255,0.2)",
                  lineHeight: 1.2,
                  animation: glitching ? "neon-flicker 0.4s ease" : "none",
                  position: "relative",
                }}>
                  {display}
                  {operator && !waitingForOperand && (
                    <span style={{ fontSize: 14, color: "rgba(0,220,255,0.5)", marginLeft: 8 }}>
                      {operator}
                    </span>
                  )}
                </div>
              </div>

              {/* Memory row */}
              <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
                {["MC","MR","MS","M+","M-"].map(m => (
                  <button key={m} onClick={() => memOp(m)} style={{
                    flex: 1, fontFamily: "'Orbitron', monospace",
                    fontSize: 8, fontWeight: 700, letterSpacing: "0.05em",
                    padding: "6px 2px", cursor: "pointer",
                    background: pressedKey === ("mem" + m) ? "rgba(0,255,200,0.15)" : "rgba(0,30,40,0.6)",
                    border: "1px solid rgba(0,255,200,0.2)",
                    color: "rgba(0,255,200,0.6)", borderRadius: 4,
                    transition: "all 0.1s",
                  }}>{m}</button>
                ))}
                <div style={{
                  flex: 1, fontFamily: "'Share Tech Mono', monospace",
                  fontSize: 9, display: "flex", alignItems: "center",
                  justifyContent: "center", color: "rgba(0,255,200,0.4)",
                }}>
                  {memory !== 0 ? "M●" : "M○"}
                </div>
              </div>

              {/* Scientific panel */}
              {mode === "sci" && (
                <div style={{
                  display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5,
                  marginBottom: 10,
                  padding: "10px", borderRadius: 8,
                  background: "rgba(0,20,40,0.4)",
                  border: "1px solid rgba(0,200,255,0.1)",
                }}>
                  {[
                    ["sin","cos","tan","π"],
                    ["ln","log","√","e"],
                    ["x²","1/x","n!","abs"],
                  ].flat().map(fn => (
                    <button key={fn} onClick={() => sciFunc(fn)} style={{
                      fontFamily: "'Share Tech Mono', monospace",
                      fontSize: 12, padding: "7px 4px", cursor: "pointer",
                      background: pressedKey === fn ? "rgba(100,200,255,0.2)" : "rgba(0,30,60,0.6)",
                      border: "1px solid rgba(0,180,255,0.2)",
                      color: pressedKey === fn ? "#8df" : "rgba(100,200,255,0.8)",
                      borderRadius: 5, transition: "all 0.1s",
                      textShadow: "0 0 6px rgba(0,180,255,0.5)",
                    }}>{fn}</button>
                  ))}
                </div>
              )}

              {/* Main buttons */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                <Button label="AC" accent="danger" onPress={handleClear} pressed={pressedKey === "AC"} wide />
                <Button label="±" accent="util" onPress={toggleSign} pressed={pressedKey === "±"} />
                <Button label="⌫" accent="util" onPress={handleBackspace} pressed={pressedKey === "⌫"} />
                <Button label="÷" accent="op" onPress={() => handleOperator("÷")} pressed={pressedKey === "÷"} active={operator === "÷"} />

                {numBtn(7)}{numBtn(8)}{numBtn(9)}
                <Button label="×" accent="op" onPress={() => handleOperator("×")} pressed={pressedKey === "×"} active={operator === "×"} />

                {numBtn(4)}{numBtn(5)}{numBtn(6)}
                <Button label="-" accent="op" onPress={() => handleOperator("-")} pressed={pressedKey === "-"} active={operator === "-"} />

                {numBtn(1)}{numBtn(2)}{numBtn(3)}
                <Button label="+" accent="op" onPress={() => handleOperator("+")} pressed={pressedKey === "+"} active={operator === "+"} />

                {mode === "sci"
                  ? <Button label="^" accent="op" onPress={() => handleOperator("^")} pressed={pressedKey === "^"} />
                  : <Button label="%" accent="util" onPress={inputPercent} pressed={pressedKey === "percent"} />
                }
                {numBtn(0)}
                <Button label="." accent="util" onPress={inputDot} pressed={pressedKey === "."} />
                <Button label="=" accent="equals" onPress={handleEquals} pressed={pressedKey === "="} />
              </div>

              {/* History */}
              {history.length > 0 && (
                <div style={{
                  marginTop: 14, borderTop: "1px solid rgba(0,255,255,0.1)",
                  paddingTop: 12,
                }}>
                  <div style={{
                    fontFamily: "'Orbitron', monospace", fontSize: 8, fontWeight: 700,
                    color: "rgba(0,255,255,0.3)", letterSpacing: "0.25em", marginBottom: 8,
                  }}>
                    ◆ LOG
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 3, maxHeight: 100, overflowY: "auto" }}>
                    {history.slice(0, 5).map(h => (
                      <div key={h.id} style={{
                        display: "flex", justifyContent: "space-between",
                        fontFamily: "'Share Tech Mono', monospace", fontSize: 11,
                        animation: "history-slide 0.2s ease",
                        cursor: "pointer",
                      }} onClick={() => { setDisplay(h.result); setWaitingForOperand(true); }}>
                        <span style={{ color: "rgba(0,180,255,0.4)" }}>{h.expr}</span>
                        <span style={{ color: "rgba(0,255,200,0.7)" }}>= {h.result}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div style={{
                marginTop: 12, display: "flex", justifyContent: "space-between",
                alignItems: "center",
              }}>
                <div style={{
                  fontFamily: "'Orbitron', monospace", fontSize: 7, fontWeight: 700,
                  color: "rgba(0,255,255,0.2)", letterSpacing: "0.2em",
                }}>
                  v7.0.1 ◆ QUANTUM CORE
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{
                      width: 4, height: 4, borderRadius: "50%",
                      background: i === 0 ? "#0ff" : "rgba(0,255,255,0.2)",
                      boxShadow: i === 0 ? "0 0 4px #0ff" : "none",
                    }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Button({ label, accent, onPress, pressed, active, wide }) {
  const base = {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: label.length > 2 ? 13 : 16,
    fontWeight: 400, letterSpacing: "0.05em",
    padding: "14px 8px", cursor: "pointer",
    borderRadius: 6, transition: "all 0.1s",
    border: "1px solid",
    position: "relative", overflow: "hidden",
    gridColumn: wide ? "span 1" : "span 1",
  };
  const styles = {
    normal: {
      background: pressed ? "rgba(0,200,255,0.2)" : "rgba(0,30,50,0.7)",
      borderColor: pressed ? "rgba(0,255,255,0.6)" : "rgba(0,255,255,0.15)",
      color: pressed ? "#fff" : "rgba(200,240,255,0.85)",
      textShadow: pressed ? "0 0 8px rgba(0,255,255,0.8)" : "none",
    },
    op: {
      background: active ? "rgba(0,255,255,0.18)" : pressed ? "rgba(0,220,255,0.25)" : "rgba(0,20,40,0.8)",
      borderColor: active ? "rgba(0,255,255,0.7)" : "rgba(0,200,255,0.3)",
      color: active ? "#0ff" : pressed ? "#8ef" : "rgba(0,220,255,0.9)",
      textShadow: `0 0 ${active ? 10 : 5}px rgba(0,200,255,0.6)`,
    },
    util: {
      background: pressed ? "rgba(100,200,150,0.2)" : "rgba(0,25,35,0.7)",
      borderColor: pressed ? "rgba(100,255,180,0.5)" : "rgba(0,180,130,0.2)",
      color: pressed ? "#aff" : "rgba(100,220,180,0.75)",
    },
    danger: {
      background: pressed ? "rgba(255,50,50,0.2)" : "rgba(30,0,0,0.7)",
      borderColor: "rgba(255,80,80,0.3)",
      color: "rgba(255,120,120,0.9)",
      textShadow: "0 0 6px rgba(255,80,80,0.5)",
    },
    equals: {
      background: pressed ? "rgba(0,255,200,0.3)" : "rgba(0,60,80,0.8)",
      borderColor: "rgba(0,255,200,0.5)",
      color: pressed ? "#fff" : "#0fe",
      textShadow: `0 0 ${pressed ? 12 : 8}px rgba(0,255,200,0.7)`,
      boxShadow: "0 0 10px rgba(0,255,200,0.1)",
    },
  };
  return (
    <button
      className="calc-btn"
      onClick={onPress}
      style={{ ...base, ...styles[accent] }}
    >
      {label}
    </button>
  );
}
