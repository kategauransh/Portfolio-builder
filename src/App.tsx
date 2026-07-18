import { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Square, 
  RotateCcw, 
  Cpu, 
  Terminal, 
  Sparkles, 
  Trash2, 
  AlertTriangle,
  CheckCircle2,
  Database
} from "lucide-react";
import ResumePreview from "./components/ResumePreview";
import type { ResumeData } from "./components/ResumePreview";
import { parsePartialJSON } from "./utils/partialParser";
import "./App.css";

// Hashing helper for simple prompt matching
const getPromptHash = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return "hash_" + Math.abs(hash).toString(36);
};

// High-fidelity structured resume payloads for streaming simulation
const MOCK_RESUMES: Record<string, string> = {
  java: JSON.stringify({
    name: "Gauransh Kate",
    title: "Senior Full-Stack Spring Boot Developer",
    contact: {
      email: "gauranshkate.it@gmail.com",
      phone: "+91 98765 43210",
      location: "Pune, India",
      linkedin: "linkedin.com/in/kategauransh",
      github: "github.com/kategauransh"
    },
    summary: "High-performance software engineer specializing in scalable, multi-tenant B2B SaaS applications and distributed backend architectures. Expert in Java/Spring Boot ecosystems, Apache Kafka event streaming, and secure JWT-based microservices. Proven track record of optimizing database locking strategies and designing zero-drift ledger ledger tables.",
    skills: ["Java 17+", "Spring Boot 3", "Spring Cloud", "MySQL / Postgres", "JPA / Hibernate", "Apache Kafka", "WebSockets STOMP", "Docker", "React JS", "TypeScript"],
    experience: [
      {
        company: "Apex Ledger Solutions",
        role: "Senior Distributed Systems Engineer",
        duration: "2024 - Present",
        description: [
          "Architected distributed wallet system handling 20k+ transactions with JPA @Version optimistic locking to prevent balance drift.",
          "Implemented multi-tenant B2B SaaS context isolation filtering using ThreadLocal JWT security context propagation.",
          "Reduced communication latency by 45% using event-driven Spring Boot Kafka microservices and exponential backoff retry topics."
        ]
      },
      {
        company: "ByteScale Microservices Inc.",
        role: "Backend Spring Developer",
        duration: "2022 - 2024",
        description: [
          "Developed core Product, Order, and Payment microservice engines using Spring Cloud Gateway and Eureka Service Registry.",
          "Integrated Razorpay Payment Gateway and AWS S3 secure bucket document printing calculators.",
          "Engineered distributed trace reporting pipelines using Zipkin to monitor query latency spikes across 5 independent modules."
        ]
      }
    ],
    education: [
      {
        school: "Savityribai Phule Pune University",
        degree: "Bachelor of Engineering in Information Technology",
        duration: "2018 - 2022"
      }
    ]
  }, null, 2),

  ai: JSON.stringify({
    name: "Priya Iyer",
    title: "Lead AI Product & LLM Copilot Engineer",
    contact: {
      email: "priya.iyer@example.com",
      phone: "+1 (555) 019-2834",
      location: "San Francisco, CA",
      linkedin: "linkedin.com/in/priyaiyer-ai",
      github: "github.com/priyaiyer-ai"
    },
    summary: "Senior AI Product Engineer dedicated to building complex UX systems powered by Large Language Models. Pioneer of real-time streaming token-by-token interface render loops and client-side AbortController fetch cancel signals. Experienced in structural JSON parsing validation during active SSE network connections.",
    skills: ["Next.js", "React / TypeScript", "OpenAI API", "LangChain", "Vector Databases", "Streaming SSE", "AbortController", "IndexedDB Cache", "Node.js", "Python / FastAPI"],
    experience: [
      {
        company: "Synthesia Agents",
        role: "Principal AI Engineer",
        duration: "2023 - Present",
        description: [
          "Designed streaming LLM preview components supporting real-time AbortController cancellations, reducing API overhead by 30%.",
          "Engineered a robust client-side caching wrapper over LocalStorage saving $0.02 per repeated prompt request.",
          "Wrote partial JSON state balancer to allow layout updates before structural stream tokens finish resolving."
        ]
      },
      {
        company: "NeuroText AI",
        role: "Frontend Engineer (Cognitive Systems)",
        duration: "2021 - 2023",
        description: [
          "Developed rich ChatGPT-like chat canvas incorporating token-by-token CSS layouts and auto-scrolling containers.",
          "Configured retry backoffs for 429 rate limit exceptions, enhancing user retention during server load spikes by 25%.",
          "Engineered real-time PDF generation engines using browser canvas integrations directly from streaming inputs."
        ]
      }
    ],
    education: [
      {
        school: "Stanford University",
        degree: "M.S. in Computer Science (Artificial Intelligence)",
        duration: "2019 - 2021"
      }
    ]
  }, null, 2),

  frontend: JSON.stringify({
    name: "Aarav Sharma",
    title: "Principal Frontend Architect & Dashboard Craftsman",
    contact: {
      email: "aarav.sharma@example.com",
      phone: "+91 99887 76655",
      location: "Bangalore, India",
      linkedin: "linkedin.com/in/aaravsharma-fe",
      github: "github.com/aaravsharma-fe"
    },
    summary: "Detail-oriented Frontend Architect focused on performance optimization at scale. Expert in React 19, Next.js App Router, and large dataset visualization. Passionate about proper design tokens for dark/light mode configurations and achieving high Lighthouse performance scores through aggressive code-splitting.",
    skills: ["React 19", "Next.js 15", "TypeScript", "Tailwind CSS", "Recharts", "TanStack Virtual", "Lighthouse Audit", "Web Workers", "Vite", "Web Performance"],
    experience: [
      {
        company: "InsightScale Technologies",
        role: "Principal UI Performance Architect",
        duration: "2023 - Present",
        description: [
          "Developed responsive analytics dashboards rendering 10k+ rows of real-time audit ledger logs using virtual list scrolls.",
          "Improved Core Web Vitals (LCP/FID) by 35% through dynamic lazy loading of charting assets and route-based code-splitting.",
          "Created modular design tokens using custom Tailwind configurations to guarantee correct structural dark mode color contrasts."
        ]
      },
      {
        company: "DesignCraft Systems",
        role: "Lead Frontend Engineer",
        duration: "2020 - 2023",
        description: [
          "Built interactive analytical widgets utilizing Recharts and customized HSL gradient overlays.",
          "Designed multi-breakpoint responsive UI components preventing layout shifting on mobile screen viewports.",
          "Collaborated on shared UI component packages, lowering bundle sizes by 18% through treeshaking configurations."
        ]
      }
    ],
    education: [
      {
        school: "Indian Institute of Technology, Bombay",
        degree: "B.Tech in Computer Science and Engineering",
        duration: "2016 - 2020"
      }
    ]
  }, null, 2)
};

