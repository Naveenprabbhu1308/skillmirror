import { useState, useEffect, useRef } from "react";
import { SpeedInsights } from "@vercel/speed-insights/react";

const CHALLENGES = [
  {
    id: 1,
    title: "Personalized Learning Engine",
    context: "You are a product manager at an EdTech startup building an AI-driven learning platform for college students.",
    problem: "Your platform has 10,000 students with vastly different learning speeds, backgrounds, and goals. Design an AI personalization system that adapts course content, pacing, and assessments for each student. Walk through your approach step by step — what data would you collect, how would the AI decide what to show next, and how would you measure success?",
    domain: "AI & Personalized Learning",
    icon: "🤖"
  },
  {
    id: 2,
    title: "Skill Gap Crisis",
    context: "A survey of 500 final-year engineering students reveals that 68% lack the industry-relevant skills needed to get hired — despite good grades.",
    problem: "You have ₹3,00,000 and 6 months to bridge this gap using technology. How would you design a skill assessment and upskilling platform? Which skills do you prioritize, how do you personalize the learning path, and how do you measure career readiness? Explain your reasoning in detail.",
    domain: "Skill Gap & Career Readiness",
    icon: "📈"
  },
  {
    id: 3,
    title: "Accessibility in Online Education",
    context: "A government college in a rural district has 1,200 students. 40% have unstable internet, 25% use only feature phones, and 15% have visual or hearing impairments.",
    problem: "You are tasked with making an existing online learning platform fully accessible to all these students within 4 months and ₹75,000. What changes do you make to the platform, what offline or alternative delivery methods do you introduce, and how do you ensure no student is left behind? Think through trade-offs carefully.",
    domain: "Educational Accessibility & Inclusion",
    icon: "♿"
  },
  {
    id: 4,
    title: "Build an EdTech Startup",
    context: "You are a college student who has identified that peer-to-peer learning is severely underutilized in Indian universities.",
    problem: "Design an EdTech product that uses AI to match students with near-peer tutors and collaborative study groups. What is your MVP, how does the AI matching work, what is your monetization model, and how do you get your first 1,000 users on a ₹0 budget? Walk through your thinking like a founder pitching to investors.",
    domain: "EdTech Product & Startup Thinking",
    icon: "🚀"
  }
];

const DIMENSIONS = [
  { key: "logical_reasoning", label: "Logical Reasoning", icon: "🧠", color: "#6366f1" },
  { key: "creativity", label: "Creative Thinking", icon: "✨", color: "#ec4899" },
  { key: "domain_knowledge", label: "Domain Knowledge", icon: "📖", color: "#f59e0b" },
  { key: "communication", label: "Communication", icon: "💬", color: "#10b981" },
  { key: "self_correction", label: "Self-Correction", icon: "🔄", color: "#3b82f6" }
];

const RadarChart = ({ scores }) => {
  const cx = 150, cy = 150, r = 100;
  const n = DIMENSIONS.length;
  const points = DIMENSIONS.map((d, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const score = scores[d.key] || 0;
    const pr = (score / 100) * r;
    return {
      x: cx + pr * Math.cos(angle),
      y: cy + pr * Math.sin(angle),
      gx: cx + r * Math.cos(angle),
      gy: cy + r * Math.sin(angle),
      label: d.label,
      score
    };
  });
  const poly = points.map(p => `${p.x},${p.y}`).join(" ");
  const grid = [0.25, 0.5, 0.75, 1].map(f => {
    return DIMENSIONS.map((_, i) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      return `${cx + f * r * Math.cos(angle)},${cy + f * r * Math.sin(angle)}`;
    }).join(" ");
  });

  return (
    <svg viewBox="0 0 300 300" style={{ width: "100%", maxWidth: 300 }}>
      {grid.map((g, i) => <polygon key={i} points={g} fill="none" stroke="#334155" strokeWidth="1" />)}
      {points.map((p, i) => <line key={i} x1={cx} y1={cy} x2={p.gx} y2={p.gy} stroke="#334155" strokeWidth="1" />)}
      <polygon points={poly} fill="rgba(99,102,241,0.25)" stroke="#6366f1" strokeWidth="2" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={4} fill="#6366f1" />
          <text x={p.gx + (p.gx - cx) * 0.18} y={p.gy + (p.gy - cy) * 0.18} textAnchor="middle" fontSize="9" fill="#94a3b8" dominantBaseline="middle">
            {DIMENSIONS[i].icon} {p.score}%
          </text>
        </g>
      ))}
    </svg>
  );
};

