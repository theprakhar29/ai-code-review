import { useState, useRef } from "react";

// 🔑 Paste your Anthropic API key here
const ANTHROPIC_API_KEY = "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";

const LANGUAGES = ["JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "Go", "Rust", "PHP", "Ruby", "Swift", "Kotlin"];

const REVIEW_CATEGORIES = [
  { key: "bugs", label: "Bugs & Errors", icon: "🐛", color: "#E24B4A" },
  { key: "security", label: "Security", icon: "🔒", color: "#BA7517" },
  { key: "performance", label: "Performance", icon: "⚡", color: "#1D9E75" },
  { key: "style", label: "Code Style", icon: "✨", color: "#7F77DD" },
  { key: "refactor", label: "Refactoring", icon: "♻️", color: "#378ADD" },
];

const SEVERITY = {
  critical: { label: "Critical", bg: "#FCEBEB", color: "#A32D2D", dot: "#E24B4A" },
  warning: { label: "Warning", bg: "#FAEEDA", color: "#633806", dot: "#BA7517" },
  info: { label: "Info", bg: "#E6F1FB", color: "#0C447C", dot: "#378ADD" },
  good: { label: "Good", bg: "#EAF3DE", color: "#27500A", dot: "#639922" },
};

const SAMPLE_CODE = {
  JavaScript: `var API_KEY = "sk-prod-abc123secretkey9999";
var DB_PASSWORD = "admin@1234";

function getUser(userId) {
  var query = "SELECT * FROM users WHERE id = " + userId;
  var result = db.query(query);
  return result;
}

function processPayment(amount, cardNumber) {
  console.log("Processing payment for card: " + cardNumber);
  localStorage.setItem("lastPayment", cardNumber);
  var tax = amount > 100 ? amount * 0.18 : 0;
  return amount + tax;
}

function loadUserData(username) {
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "http://api.myapp.com/users/" + username, false);
  xhr.send();
  return JSON.parse(xhr.responseText);
}

function renderProfile(user) {
  document.getElementById("profile").innerHTML = user.bio;
}

function retry(fn) {
  while(true) {
    try { return fn(); }
    catch(e) { retry(fn); }
  }
}

var users = ["alice", "bob", "charlie"];
for (var i = 0; i < users.length; i++) {
  setTimeout(function() { console.log(users[i]); }, 1000);
}`,

  Python: `import pickle
import os

def load_user(user_id):
    filename = "data/" + user_id + ".pkl"
    with open(filename, 'rb') as f:
        data = pickle.load(f)
    return data

def process_items(items):
    result = []
    for i in range(len(items)):
        if items[i] != None:
            result.append(items[i] * 2)
    return result

password = "admin123"
SECRET_KEY = "hardcoded_secret"`,
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Syne:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .app {
    min-height: 100vh;
    background: #0a0c10;
    color: #e2e8f0;
    font-family: 'Syne', sans-serif;
  }

  .header {
    background: #0d1117;
    border-bottom: 1px solid #1e2530;
    padding: 0 2rem;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.3px;
    color: #f1f5f9;
  }

  .logo-icon {
    width: 28px; height: 28px;
    background: linear-gradient(135deg, #378ADD, #7F77DD);
    border-radius: 7px;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px;
  }

  .header-badge {
    font-size: 11px;
    background: #1a2332;
    border: 1px solid #2a3a50;
    color: #64a0d4;
    padding: 4px 10px;
    border-radius: 99px;
    font-family: 'JetBrains Mono', monospace;
  }

  .main {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0;
    height: calc(100vh - 56px);
  }

  .panel { overflow-y: auto; scrollbar-width: thin; scrollbar-color: #1e2530 transparent; }
  .panel::-webkit-scrollbar { width: 4px; }
  .panel::-webkit-scrollbar-track { background: transparent; }
  .panel::-webkit-scrollbar-thumb { background: #1e2530; border-radius: 2px; }

  .left-panel {
    background: #0d1117;
    border-right: 1px solid #1e2530;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .panel-toolbar {
    padding: 14px 20px;
    background: #0d1117;
    border-bottom: 1px solid #1e2530;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .panel-title {
    font-size: 13px;
    font-weight: 600;
    color: #94a3b8;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    flex: 1;
  }

  .lang-select {
    background: #161b22;
    border: 1px solid #2a3441;
    color: #94a3b8;
    font-family: 'JetBrains Mono', monospace;
    font-size: 12px;
    padding: 5px 10px;
    border-radius: 6px;
    outline: none;
    cursor: pointer;
  }
  .lang-select:focus { border-color: #378ADD; color: #e2e8f0; }

  .sample-btn {
    background: #161b22;
    border: 1px solid #2a3441;
    color: #64a0d4;
    font-size: 12px;
    padding: 5px 10px;
    border-radius: 6px;
    cursor: pointer;
    font-family: 'Syne', sans-serif;
    transition: all 0.15s;
  }
  .sample-btn:hover { background: #1a2332; border-color: #378ADD; }

  .clear-btn {
    background: #161b22;
    border: 1px solid #2a3441;
    color: #64748b;
    font-size: 12px;
    padding: 5px 10px;
    border-radius: 6px;
    cursor: pointer;
    font-family: 'Syne', sans-serif;
    transition: all 0.15s;
  }
  .clear-btn:hover { background: #1a2332; color: #94a3b8; }

  .code-area-wrapper { flex: 1; position: relative; overflow: hidden; }

  .code-textarea {
    width: 100%;
    height: 100%;
    background: #0d1117;
    color: #c9d1d9;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px;
    line-height: 1.7;
    padding: 20px;
    border: none;
    outline: none;
    resize: none;
    tab-size: 2;
    white-space: pre;
    overflow: auto;
  }
  .code-textarea::placeholder { color: #3a4555; }

  .code-footer {
    padding: 12px 20px;
    border-top: 1px solid #1e2530;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    background: #0d1117;
  }

  .char-count {
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    color: #3a4555;
  }

  .review-btn {
    background: linear-gradient(135deg, #185FA5, #534AB7);
    color: white;
    border: none;
    padding: 9px 22px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    font-family: 'Syne', sans-serif;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .review-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
  .review-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

  .right-panel {
    background: #0a0c10;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .results-header {
    padding: 14px 20px;
    border-bottom: 1px solid #1e2530;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
    background: #0a0c10;
  }

  .results-title {
    font-size: 13px;
    font-weight: 600;
    color: #94a3b8;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    flex: 1;
  }

  .score-badge {
    font-size: 12px;
    font-weight: 700;
    padding: 3px 12px;
    border-radius: 99px;
    font-family: 'JetBrains Mono', monospace;
  }

  .results-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    scrollbar-width: thin;
    scrollbar-color: #1e2530 transparent;
  }
  .results-body::-webkit-scrollbar { width: 4px; }
  .results-body::-webkit-scrollbar-thumb { background: #1e2530; border-radius: 2px; }

  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #3a4555;
    text-align: center;
    gap: 12px;
  }
  .empty-icon { font-size: 40px; opacity: 0.4; }
  .empty-text { font-size: 15px; color: #3a4555; }
  .empty-sub { font-size: 13px; color: #2a3441; max-width: 260px; line-height: 1.6; }

  .loading-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: 16px;
  }

  .spinner {
    width: 36px; height: 36px;
    border: 2px solid #1e2530;
    border-top-color: #378ADD;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  .loading-text { font-size: 14px; color: #64a0d4; font-family: 'JetBrains Mono', monospace; }
  .loading-sub { font-size: 12px; color: #3a4555; }

  .score-overview {
    background: #0d1117;
    border: 1px solid #1e2530;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 20px;
  }

  .score-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .score-main {
    font-size: 42px;
    font-weight: 700;
    font-family: 'JetBrains Mono', monospace;
    line-height: 1;
  }
  .score-label { font-size: 12px; color: #64748b; margin-top: 4px; }

  .score-verdict {
    font-size: 14px;
    font-weight: 600;
    padding: 6px 14px;
    border-radius: 8px;
  }

  .category-pills { display: flex; flex-wrap: wrap; gap: 8px; }

  .cat-pill {
    display: flex;
    align-items: center;
    gap: 5px;
    background: #161b22;
    border: 1px solid #2a3441;
    border-radius: 99px;
    padding: 4px 10px;
    font-size: 12px;
    color: #94a3b8;
  }
  .cat-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

  .section-label {
    font-size: 11px;
    font-weight: 600;
    color: #3a4555;
    letter-spacing: 1px;
    text-transform: uppercase;
    margin: 20px 0 10px;
  }

  .issue-card {
    background: #0d1117;
    border: 1px solid #1e2530;
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 10px;
    transition: border-color 0.15s;
  }
  .issue-card:hover { border-color: #2a3441; }

  .issue-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }

  .sev-badge {
    font-size: 10px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 4px;
    letter-spacing: 0.3px;
  }

  .issue-category { font-size: 11px; color: #64748b; font-family: 'JetBrains Mono', monospace; }
  .issue-title { font-size: 14px; font-weight: 600; color: #e2e8f0; margin-bottom: 6px; line-height: 1.4; }
  .issue-desc { font-size: 13px; color: #94a3b8; line-height: 1.6; margin-bottom: 10px; }

  .issue-fix {
    background: #0a1520;
    border: 1px solid #1a2c40;
    border-left: 3px solid #378ADD;
    border-radius: 6px;
    padding: 10px 12px;
  }
  .fix-label { font-size: 10px; font-weight: 600; color: #378ADD; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 6px; }
  .fix-text { font-size: 12px; color: #7ab8e8; line-height: 1.6; font-family: 'JetBrains Mono', monospace; }

  .summary-box { background: #0d1117; border: 1px solid #1e2530; border-radius: 10px; padding: 16px; margin-bottom: 10px; }
  .summary-text { font-size: 13px; color: #94a3b8; line-height: 1.7; }

  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; }

  .stat-card { background: #0d1117; border: 1px solid #1e2530; border-radius: 10px; padding: 14px; text-align: center; }
  .stat-num { font-size: 22px; font-weight: 700; font-family: 'JetBrains Mono', monospace; }
  .stat-lbl { font-size: 11px; color: #64748b; margin-top: 3px; }

  .error-box { background: #1a0a0a; border: 1px solid #3a1a1a; border-radius: 10px; padding: 16px; color: #f09595; font-size: 13px; line-height: 1.6; }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .animate-in { animation: fadeIn 0.3s ease forwards; }
`;

function ScoreColor(score) {
  if (score >= 80) return "#639922";
  if (score >= 60) return "#BA7517";
  return "#E24B4A";
}

function VerdictText(score) {
  if (score >= 80) return { text: "Good Code", bg: "#172e0a", color: "#639922" };
  if (score >= 60) return { text: "Needs Work", bg: "#2a1e05", color: "#BA7517" };
  return { text: "Poor Quality", bg: "#200a0a", color: "#E24B4A" };
}

export default function AICodeReviewer() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("JavaScript");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const textareaRef = useRef(null);

  const handleSample = () => {
    setCode(SAMPLE_CODE[language] || SAMPLE_CODE["JavaScript"]);
    setResult(null);
    setError(null);
  };

  const handleClear = () => {
    setCode("");
    setResult(null);
    setError(null);
  };

  const reviewCode = async () => {
    if (!code.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);

    const systemPrompt = `You are an expert code reviewer. Analyze the given ${language} code and return ONLY a valid JSON object with this exact structure (no markdown, no extra text):
{
  "score": <number 0-100>,
  "summary": "<2-3 sentence overall assessment>",
  "issues": [
    {
      "severity": "<critical|warning|info|good>",
      "category": "<bugs|security|performance|style|refactor>",
      "title": "<short title>",
      "description": "<what the issue is>",
      "fix": "<concrete suggestion to fix or improve>"
    }
  ],
  "stats": {
    "critical": <count>,
    "warnings": <count>,
    "suggestions": <count>
  }
}
Include 4-8 issues. Mix severity levels realistically. Be specific about line numbers or patterns when possible.`;

    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${ANTHROPIC_API_KEY}`,
  },
  body: JSON.stringify({
    model: "openrouter/free",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Review this ${language} code:\n\n${code}` }
    ],
  }),
});

const data = await response.json();
console.log("API Response:", JSON.stringify(data, null, 2));
const text = data.choices?.[0]?.message?.content || "";
const clean = text.replace(/```json|```/g, "").trim();
const parsed = JSON.parse(clean);
setResult(parsed);

    } catch (e) {
      setError("Failed to analyze code. Check your API key or try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleTab = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      setCode(code.substring(0, start) + "  " + code.substring(end));
      setTimeout(() => {
        textareaRef.current.selectionStart = start + 2;
        textareaRef.current.selectionEnd = start + 2;
      }, 0);
    }
  };

  const verdict = result ? VerdictText(result.score) : null;

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">⚙</div>
            AI Code Reviewer
          </div>
          <span className="header-badge">Claude Sonnet · Free</span>
        </header>

        <div className="main">
          {/* ── LEFT: Code Input ── */}
          <div className="left-panel panel">
            <div className="panel-toolbar">
              <span className="panel-title">Code Input</span>
              <select
                className="lang-select"
                value={language}
                onChange={e => { setLanguage(e.target.value); setResult(null); }}
              >
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
              <button className="sample-btn" onClick={handleSample}>Load Sample</button>
              <button className="clear-btn" onClick={handleClear}>Clear</button>
            </div>

            <div className="code-area-wrapper">
              <textarea
                ref={textareaRef}
                className="code-textarea"
                value={code}
                onChange={e => setCode(e.target.value)}
                onKeyDown={handleTab}
                placeholder={`// Paste your ${language} code here...\n// Or click "Load Sample" to try a buggy example`}
                spellCheck={false}
              />
            </div>

            <div className="code-footer">
              <span className="char-count">{code.length} chars · {code.split("\n").length} lines</span>
              <button className="review-btn" onClick={reviewCode} disabled={!code.trim() || loading}>
                {loading ? "Analyzing..." : "Review Code →"}
              </button>
            </div>
          </div>

          {/* ── RIGHT: Results ── */}
          <div className="right-panel panel">
            <div className="results-header">
              <span className="results-title">Review Results</span>
              {result && (
                <span className="score-badge" style={{ background: verdict.bg, color: verdict.color }}>
                  {result.score}/100
                </span>
              )}
            </div>

            <div className="results-body">
              {!loading && !result && !error && (
                <div className="empty-state">
                  <div className="empty-icon">🔍</div>
                  <div className="empty-text">No review yet</div>
                  <div className="empty-sub">Paste your code on the left and click Review Code to get AI-powered feedback.</div>
                </div>
              )}

              {loading && (
                <div className="loading-state">
                  <div className="spinner" />
                  <div className="loading-text">Analyzing code...</div>
                  <div className="loading-sub">Checking for bugs, security issues, and more</div>
                </div>
              )}

              {error && <div className="error-box animate-in">⚠ {error}</div>}

              {result && !loading && (
                <div className="animate-in">

                  {/* Score Overview */}
                  <div className="score-overview">
                    <div className="score-row">
                      <div>
                        <div className="score-main" style={{ color: ScoreColor(result.score) }}>
                          {result.score}
                        </div>
                        <div className="score-label">Quality Score / 100</div>
                      </div>
                      <span className="score-verdict" style={{ background: verdict.bg, color: verdict.color }}>
                        {verdict.text}
                      </span>
                    </div>
                    <div className="category-pills">
                      {REVIEW_CATEGORIES.map(cat => (
                        <span key={cat.key} className="cat-pill">
                          <span className="cat-dot" style={{ background: cat.color }} />
                          {cat.label}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="stats-row">
                    <div className="stat-card">
                      <div className="stat-num" style={{ color: "#E24B4A" }}>{result.stats?.critical ?? 0}</div>
                      <div className="stat-lbl">Critical</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-num" style={{ color: "#BA7517" }}>{result.stats?.warnings ?? 0}</div>
                      <div className="stat-lbl">Warnings</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-num" style={{ color: "#378ADD" }}>{result.stats?.suggestions ?? 0}</div>
                      <div className="stat-lbl">Suggestions</div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="section-label">Summary</div>
                  <div className="summary-box">
                    <div className="summary-text">{result.summary}</div>
                  </div>

                  {/* Issues */}
                  <div className="section-label">Findings ({result.issues?.length ?? 0})</div>
                  {result.issues?.map((issue, i) => {
                    const sev = SEVERITY[issue.severity] || SEVERITY.info;
                    const cat = REVIEW_CATEGORIES.find(c => c.key === issue.category);
                    return (
                      <div key={i} className="issue-card">
                        <div className="issue-header">
                          <span className="sev-badge" style={{ background: sev.bg, color: sev.color }}>
                            {sev.label}
                          </span>
                          {cat && <span className="issue-category">{cat.icon} {cat.label}</span>}
                        </div>
                        <div className="issue-title">{issue.title}</div>
                        <div className="issue-desc">{issue.description}</div>
                        {issue.fix && (
                          <div className="issue-fix">
                            <div className="fix-label">Suggestion</div>
                            <div className="fix-text">{issue.fix}</div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