const DEFAULT_RESUME_JSON = JSON.stringify({
  name: "Gauransh Kate",
  title: "Full-Stack Software Engineer",
  contact: {
    email: "gauranshkate.it@gmail.com",
    phone: "+91 98765 43210",
    location: "Pune, India"
  },
  summary: "Results-driven Software Engineer with hands-on experience designing Spring Boot backend microservices, building React frontend user interfaces, and automating workflows. Quick learner committed to engineering clean code architectures and delivering reliable software.",
  skills: ["Java", "Spring Boot", "React JS", "TypeScript", "MySQL", "Git", "REST APIs", "Vite"],
  experience: [
    {
      company: "Developer Workspace Projects",
      role: "Full Stack Portfolio Developer",
      duration: "2025 - 2026",
      description: [
        "Constructed multiple portfolio projects including a distributed wallet application and a JWT authentication debugger.",
        "Crafted React frontend components showcasing modern UI layouts, glassmorphism designs, and smooth scroll behaviors."
      ]
    }
  ],
  education: [
    {
      school: "Pune Engineering Institute",
      degree: "B.E. in Information Technology",
      duration: "2018 - 2022"
    }
  ]
});

interface Log {
  time: string;
  tag: "system" | "stream" | "error" | "cache";
  message: string;
}