const CircleProgress = ({ value, color, size = 80 }) => {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: "stroke-dasharray 1s ease" }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="bold" fill="white">{value}%</text>
    </svg>
  );
};

export default function SkillMirror() {
  const [screen, setScreen] = useState("home");
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [answer, setAnswer] = useState("");
  const [steps, setSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [typingIndex, setTypingIndex] = useState(0);
  const [displayedFeedback, setDisplayedFeedback] = useState("");
  const [hoveredCard, setHoveredCard] = useState(null);
  const textareaRef = useRef(null);

  const addStep = () => {
    if (!currentStep.trim()) return;
    setSteps(prev => [...prev, currentStep.trim()]);
    setCurrentStep("");
  };

  const evaluateWithAI = async () => {
    if (steps.length < 2 && !answer.trim()) {
      setError("Please add at least 2 reasoning steps OR write your answer.");
      return;
    }
    setLoading(true);
    setError("");

    const fullAnswer = steps.length > 0
      ? `Reasoning Steps:\n${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nFinal Answer:\n${answer}`
      : answer;

    const prompt = `You are SkillMirror, an AI that evaluates HOW a student thinks, not just their final answer.

CHALLENGE: "${selectedChallenge.problem}"
DOMAIN: ${selectedChallenge.domain}

STUDENT'S RESPONSE:
${fullAnswer}

Evaluate this student on exactly these 5 dimensions (score 0-100 each):
1. logical_reasoning - Is their thinking structured and coherent?
2. creativity - Do they suggest novel or unexpected solutions?
3. domain_knowledge - Do they show real understanding of the domain?
4. communication - Is their explanation clear and well-organized?
5. self_correction - Do they acknowledge trade-offs, limitations, or refine their thinking?

Also give:
- overall_score: weighted average (reasoning 30%, creativity 15%, domain 25%, communication 15%, self_correction 15%)
- trl_level: 1-9 based on solution maturity
- strengths: array of 2-3 specific strengths observed
- improvements: array of 2-3 specific areas to improve
- feedback: 3-4 sentence personal feedback addressing the student directly
- skill_passport_title: a creative job/role title that matches their demonstrated skills (e.g., "Systems Thinker", "Community Innovator")

Respond ONLY in valid JSON, no markdown, no extra text:
{"logical_reasoning":0,"creativity":0,"domain_knowledge":0,"communication":0,"self_correction":0,"overall_score":0,"trl_level":0,"strengths":[],"improvements":[],"feedback":"","skill_passport_title":""}`;

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.REACT_APP_GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(`API error ${response.status}: ${JSON.stringify(data)}`);
      const text = data.choices[0].message.content;
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setScreen("result");
    } catch (e) {
      setError(`Error: ${e.message}`);
      console.error("Full error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (result?.feedback && screen === "result") {
      setDisplayedFeedback("");
      setTypingIndex(0);
    }
  }, [result, screen]);

  useEffect(() => {
    if (result?.feedback && typingIndex < result.feedback.length) {
      const t = setTimeout(() => {
        setDisplayedFeedback(prev => prev + result.feedback[typingIndex]);
        setTypingIndex(i => i + 1);
      }, 18);
      return () => clearTimeout(t);
    }
  }, [typingIndex, result]);

  const styles = {
    app: { minHeight: "100vh", background: "#0a0f1e", color: "#e2e8f0", fontFamily: "'Georgia', serif", overflowX: "hidden" },
    header: { borderBottom: "1px solid #1e293b", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(15,23,42,0.9)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 50 },
    logo: { fontSize: "22px", fontWeight: "bold", color: "#fff", letterSpacing: "-0.5px" },
    logoAccent: { color: "#6366f1" },
    container: { maxWidth: 900, margin: "0 auto", padding: "40px 24px" },
    heroTitle: { fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: "bold", lineHeight: 1.1, marginBottom: 16, background: "linear-gradient(135deg, #fff 0%, #6366f1 50%, #ec4899 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
    heroSub: { fontSize: "1.15rem", color: "#94a3b8", maxWidth: 600, lineHeight: 1.7, marginBottom: 40 },
    card: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 24, marginBottom: 16, cursor: "pointer", transition: "all 0.2s", position: "relative", overflow: "hidden" },
    cardHover: { borderColor: "#6366f1", transform: "translateY(-2px)", boxShadow: "0 8px 32px rgba(99,102,241,0.2)" },
    btn: { padding: "12px 28px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 600, fontSize: "1rem", transition: "all 0.2s" },
    btnPrimary: { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", boxShadow: "0 4px 20px rgba(99,102,241,0.4)" },
    btnSecondary: { background: "#1e293b", color: "#94a3b8" },
    input: { width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 10, padding: "12px 16px", color: "#e2e8f0", fontSize: "1rem", outline: "none", boxSizing: "border-box" },
    textarea: { width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 10, padding: "14px 16px", color: "#e2e8f0", fontSize: "1rem", outline: "none", boxSizing: "border-box", resize: "vertical", minHeight: 120, lineHeight: 1.6 },
    tag: { display: "inline-block", padding: "4px 12px", borderRadius: 20, fontSize: "0.8rem", fontWeight: 600 },
    section: { marginBottom: 32 },
    sectionTitle: { fontSize: "1.1rem", fontWeight: 700, color: "#fff", marginBottom: 12, display: "flex", alignItems: "center", gap: 8 },
    passportCard: { background: "linear-gradient(135deg, #0f172a, #1e1b4b)", border: "2px solid #6366f1", borderRadius: 20, padding: 32, marginBottom: 32, textAlign: "center", position: "relative", overflow: "hidden" },
    chip: { display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 8, fontSize: "0.85rem", fontWeight: 500 },
  };

  // ── HOME SCREEN ──────────────────────────────────────────────
  if (screen === "home") return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div style={styles.logo}>Skill<span style={styles.logoAccent}>Mirror</span></div>
        <div style={{ fontSize: "0.85rem", color: "#475569", background: "#0f172a", padding: "6px 14px", borderRadius: 20, border: "1px solid #1e293b" }}>AI Skill Passport Platform</div>
      </header>
      <div style={styles.container}>
        <div style={{ marginBottom: 60 }}>
          <div style={{ fontSize: "0.85rem", color: "#6366f1", fontWeight: 600, marginBottom: 12, letterSpacing: 2, textTransform: "uppercase" }}>Education Technology & Learning Platforms</div>
          <h1 style={styles.heroTitle}>We don't grade answers.<br />We grade thinking.</h1>
          <p style={styles.heroSub}>SkillMirror evaluates HOW you solve real-world EdTech problems — not just what answer you give. Build your AI-verified Skill Passport in minutes.</p>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {[["🧠", "5 Cognitive Dimensions"], ["📊", "Real-time AI Evaluation"], ["🎖️", "Skill Passport Certificate"], ["🎓", "EdTech Challenges"]].map(([icon, label]) => (
              <div key={label} style={{ ...styles.chip, background: "#0f172a", border: "1px solid #1e293b", color: "#94a3b8" }}>{icon} {label}</div>
            ))}
          </div>
        </div>

        <div style={styles.sectionTitle}><span>🎯</span> Choose Your Challenge</div>
        {CHALLENGES.map((c, i) => (
          <div key={c.id}
            style={{ ...styles.card, ...(hoveredCard === i ? styles.cardHover : {}) }}
            onMouseEnter={() => setHoveredCard(i)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => { setSelectedChallenge(c); setScreen("challenge"); setSteps([]); setAnswer(""); setResult(null); }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div style={{ fontSize: 36 }}>{c.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#fff" }}>{c.title}</div>
                  <span style={{ ...styles.tag, background: "#1e1b4b", color: "#818cf8" }}>{c.domain}</span>
                </div>
                <p style={{ color: "#64748b", margin: 0, lineHeight: 1.6, fontSize: "0.95rem" }}>{c.problem.substring(0, 100)}...</p>
              </div>
            </div>
            <div style={{ position: "absolute", right: 24, bottom: 24, color: "#475569", fontSize: "1.2rem" }}>→</div>
          </div>
        ))}
      </div>
      <SpeedInsights />
    </div>
  );

  // ── CHALLENGE SCREEN ─────────────────────────────────────────
  if (screen === "challenge") return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div style={styles.logo}>Skill<span style={styles.logoAccent}>Mirror</span></div>
        <button style={{ ...styles.btn, ...styles.btnSecondary, padding: "8px 18px" }} onClick={() => setScreen("home")}>← Back</button>
      </header>
      <div style={styles.container}>
        <div style={{ ...styles.card, cursor: "default", borderColor: "#6366f1", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>{selectedChallenge.icon}</div>
          <div style={{ ...styles.tag, background: "#1e1b4b", color: "#818cf8", marginBottom: 12 }}>{selectedChallenge.domain}</div>
          <p style={{ color: "#94a3b8", margin: "0 0 8px", fontSize: "0.9rem" }}>{selectedChallenge.context}</p>
          <p style={{ color: "#e2e8f0", margin: 0, fontSize: "1.05rem", fontWeight: 500, lineHeight: 1.7 }}>{selectedChallenge.problem}</p>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>
            <span>🧩</span> Step-by-Step Reasoning
            <span style={{ fontSize: "0.8rem", color: "#475569", fontWeight: 400 }}>(Add your thinking steps — this is what AI evaluates!)</span>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            <input style={styles.input} value={currentStep} onChange={e => setCurrentStep(e.target.value)}
              placeholder="e.g., First, I'll identify the core problem..."
              onKeyDown={e => e.key === "Enter" && addStep()} />
            <button style={{ ...styles.btn, ...styles.btnPrimary, padding: "12px 20px", whiteSpace: "nowrap" }} onClick={addStep}>+ Add</button>
          </div>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "center", background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "10px 14px", marginBottom: 8 }}>
              <span style={{ color: "#6366f1", fontWeight: 700, minWidth: 22 }}>{i + 1}.</span>
              <span style={{ color: "#cbd5e1", flex: 1, fontSize: "0.95rem" }}>{s}</span>
              <button style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: "1.1rem" }} onClick={() => setSteps(prev => prev.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}><span>✍️</span> Your Final Answer / Summary</div>
          <textarea ref={textareaRef} style={styles.textarea} value={answer} onChange={e => setAnswer(e.target.value)}
            placeholder="Summarize your solution, trade-offs considered, and why you made these choices..." />
        </div>

        {error && <div style={{ background: "#450a0a", border: "1px solid #991b1b", borderRadius: 8, padding: 14, marginBottom: 16, color: "#fca5a5", fontSize: "0.9rem" }}>{error}</div>}

        <button style={{ ...styles.btn, ...styles.btnPrimary, width: "100%", fontSize: "1.1rem", padding: "16px", opacity: loading ? 0.7 : 1 }}
          onClick={evaluateWithAI} disabled={loading}>
          {loading ? "🔍 AI is evaluating your thinking..." : "🚀 Evaluate My Skills"}
        </button>
        {loading && <div style={{ textAlign: "center", color: "#475569", fontSize: "0.85rem", marginTop: 12 }}>Analyzing reasoning patterns, creativity, and domain knowledge...</div>}
      </div>
      <SpeedInsights />
    </div>
  );

  // ── RESULT SCREEN ────────────────────────────────────────────
  if (screen === "result" && result) return (
    <div style={styles.app}>
      <header style={styles.header}>
        <div style={styles.logo}>Skill<span style={styles.logoAccent}>Mirror</span></div>
        <div style={{ display: "flex", gap: 10 }}>
          <button style={{ ...styles.btn, ...styles.btnSecondary, padding: "8px 18px" }} onClick={() => { setScreen("challenge"); setResult(null); }}>Try Again</button>
          <button style={{ ...styles.btn, ...styles.btnPrimary, padding: "8px 18px" }} onClick={() => setScreen("home")}>New Challenge</button>
        </div>
      </header>
      <div style={styles.container}>

        <div style={styles.passportCard}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "radial-gradient(ellipse at 30% 50%, rgba(99,102,241,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />
          <div style={{ fontSize: "0.8rem", color: "#6366f1", fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>🎖️ Skill Passport Issued</div>
          <div style={{ fontSize: "clamp(1.4rem, 3vw, 2rem)", fontWeight: 800, color: "#fff", marginBottom: 6 }}>{result.skill_passport_title}</div>
          <div style={{ color: "#64748b", marginBottom: 20, fontSize: "0.9rem" }}>{selectedChallenge.domain} · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 32, flexWrap: "wrap" }}>
            <div style={{ textAlign: "center" }}>
              <CircleProgress value={result.overall_score} color="#6366f1" size={90} />
              <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: 8 }}>Overall Score</div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "3rem", fontWeight: 900, color: "#10b981" }}>TRL {result.trl_level}</div>
              <div style={{ fontSize: "0.8rem", color: "#64748b" }}>Readiness Level</div>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
          <div>
            <div style={styles.sectionTitle}><span>📡</span> Skill Radar</div>
            <RadarChart scores={result} />
          </div>
          <div>
            <div style={styles.sectionTitle}><span>📊</span> Breakdown</div>
            {DIMENSIONS.map(d => (
              <div key={d.key} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: "0.88rem" }}>
                  <span style={{ color: "#cbd5e1" }}>{d.icon} {d.label}</span>
                  <span style={{ color: d.color, fontWeight: 700 }}>{result[d.key]}%</span>
                </div>
                <div style={{ background: "#1e293b", borderRadius: 6, height: 8, overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: 6, background: d.color, width: `${result[d.key]}%`, transition: "width 1s ease" }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ ...styles.card, cursor: "default", borderColor: "#1e3a5f", marginBottom: 24 }}>
          <div style={styles.sectionTitle}><span>🤖</span> AI Feedback</div>
          <p style={{ color: "#94a3b8", lineHeight: 1.8, margin: 0, fontStyle: "italic", fontSize: "1rem" }}>
            "{displayedFeedback}{typingIndex < (result.feedback?.length || 0) ? "▌" : ""}"
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 32 }}>
          <div style={{ ...styles.card, cursor: "default", borderColor: "#14532d" }}>
            <div style={styles.sectionTitle}><span>💪</span> Strengths</div>
            {result.strengths?.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, color: "#86efac", fontSize: "0.9rem", lineHeight: 1.5 }}>
                <span style={{ color: "#22c55e" }}>✓</span> {s}
              </div>
            ))}
          </div>
          <div style={{ ...styles.card, cursor: "default", borderColor: "#7c2d12" }}>
            <div style={styles.sectionTitle}><span>🎯</span> Improve Next</div>
            {result.improvements?.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, color: "#fdba74", fontSize: "0.9rem", lineHeight: 1.5 }}>
                <span style={{ color: "#f97316" }}>→</span> {s}
              </div>
            ))}
          </div>
        </div>

        <button style={{ ...styles.btn, ...styles.btnPrimary, width: "100%", fontSize: "1rem", padding: "14px" }}
          onClick={() => setScreen("home")}>
          🏆 Try Another Challenge
        </button>
      </div>
      <SpeedInsights />
    </div>
  );

  return null;
}