export default function App() {
  const [prompt, setPrompt] = useState(
    "Build a resume for a Senior Java Developer with 8 years experience, strong in Spring Boot, WebSockets, Kafka, optimistic locking, and microservices."
  );
  
  // App States
  const [status, setStatus] = useState<"idle" | "checking_cache" | "streaming" | "completed" | "aborted" | "error">("idle");
  const [parsedResume, setParsedResume] = useState<ResumeData>({});
  const [logs, setLogs] = useState<Log[]>([]);
  const [cacheStatus, setCacheStatus] = useState<"empty" | "hit" | "miss">("empty");
  const [simulatedFail, setSimulatedFail] = useState(false);
  const [rateLimitCount, setRateLimitCount] = useState(0);
  const [rateLimitCoolDown, setRateLimitCoolDown] = useState(0);
  const [lastRequestTime, setLastRequestTime] = useState<number>(0);

  // References for streaming management
  const streamIntervalRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const logsEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll dev logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Rate limit cooldown timer
  useEffect(() => {
    let timer: number;
    if (rateLimitCoolDown > 0) {
      timer = window.setInterval(() => {
        setRateLimitCoolDown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            addLog("system", "Rate limit cooldown expired. API available.");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [rateLimitCoolDown]);

  const addLog = (tag: Log["tag"], message: string) => {
    const time = new Date().toLocaleTimeString(undefined, {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
    setLogs((prev) => [...prev, { time, tag, message }]);
  };

  // Select preset prompt
  const handleSelectPreset = (type: "java" | "ai" | "frontend") => {
    if (status === "streaming") return;
    
    if (type === "java") {
      setPrompt("Build a resume for a Senior Java Developer with 8 years experience, strong in Spring Boot, WebSockets, Kafka, optimistic locking, and microservices.");
    } else if (type === "ai") {
      setPrompt("Generate a resume for a Lead AI Engineer with expertise in LLM streaming, SSE channels, AbortController, caching structures, and partial JSON parser implementation.");
    } else if (type === "frontend") {
      setPrompt("Build a CV for a Principal UI Architect skilled in virtual list tables, Recharts rendering, React 19 memoization, dynamic routing, and dark mode design tokens.");
    }
    addLog("system", `Preset loaded: ${type}`);
  };

  // Clear application cache
  const handleClearCache = () => {
    localStorage.removeItem("ai_resumes_cache");
    setCacheStatus("empty");
    addLog("cache", "Client-side prompt query cache successfully purged.");
  };

  // Abort generating mid-stream
  const handleAbort = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      addLog("system", "Abort signal sent. Cancelling HTTP stream connection.");
    }
  };

  // Start resume generation with streaming simulation
  const handleGenerate = (retryPrompt?: string) => {
    const activePrompt = retryPrompt || prompt;
    if (!activePrompt.trim()) return;

    // 1. Rate-limiting check: Prevent rapid requests (e.g. 3 triggers within 10 seconds)
    const now = Date.now();
    const timeDelta = now - lastRequestTime;
    setLastRequestTime(now);

    let count = rateLimitCount;
    if (timeDelta < 10000) {
      count += 1;
    } else {
      count = 1;
    }
    setRateLimitCount(count);

    if (count >= 3 && rateLimitCoolDown === 0) {
      setStatus("error");
      setRateLimitCoolDown(15);
      addLog("error", "Rate limit exceeded (HTTP 429). Too many requests in short succession.");
      return;
    }

    if (rateLimitCoolDown > 0) {
      addLog("error", `Rejected. API rate-limited. Cooldown: ${rateLimitCoolDown} seconds.`);
      return;
    }

    // Reset stream state
    setStatus("checking_cache");
    setParsedResume({});
    addLog("system", "Initializing generation request context...");

    // 2. Client-side Caching check
    const promptHash = getPromptHash(activePrompt);
    const cachedStore = localStorage.getItem("ai_resumes_cache");
    const cacheMap = cachedStore ? JSON.parse(cachedStore) : {};

    setTimeout(() => {
      if (cacheMap[promptHash]) {
        setStatus("completed");
        setCacheStatus("hit");
        const cachedData = cacheMap[promptHash];
        setParsedResume(JSON.parse(cachedData));
        addLog("cache", `Cache HIT! Retrieved resume for key ${promptHash} instantly.`);
        addLog("cache", "Cost saved: $0.02 (0 API tokens consumed).");
        return;
      }

      // Cache MISS: proceed to simulated LLM stream
      setCacheStatus("miss");
      addLog("cache", `Cache MISS. Unique prompt token signature: ${promptHash}`);
      
      // Select appropriate mock payload based on prompt keywords
      const cleanPrompt = activePrompt.toLowerCase();
      let payload = DEFAULT_RESUME_JSON;
      if (cleanPrompt.includes("java") || cleanPrompt.includes("spring")) {
        payload = MOCK_RESUMES.java;
      } else if (cleanPrompt.includes("ai") || cleanPrompt.includes("llm") || cleanPrompt.includes("streaming")) {
        payload = MOCK_RESUMES.ai;
      } else if (cleanPrompt.includes("dashboard") || cleanPrompt.includes("virtual") || cleanPrompt.includes("frontend")) {
        payload = MOCK_RESUMES.frontend;
      }

      startStreaming(payload, promptHash, cacheMap);
    }, 800);
  };

  // Handles token-by-token character injection to replicate real LLM streaming
  const startStreaming = (payload: string, promptHash: string, cacheMap: Record<string, string>) => {
    setStatus("streaming");
    addLog("system", "Constructing SSE Stream connection (Content-Type: text/event-stream)...");
    addLog("system", "API endpoint queried: /v1/chat/completions?stream=true");

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let currentIndex = 0;
    // Speed factor: stream multiple characters at a time to keep UI fast but visible
    const stepSize = Math.max(1, Math.floor(payload.length / 120)); 

    // Setup Abort signal listener
    controller.signal.addEventListener("abort", () => {
      if (streamIntervalRef.current) {
        window.clearInterval(streamIntervalRef.current);
      }
      setStatus("aborted");
      addLog("error", "Stream aborted: fetch connection aborted by client.");
    });

    const interval = window.setInterval(() => {
      // Check for manual cancel
      if (controller.signal.aborted) return;

      // Simulate connection failures: Halt at 40% if simulation checkbox is active
      if (simulatedFail && currentIndex > payload.length * 0.40) {
        window.clearInterval(interval);
        setStatus("error");
        addLog("error", "Network connection reset (ERR_CONNECTION_RESET) during active token stream.");
        return;
      }

      currentIndex += stepSize;
      
      if (currentIndex >= payload.length) {
        // Stream completed successfully
        window.clearInterval(interval);
        setStatus("completed");
        setParsedResume(JSON.parse(payload));
        
        // Write to client cache
        cacheMap[promptHash] = payload;
        localStorage.setItem("ai_resumes_cache", JSON.stringify(cacheMap));
        addLog("cache", `Cached generated layout details under key ${promptHash}`);
        addLog("system", "Token stream fully completed. Connection closed gracefully.");
      } else {
        // Active stream chunks
        const currentChunk = payload.substring(0, currentIndex);
        
        // Parse the partial JSON as it streams in
        const parsed = parsePartialJSON<ResumeData>(currentChunk);
        setParsedResume(parsed);
        
        const latestToken = payload.substring(currentIndex - stepSize, currentIndex);
        addLog("stream", `Chunk received: "${latestToken.replace(/"/g, '\\"')}" -> Parsed OK`);
      }
    }, 40);

    streamIntervalRef.current = interval;
  };

  // Clean up timers on component unmount
  useEffect(() => {
    return () => {
      if (streamIntervalRef.current) {
        window.clearInterval(streamIntervalRef.current);
      }
    };
  }, []);

  return (
    <div className="app-container">
      {/* Header bar */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">
            <Sparkles size={20} />
          </div>
          <span className="logo-title">AI Resume Copilot</span>
          <span className="logo-badge">Project 2</span>
        </div>
        <div className="header-actions">
          {cacheStatus !== "empty" && (
            <button className="btn btn-secondary" style={{ padding: "0.4rem 0.8rem", fontSize: "0.75rem" }} onClick={handleClearCache}>
              <Trash2 size={13} style={{ marginRight: "0.25rem" }} />
              Purge Cache
            </button>
          )}
          <div className="status-pill">
            <span className={`status-dot ${status === "streaming" ? "active" : status === "error" ? "danger" : status === "aborted" ? "warning" : ""}`} />
            <span className="capitalize" style={{ fontSize: "0.75rem", fontWeight: 600 }}>
              {status === "idle" ? "Ready" : status.replace("_", " ")}
            </span>
          </div>
        </div>
      </header>

      {/* Main split work space */}
      <div className="main-workspace">
        {/* Left Side: Controller Console */}
        <div className="editor-panel">
          {/* Prompt builder card */}
          <div className="panel-section">
            <div className="section-hdr">
              <span className="section-heading">
                <Cpu size={15} className="text-accent-blue" />
                Resume Prompt Configurator
              </span>
            </div>
            
            <textarea
              className="prompt-textarea"
              placeholder="What type of resume would you like to build? Include details like role, company names, experience level, and key skills..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={status === "streaming"}
            />

            <div className="presets-container">
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", width: "100%", fontWeight: 600 }}>PRESET ROLES</span>
              <button className="preset-btn" onClick={() => handleSelectPreset("java")} disabled={status === "streaming"}>
                ☕ Spring Boot Backend
              </button>
              <button className="preset-btn" onClick={() => handleSelectPreset("ai")} disabled={status === "streaming"}>
                🤖 LLM/UX Specialist
              </button>
              <button className="preset-btn" onClick={() => handleSelectPreset("frontend")} disabled={status === "streaming"}>
                💻 React 19 Architect
              </button>
            </div>

            {/* Simulated settings checkboxes */}
            <div style={{ display: "flex", gap: "1rem", alignItems: "center", borderTop: "1px solid var(--border-color)", paddingTop: "0.75rem" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.75rem", cursor: "pointer", color: "var(--text-secondary)" }}>
                <input
                  type="checkbox"
                  checked={simulatedFail}
                  onChange={(e) => setSimulatedFail(e.target.checked)}
                  disabled={status === "streaming"}
                  style={{ cursor: "pointer" }}
                />
                Simulate Connection Reset (ERR)
              </label>
            </div>

            {/* Action buttons */}
            <div className="controls-grid">
              {status === "streaming" ? (
                <button className="btn btn-danger" onClick={handleAbort} style={{ gridColumn: "span 2" }}>
                  <Square size={14} fill="white" />
                  Cancel Stream Generation
                </button>
              ) : (
                <>
                  <button className="btn btn-primary" onClick={() => handleGenerate()} disabled={!prompt.trim()}>
                    <Play size={14} fill="white" />
                    Generate Streaming Resume
                  </button>
                  {status === "error" && (
                    <button className="btn btn-secondary" onClick={() => handleGenerate()} title="Retry Request">
                      <RotateCcw size={14} />
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Cooldown rate-limit notification */}
            {rateLimitCoolDown > 0 && (
              <div className="banner-container banner-error">
                <AlertTriangle size={16} />
                <div>
                  <strong>Rate Limit Triggered (HTTP 429):</strong> API blocked. Cooldown timer: <strong>{rateLimitCoolDown}s</strong>
                </div>
              </div>
            )}

            {/* Cache notice banners */}
            {cacheStatus === "hit" && status === "completed" && (
              <div className="banner-container banner-success">
                <Database size={16} />
                <div>
                  <strong>Instant Cache Hit:</strong> Avoided repeated API query. Saved <strong>$0.02</strong> token cost.
                </div>
              </div>
            )}

            {cacheStatus === "miss" && status === "completed" && (
              <div className="banner-container banner-success" style={{ backgroundColor: "rgba(59, 130, 246, 0.1)", border: "1px solid rgba(59, 130, 246, 0.2)", color: "var(--accent-blue)" }}>
                <CheckCircle2 size={16} />
                <div>
                  <strong>Resume Generation Successful!</strong> Saved to client-side prompt cache.
                </div>
              </div>
            )}
          </div>

          {/* Developer logs console */}
          <div className="panel-section" style={{ flex: 1, minHeight: "220px" }}>
            <div className="section-hdr">
              <span className="section-heading">
                <Terminal size={15} className="text-accent-emerald" />
                Network & Parsing Logs
              </span>
              <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", fontFamily: "monospace" }}>SSE Channels</span>
            </div>

            <div className="dev-console">
              {logs.length === 0 ? (
                <div style={{ color: "var(--text-muted)", fontStyle: "italic", textAlign: "center", marginTop: "4rem" }}>
                  Console idle. Press Generate to begin streaming.
                </div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="log-entry">
                    <span className="log-time">[{log.time}]</span>
                    <span className={`log-tag ${log.tag}`}>{log.tag}</span>
                    <span>{log.message}</span>
                  </div>
                ))
              )}
              <div ref={logsEndRef} />
            </div>
          </div>
        </div>

        {/* Right Side: Resume Render Paper Sheet Canvas */}
        <div className="document-canvas">
          <ResumePreview data={parsedResume} isStreaming={status === "streaming"} />
        </div>
      </div>
    </div>
  );
}
