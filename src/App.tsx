/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Mail,
  Menu,
  X,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  Verified Portfolio Data (strictly sourced from attached brief & prompt)   */
/* -------------------------------------------------------------------------- */

const PROFILE = {
  name: 'Mohammed Suhail A',
  title: 'Python & AI Developer',
  email: 'amdsuhail2002@gmail.com',
  linkedin: 'https://www.linkedin.com/in/123mohammedsuhaila',
  linkedinHandle: 'in/123mohammedsuhaila',
  valueProp:
    'Bridging hands-on LLM quality evaluation and enterprise workflow accuracy with Python, FastAPI, RAG, and Vector Database engineering.',
};

type SkillCategoryKey = 'all' | 'ai-llms' | 'vector-dbs' | 'backend-apis' | 'data-tools';

interface SkillCategory {
  key: Exclude<SkillCategoryKey, 'all'>;
  title: string;
  subtitle: string;
  accent: 'cyan' | 'emerald';
  skills: { name: string; detail: string }[];
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    key: 'ai-llms',
    title: 'AI & LLMs',
    subtitle: 'Applied GenAI, retrieval pipelines & quality auditing',
    accent: 'cyan',
    skills: [
      { name: 'RAG Pipelines', detail: 'Grounds LLM prompts in retrieved verified context to reduce hallucinations' },
      { name: 'Tokenization', detail: 'Subword ID mapping affecting context windows, latency, and API cost' },
      { name: 'Embeddings', detail: 'High-dimensional semantic vectors queried via cosine similarity' },
      { name: 'Semantic Caching', detail: 'Reuses responses for semantically similar queries to lower redundant LLM calls' },
      { name: 'LLM Optimization', detail: 'Prompt compression, quantization, batching, and model-size routing' },
      { name: 'AI Agents', detail: 'Multi-step planning, external tool/API calling, observation, and self-correction' },
      { name: 'AI Safety Auditing', detail: 'Policy compliance checks and assistant response verification' },
      { name: 'Fact-Checking (ASIN)', detail: 'Accuracy evaluation across general and product-specific ASIN queries' },
    ],
  },
  {
    key: 'vector-dbs',
    title: 'Vector Databases',
    subtitle: 'Similarity search, semantic caching & hybrid storage',
    accent: 'emerald',
    skills: [
      { name: 'Python FAISS', detail: 'In-memory C++/Python library for local prototyping and static high-speed indexes' },
      { name: 'Redis Vector DB', detail: 'In-memory store supporting hybrid vector search and real-time semantic caching' },
      { name: 'pgvector', detail: 'PostgreSQL extension combining vector similarity with SQL joins and ACID' },
      { name: 'Cosine Similarity', detail: 'Top-K nearest-neighbor vector matching across document embeddings' },
      { name: 'Hybrid Search', detail: 'Combining relational filtering with dense semantic retrieval' },
    ],
  },
  {
    key: 'backend-apis',
    title: 'Backend & APIs',
    subtitle: 'Async Python services, REST design & relational databases',
    accent: 'cyan',
    skills: [
      { name: 'Python', detail: 'Core language for data preparation, backend services, and AI workflows' },
      { name: 'FastAPI', detail: 'Async-first ASGI framework with Pydantic validation and auto OpenAPI docs' },
      { name: 'Flask', detail: 'Lightweight Python framework for simple, synchronous microservices' },
      { name: 'REST APIs', detail: 'Stateless JSON services using GET, POST, PUT, DELETE and idempotency' },
      { name: 'HTTP Status Codes', detail: '200 OK, 201 Created, 400 Bad Request, 404 Not Found, 500 Server Error' },
      { name: 'SQL & DBMS', detail: 'Relational schema design, normalization, and reliable querying' },
      { name: 'ACID Transactions', detail: 'Atomicity, Consistency, Isolation, and Durability guarantees' },
      { name: 'B-Tree Indexing', detail: 'Accelerates relational lookups from linear scans to logarithmic depth' },
    ],
  },
  {
    key: 'data-tools',
    title: 'Data & Core Tools',
    subtitle: 'Data prep, systems fundamentals, enterprise AP & AI dev tools',
    accent: 'emerald',
    skills: [
      { name: 'Pandas', detail: 'Tabular DataFrame cleaning and preparation for ML and RAG ingestion' },
      { name: 'NumPy', detail: 'Vectorized C-backed numerical arrays suited for embedding operations' },
      { name: 'Linux CLI', detail: 'Operational commands: ls -la, grep, chmod, ps aux, top, systemctl' },
      { name: 'OS Fundamentals', detail: 'Process memory isolation vs shared-memory threads and deadlocks' },
      { name: 'Networking', detail: 'TCP/IP 3-way handshake, DNS resolution, HTTP/HTTPS, and TLS' },
      { name: 'SAP & Coupa AP', detail: 'Enterprise Accounts Payable workflows across ID, TH, and PH' },
      { name: 'Faktur Pajak', detail: 'Indonesian regional tax compliance verification workflows' },
      { name: 'ChatGPT Codex', detail: 'AI coding agent for code generation, refactoring, and debugging' },
      { name: 'Claude Code', detail: 'Agentic CLI development assistant for repository-wide workflows' },
    ],
  },
];

interface PipelineStage {
  id: number;
  label: string;
  shortLabel: string;
  what: string;
  pitch: string;
  analogy: string;
}

const PIPELINE_8_STAGES: PipelineStage[] = [
  {
    id: 1,
    label: 'User Query',
    shortLabel: 'Query',
    what: 'The raw natural language prompt sent by the user to the Python / FastAPI backend.',
    pitch: 'Sanitize and validate the incoming user prompt via Pydantic before calling any LLM.',
    analogy: 'A customer handing a written question to a help-desk clerk.',
  },
  {
    id: 2,
    label: 'Tokenization',
    shortLabel: 'Tokens',
    what: 'Breaks raw text into subword units (tokens) and maps each unit to a unique integer ID.',
    pitch: 'LLMs operate on token IDs rather than raw words, so token count directly affects latency and API cost.',
    analogy: 'Breaking a sentence into numbered Scrabble tiles.',
  },
  {
    id: 3,
    label: 'Embeddings',
    shortLabel: 'Embed',
    what: 'Transforms text into high-dimensional numerical vectors representing semantic meaning.',
    pitch: 'Similar meanings cluster close together in vector space, enabling cosine similarity retrieval.',
    analogy: 'Arranging books in a 3D library so related subjects sit on the same shelf.',
  },
  {
    id: 4,
    label: 'Semantic Cache',
    shortLabel: 'Cache',
    what: 'Checks Redis Vector DB to see if a semantically similar question was already answered recently.',
    pitch: 'Cuts redundant LLM API calls to reduce response latency and token spend in production.',
    analogy: 'A barista keeping a popular recipe pinned at the counter to avoid looking it up twice.',
  },
  {
    id: 5,
    label: 'Vector DB',
    shortLabel: 'Vector DB',
    what: 'Searches stored embeddings across FAISS, Redis VDB, or pgvector for top-K relevant chunks.',
    pitch: 'FAISS for local speed, Redis for real-time caching, and pgvector when SQL joins and ACID matter.',
    analogy: 'A GPS instantly locating the closest destinations to your coordinates.',
  },
  {
    id: 6,
    label: 'RAG',
    shortLabel: 'RAG',
    what: 'Retrieval-Augmented Generation: injects retrieved private document chunks into the LLM prompt.',
    pitch: 'Grounds the LLM in verified data to reduce hallucinations without costly model retraining.',
    analogy: 'Taking an open-book exam instead of relying purely on memorization.',
  },
  {
    id: 7,
    label: 'LLM Optimize',
    shortLabel: 'Optimize',
    what: 'Prompt compression, quantization, batching, caching, and routing simpler prompts to smaller models.',
    pitch: 'Balances accuracy, latency, and cost when scaling generative AI applications.',
    analogy: 'Tuning an engine to maintain speed while consuming less fuel.',
  },
  {
    id: 8,
    label: 'AI Agents',
    shortLabel: 'Agents',
    what: 'Agentic systems that plan multi-step tasks, invoke external tools/APIs, inspect outputs, and self-correct.',
    pitch: 'Goes beyond single-turn chat by querying databases, calling REST APIs, and verifying workflow results.',
    analogy: 'Moving from a basic calculator to an assistant who can update spreadsheets and verify outputs.',
  },
];

const PIPELINE_4_CORE: PipelineStage[] = [
  {
    id: 1,
    label: 'Data Ingestion',
    shortLabel: 'Ingestion',
    what: 'Collects and cleans structured or unstructured source documents using Python, Pandas, and NumPy.',
    pitch: 'Reliable retrieval begins with structured, validated source documents free of noise.',
    analogy: 'Sorting and cataloging raw files before placing them into an archive.',
  },
  {
    id: 2,
    label: 'Chunking & Embeddings',
    shortLabel: 'Embeddings',
    what: 'Tokenizes text into manageable chunks and encodes each chunk as a semantic numerical vector.',
    pitch: 'Vector representations capture meaning rather than exact keywords, improving recall on paraphrased queries.',
    analogy: 'Translating every paragraph into coordinates representing its topic.',
  },
  {
    id: 3,
    label: 'Vector DB Retrieval',
    shortLabel: 'Vector DB',
    what: 'Stores and queries embeddings using FAISS, Redis Vector DB, or pgvector for top-K similarity matches.',
    pitch: 'Select the store to fit the workload: local speed (FAISS), real-time cache (Redis), or SQL + ACID (pgvector).',
    analogy: 'Searching a spatial map to pull back the closest matching references immediately.',
  },
  {
    id: 4,
    label: 'LLM Response',
    shortLabel: 'LLM Output',
    what: 'Injects retrieved context chunks into the prompt (RAG) and serves grounded answers via FastAPI.',
    pitch: 'Pairs grounded generation with safety auditing and fact-checking to limit hallucinations.',
    analogy: 'Writing an accurate brief directly from open, verified source folders.',
  },
];

type VectorDbKey = 'faiss' | 'redis' | 'pgvector';

const VECTOR_DBS: Record<
  VectorDbKey,
  {
    name: string;
    profile: string;
    summary: string;
    bestFor: string;
    tradeOff: string;
    stackRole: string;
  }
> = {
  faiss: {
    name: 'Python FAISS',
    profile: 'In-Memory · Local',
    summary:
      'Meta’s C++/Python similarity search library executing directly in RAM or GPU without requiring a separate database server.',
    bestFor: 'Prototyping, local RAG pipelines, and high-speed static vector indexes.',
    tradeOff: 'No built-in persistence, authentication, or relational SQL metadata joins.',
    stackRole: 'Standalone Library',
  },
  redis: {
    name: 'Redis Vector DB',
    profile: 'Sub-ms · Real-Time',
    summary:
      'In-memory datastore enabling hybrid vector search paired with low-latency semantic caching for production LLM endpoints.',
    bestFor: 'Semantic caching, real-time conversational apps, and session memory.',
    tradeOff: 'RAM cost increases significantly as vector dataset volume scales.',
    stackRole: 'Cache + Hybrid Store',
  },
  pgvector: {
    name: 'pgvector (PostgreSQL)',
    profile: 'Relational + Vector',
    summary:
      'Open-source PostgreSQL extension storing embeddings alongside business tables with full ACID compliance and SQL joins.',
    bestFor: 'Enterprise workloads needing strict metadata filtering, ACID guarantees, and SQL joins.',
    tradeOff: 'Lower raw throughput than pure in-memory FAISS at very large index scales.',
    stackRole: 'Relational Extension',
  },
};

const MATCH_TAXONOMY = [
  { label: 'Exact Match', note: 'Identical product specification and SKU alignment' },
  { label: 'Variant', note: 'Same core item differing by attribute such as size or color' },
  { label: 'Unsure', note: 'Ambiguous metadata requiring conservative escalation' },
  { label: 'Total Mismatch', note: 'Distinct product category or conflicting ASIN attributes' },
];

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

/* -------------------------------------------------------------------------- */
/*  Printable ATS-Friendly HTML Resume Generator                              */
/* -------------------------------------------------------------------------- */

function buildDownloadableResumeHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Mohammed Suhail A — Python &amp; AI Developer</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #18181b; max-width: 800px; margin: 40px auto; padding: 0 24px; line-height: 1.55; }
    h1 { margin: 0 0 4px; font-size: 26px; letter-spacing: -0.02em; }
    .role { font-size: 15px; color: #0e7490; font-weight: 600; margin-bottom: 8px; }
    .contact { font-size: 13px; color: #52525b; padding-bottom: 16px; border-bottom: 1px solid #e4e4e7; }
    .contact a { color: #0e7490; text-decoration: none; }
    h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #27272a; margin: 24px 0 8px; padding-bottom: 4px; border-bottom: 1px solid #e4e4e7; }
    p, li { font-size: 13.5px; color: #27272a; }
    ul { margin: 6px 0 0; padding-left: 18px; }
    li { margin-bottom: 5px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; }
    .skill-group strong { display: block; font-size: 12.5px; color: #09090b; margin-bottom: 2px; }
    .skill-group span { font-size: 12.5px; color: #3f3f46; }
    .note { margin-top: 28px; font-size: 11.5px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 10px; }
  </style>
</head>
<body>
  <h1>Mohammed Suhail A</h1>
  <div class="role">Python &amp; AI Developer</div>
  <div class="contact">
    Email: <a href="mailto:${PROFILE.email}">${PROFILE.email}</a> ·
    LinkedIn: <a href="${PROFILE.linkedin}">${PROFILE.linkedin}</a>
  </div>

  <h2>Summary</h2>
  <p>
    Python &amp; AI Developer combining hands-on experience in LLM quality evaluation, AI safety auditing, and enterprise regional SAP/Coupa AP workflows with backend and applied AI foundations in FastAPI, RAG, and Vector Databases.
  </p>

  <h2>Technical Skills</h2>
  <div class="grid">
    <div class="skill-group">
      <strong>AI &amp; LLMs</strong>
      <span>RAG, Tokenization, Embeddings, Cosine Similarity, Semantic Caching, LLM Optimization, AI Agents, AI Safety &amp; Policy Auditing</span>
    </div>
    <div class="skill-group">
      <strong>Vector Databases</strong>
      <span>Python FAISS, Redis Vector DB, pgvector (PostgreSQL), Hybrid Similarity Search</span>
    </div>
    <div class="skill-group">
      <strong>Backend &amp; APIs</strong>
      <span>Python, FastAPI (ASGI, Pydantic, OpenAPI), Flask, REST APIs, SQL, ACID Transactions, B-Tree Indexing</span>
    </div>
    <div class="skill-group">
      <strong>Data, Systems &amp; Tools</strong>
      <span>Pandas, NumPy, Linux CLI (grep, chmod, ps aux, top, systemctl), TCP/IP, HTTP/HTTPS, TLS, DNS, SAP &amp; Coupa AP, Faktur Pajak, ChatGPT Codex, Claude Code</span>
    </div>
  </div>

  <h2>Experience</h2>
  <p><strong>Mahendra Next Wealth</strong> — AI Quality, Evaluation &amp; Enterprise AP Operations<br/>
  <em>Regions: Indonesia, Thailand, Philippines</em></p>
  <ul>
    <li>Worked directly on the AI quality and evaluation layer for an e-commerce AI shopping assistant.</li>
    <li>Fact-checked assistant responses across general user queries and product-specific ASIN queries.</li>
    <li>Audited AI safety and policy compliance across model outputs.</li>
    <li>Performed e-commerce product matching across four states: Exact Match, Variant, Unsure, and Total Mismatch.</li>
    <li>Handled enterprise SAP and Coupa Accounts Payable (AP) workflows across Indonesia, Thailand, and the Philippines, including Faktur Pajak tax validation.</li>
  </ul>

  <h2>Architecture Focus</h2>
  <ul>
    <li><strong>End-to-End Applied AI &amp; RAG Flow:</strong> User Query → Tokenization → Embeddings → Semantic Cache → Vector DB → RAG → LLM Optimization → AI Agents.</li>
    <li><strong>Vector Store Selection:</strong> FAISS (local/in-memory), Redis Vector DB (real-time semantic caching), pgvector (ACID relational + vector joins).</li>
  </ul>

  <div class="note">
    Compiled strictly from verified details provided by Mohammed Suhail A. Exact employment dates and academic details available upon request.
  </div>
</body>
</html>`;
}

/* -------------------------------------------------------------------------- */
/*  Interactive Inline SVG Architecture Diagram                               */
/* -------------------------------------------------------------------------- */

function RagArchitectureDiagram({
  mode,
  stages,
  selectedId,
  onSelect,
}: {
  mode: 'core' | 'full';
  stages: PipelineStage[];
  selectedId: number;
  onSelect: (id: number) => void;
}) {
  const isFull = mode === 'full';
  const viewBoxW = isFull ? 1040 : 920;
  const viewBoxH = isFull ? 172 : 164;
  const nodeW = isFull ? 108 : 196;
  const nodeH = isFull ? 82 : 84;
  const gap = isFull ? 20 : 32;
  const startX = isFull ? 16 : 20;
  const startY = 38;

  return (
    <div className="w-full overflow-x-auto pb-2">
      <svg
        viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
        role="img"
        aria-label={
          isFull
            ? 'Interactive 8-stage Applied AI and RAG architecture diagram'
            : 'Interactive 4-stage RAG pipeline flow diagram'
        }
        className="w-full min-w-[700px] h-auto select-none"
      >
        <defs>
          <marker
            id="arrow-cyan"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#06b6d4" />
          </marker>
          <marker
            id="arrow-muted"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#52525b" />
          </marker>
          <linearGradient id="stage-active-fill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#083344" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#064e3b" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Subtle guide rail line behind nodes */}
        <line
          x1={startX + nodeW / 2}
          y1={startY + nodeH / 2}
          x2={startX + (stages.length - 1) * (nodeW + gap) + nodeW / 2}
          y2={startY + nodeH / 2}
          stroke="#27272a"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Flow direction caption */}
        <text
          x={startX}
          y="20"
          fill="#a1a1aa"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          {isFull
            ? 'Applied AI request lifecycle (click any node to inspect)'
            : 'Core RAG pipeline flow (click any node to inspect)'}
        </text>

        {/* Feedback / semantic loop line in 8-stage mode */}
        {isFull && (
          <g>
            <path
              d={`M ${startX + 3 * (nodeW + gap) + nodeW / 2} ${startY + nodeH}
                  L ${startX + 3 * (nodeW + gap) + nodeW / 2} ${startY + nodeH + 26}
                  L ${startX + 4 * (nodeW + gap) + nodeW / 2} ${startY + nodeH + 26}
                  L ${startX + 4 * (nodeW + gap) + nodeW / 2} ${startY + nodeH + 4}`}
              fill="none"
              stroke="#10b981"
              strokeOpacity="0.55"
              strokeWidth="1.25"
              strokeDasharray="3 3"
              markerEnd="url(#arrow-muted)"
            />
            <text
              x={startX + 3.5 * (nodeW + gap) + nodeW / 2}
              y={startY + nodeH + 42}
              textAnchor="middle"
              fill="#a1a1aa"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              cache hit / miss lookup
            </text>
          </g>
        )}

        {/* Connectors & Nodes */}
        {stages.map((stage, idx) => {
          const x = startX + idx * (nodeW + gap);
          const y = startY;
          const isSelected = stage.id === selectedId;
          const isNextFromSelected = idx > 0 && stages[idx - 1].id === selectedId;
          const connectorX1 = x - gap + 2;
          const connectorX2 = x - 3;

          return (
            <g key={stage.id}>
              {idx > 0 && (
                <line
                  x1={connectorX1}
                  y1={y + nodeH / 2}
                  x2={connectorX2}
                  y2={y + nodeH / 2}
                  stroke={isNextFromSelected || isSelected ? '#06b6d4' : '#52525b'}
                  strokeWidth="1.6"
                  markerEnd={
                    isNextFromSelected || isSelected ? 'url(#arrow-cyan)' : 'url(#arrow-muted)'
                  }
                />
              )}

              <g
                role="button"
                tabIndex={0}
                aria-label={`Inspect stage ${stage.id}: ${stage.label}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(stage.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(stage.id);
                  }
                }}
                className="cursor-pointer outline-none"
                style={{ transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              >
                <rect
                  x={x}
                  y={y}
                  width={nodeW}
                  height={nodeH}
                  rx="10"
                  fill={isSelected ? 'url(#stage-active-fill)' : '#18181b'}
                  stroke={isSelected ? '#06b6d4' : '#27272a'}
                  strokeWidth={isSelected ? '1.8' : '1.2'}
                />

                <text
                  x={x + nodeW / 2}
                  y={y + 28}
                  textAnchor="middle"
                  fill={isSelected ? '#22d3ee' : '#a1a1aa'}
                  fontSize="11"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  0{stage.id}
                </text>

                <text
                  x={x + nodeW / 2}
                  y={y + 52}
                  textAnchor="middle"
                  fill={isSelected ? '#f4f4f5' : '#e4e4e7'}
                  fontSize={isFull ? '11.5' : '13.5'}
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {isFull ? stage.shortLabel : stage.label}
                </text>

                {!isFull && (
                  <text
                    x={x + nodeW / 2}
                    y={y + 69}
                    textAnchor="middle"
                    fill="#a1a1aa"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {stage.id === 1 && 'Python · Pandas'}
                    {stage.id === 2 && 'Tokens · Vectors'}
                    {stage.id === 3 && 'FAISS · Redis · pgvector'}
                    {stage.id === 4 && 'RAG · FastAPI'}
                  </text>
                )}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Portfolio Application                                                */
/* -------------------------------------------------------------------------- */

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [skillFilter, setSkillFilter] = useState<SkillCategoryKey>('all');
  const [diagramMode, setDiagramMode] = useState<'core' | 'full'>('full');
  const [selectedStageId, setSelectedStageId] = useState<number>(6);
  const [selectedDb, setSelectedDb] = useState<VectorDbKey>('faiss');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(PROFILE.email);
      } else {
        const helper = document.createElement('textarea');
        helper.value = PROFILE.email;
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopiedEmail(true);
      showToast('Copied!');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      showToast('Unable to copy email automatically.');
    }
  }, [showToast]);

  const handleDownloadResume = useCallback(() => {
    const html = buildDownloadableResumeHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Mohammed_Suhail_A_Python_AI_Developer_Resume.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Resume summary downloaded.');
  }, [showToast]);

  const activeStages = diagramMode === 'full' ? PIPELINE_8_STAGES : PIPELINE_4_CORE;
  const activeStage =
    activeStages.find((s) => s.id === selectedStageId) ?? activeStages[0];

  const handleModeSwitch = (nextMode: 'core' | 'full') => {
    setDiagramMode(nextMode);
    setSelectedStageId(nextMode === 'full' ? 6 : 3);
  };

  const visibleSkillCategories =
    skillFilter === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.key === skillFilter);

  const activeDb = VECTOR_DBS[selectedDb];

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] flex flex-col">
      {/* ------------------------------------------------------------------ */}
      {/* 1. Sticky Navigation Bar (Clean 3-Zone Contract)                   */}
      {/* ------------------------------------------------------------------ */}
      <header className="sticky top-0 z-40 h-16 bg-[#09090b]/90 backdrop-blur-md border-b border-[#27272a]">
        <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <a
            href="#about"
            className="text-base font-semibold tracking-tight text-[#f4f4f5] whitespace-nowrap shrink-0 hover:text-cyan-400 transition-colors"
          >
            {PROFILE.name}
          </a>

          {/* Zone 2: Concise single-line anchor links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#a1a1aa]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#f4f4f5] transition-colors after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-cyan-400 hover:after:w-full after:transition-all after:duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single primary action (+ mobile menu trigger on narrow screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadResume}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#18181b] text-[#f4f4f5] border border-[#27272a] hover:border-cyan-500/60 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download Resume</span>
            </button>

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#27272a] bg-[#18181b] text-[#f4f4f5] hover:border-cyan-500/60 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile"
            className="md:hidden bg-[#09090b] border-b border-[#27272a] px-5 py-3 flex flex-col gap-1"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 text-sm font-medium text-[#a1a1aa] hover:text-[#f4f4f5] border-b border-[#27272a]/60 last:border-b-0 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="flex-1">
        {/* ---------------------------------------------------------------- */}
        {/* 2. Hero Section (#about)                                         */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="about"
          className="border-b border-[#27272a]"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-16 sm:pt-24 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Primary Focal Anchor */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="font-mono text-xs text-cyan-400 tracking-wide mb-4">
                  {PROFILE.title}
                </p>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-[#f4f4f5] leading-[1.08] [text-wrap:balance]">
                  {PROFILE.name}
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#a1a1aa] leading-relaxed max-w-2xl">
                  {PROFILE.valueProp}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 text-[#09090b] text-sm font-semibold hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>View Projects</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>

                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#18181b] text-[#f4f4f5] text-sm font-medium border border-[#27272a] hover:border-emerald-500/60 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Connect on LinkedIn</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right Column: Minimalist Technical Profile Panel */}
              <div className="lg:col-span-5 flex">
                <div className="w-full rounded-xl bg-[#18181b] border border-[#27272a] p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-xs text-[#a1a1aa] mb-5">
                      Technical profile
                    </p>

                    <dl className="divide-y divide-[#27272a]">
                      <div className="py-3.5 first:pt-0 flex items-baseline justify-between gap-4">
                        <dt className="text-xs font-medium text-[#a1a1aa] shrink-0">
                          Core Stack
                        </dt>
                        <dd className="text-xs font-mono text-[#f4f4f5] text-right">
                          Python · FastAPI · Flask · SQL
                        </dd>
                      </div>
                      <div className="py-3.5 flex items-baseline justify-between gap-4">
                        <dt className="text-xs font-medium text-[#a1a1aa] shrink-0">
                          Applied AI
                        </dt>
                        <dd className="text-xs font-mono text-cyan-300 text-right">
                          RAG · Embeddings · AI Agents
                        </dd>
                      </div>
                      <div className="py-3.5 flex items-baseline justify-between gap-4">
                        <dt className="text-xs font-medium text-[#a1a1aa] shrink-0">
                          Vector Stores
                        </dt>
                        <dd className="text-xs font-mono text-emerald-300 text-right">
                          FAISS · Redis · pgvector
                        </dd>
                      </div>
                      <div className="py-3.5 flex items-baseline justify-between gap-4">
                        <dt className="text-xs font-medium text-[#a1a1aa] shrink-0">
                          Prior Domain
                        </dt>
                        <dd className="text-xs font-mono text-[#f4f4f5] text-right">
                          LLM QA · SAP &amp; Coupa AP
                        </dd>
                      </div>
                      <div className="py-3.5 last:pb-0 flex items-baseline justify-between gap-4">
                        <dt className="text-xs font-medium text-[#a1a1aa] shrink-0">
                          Workflow Tools
                        </dt>
                        <dd className="text-xs font-mono text-[#f4f4f5] text-right">
                          ChatGPT Codex · Claude Code
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#27272a] flex items-center justify-between gap-4 text-xs">
                    <span className="text-[#a1a1aa] truncate font-mono">
                      {PROFILE.email}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Full-Width Summary Row Below Hero Split */}
            <div className="mt-12 pt-8 border-t border-[#27272a] grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h2 className="text-sm font-semibold text-[#f4f4f5]">
                  AI Quality &amp; Safety Evaluation
                </h2>
                <p className="mt-1.5 text-sm text-[#a1a1aa] leading-relaxed">
                  Hands-on fact-checking of e-commerce shopping assistant answers, ASIN verification, and safety/policy compliance audits.
                </p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#f4f4f5]">
                  Backend &amp; RAG Architecture
                </h2>
                <p className="mt-1.5 text-sm text-[#a1a1aa] leading-relaxed">
                  Async FastAPI services, REST contract design, ACID relational storage, semantic caching, and vector retrieval workflows.
                </p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#f4f4f5]">
                  Enterprise AP Operations
                </h2>
                <p className="mt-1.5 text-sm text-[#a1a1aa] leading-relaxed">
                  Operational precision handling SAP and Coupa Accounts Payable workflows across Indonesia, Thailand, and the Philippines.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 3. Interactive Technical Skills Matrix (#skills)                 */}
        {/* ---------------------------------------------------------------- */}
        <section id="skills" className="border-b border-[#27272a]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f4f5]">
                  Technical Skills
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#a1a1aa] max-w-xl">
                  Core tools, frameworks, and AI engineering concepts sourced directly from my background and preparation dossier.
                </p>
              </div>

              {/* Interactive Category Filter Control */}
              <div
                role="tablist"
                aria-label="Filter skills by category"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#18181b] border border-[#27272a] self-start md:self-auto"
              >
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'ai-llms', label: 'AI & LLMs' },
                    { key: 'vector-dbs', label: 'Vector DBs' },
                    { key: 'backend-apis', label: 'Backend' },
                    { key: 'data-tools', label: 'Core Tools' },
                  ] as { key: SkillCategoryKey; label: string }[]
                ).map((tab) => {
                  const active = skillFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSkillFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#27272a] text-cyan-300'
                          : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {visibleSkillCategories.map((category) => (
                <article
                  key={category.key}
                  className="rounded-xl bg-[#18181b] border border-[#27272a] p-6 transition-colors hover:border-[#3f3f46]"
                >
                  <div className="mb-5">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-base font-semibold text-[#f4f4f5]">
                        {category.title}
                      </h3>
                      <span className="font-mono text-xs text-[#a1a1aa] tabular-nums">
                        {category.skills.length} items
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#a1a1aa]">
                      {category.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {category.skills.map((skill) => (
                      <span
                        key={skill.name}
                        title={skill.detail}
                        className={`font-mono text-xs px-2.5 py-1.5 rounded-md bg-[#09090b] border border-[#27272a] text-[#e4e4e7] transition-all duration-150 hover:-translate-y-0.5 ${
                          category.accent === 'cyan'
                            ? 'hover:border-cyan-500/60 hover:text-cyan-300'
                            : 'hover:border-emerald-500/60 hover:text-emerald-300'
                        }`}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 4. Featured Architecture / Projects Showcase (#projects)         */}
        {/* ---------------------------------------------------------------- */}
        <section id="projects" className="border-b border-[#27272a]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f4f5]">
                  Architecture &amp; AI Workflows
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[#a1a1aa] max-w-2xl">
                  Interactive system diagrams and technical workflows representing the RAG architectures, vector store trade-offs, and evaluation practices from my dossier.
                </p>
              </div>

              {/* Pipeline View Switcher */}
              <div
                role="tablist"
                aria-label="Select architecture diagram view"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#18181b] border border-[#27272a] self-start md:self-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={diagramMode === 'full'}
                  onClick={() => handleModeSwitch('full')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    diagramMode === 'full'
                      ? 'bg-[#27272a] text-cyan-300'
                      : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                  }`}
                >
                  8-Stage AI Pipeline
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={diagramMode === 'core'}
                  onClick={() => handleModeSwitch('core')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    diagramMode === 'core'
                      ? 'bg-[#27272a] text-cyan-300'
                      : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                  }`}
                >
                  Core 4-Stage RAG
                </button>
              </div>
            </div>

            {/* Interactive SVG RAG Diagram Card */}
            <div className="rounded-xl bg-[#18181b] border border-[#27272a] p-5 sm:p-7">
              <RagArchitectureDiagram
                mode={diagramMode}
                stages={activeStages}
                selectedId={activeStage.id}
                onSelect={setSelectedStageId}
              />

              {/* Selected Stage Detail Strip (separated by hairline border, not nested card boxes) */}
              <div className="mt-5 pt-6 border-t border-[#27272a] grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-4">
                  <p className="font-mono text-xs text-cyan-400 tabular-nums">
                    Stage 0{activeStage.id} of 0{activeStages.length}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-[#f4f4f5]">
                    {activeStage.label}
                  </h3>
                  <p className="mt-2 text-sm text-[#a1a1aa] leading-relaxed">
                    {activeStage.what}
                  </p>
                </div>

                <div className="md:col-span-4 md:pl-6 md:border-l md:border-[#27272a]">
                  <p className="font-mono text-xs text-emerald-400 mb-2">
                    Engineering focus
                  </p>
                  <p className="text-sm text-[#f4f4f5] leading-relaxed">
                    {activeStage.pitch}
                  </p>
                </div>

                <div className="md:col-span-4 md:pl-6 md:border-l md:border-[#27272a]">
                  <p className="font-mono text-xs text-[#a1a1aa] mb-2">
                    Mental model
                  </p>
                  <p className="text-sm text-[#a1a1aa] leading-relaxed">
                    {activeStage.analogy}
                  </p>
                </div>
              </div>
            </div>

            {/* Secondary Architecture & Workflow Cards */}
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Card 1: Interactive 3-Way Vector DB Comparison */}
              <article className="rounded-xl bg-[#18181b] border border-[#27272a] p-6 flex flex-col justify-between transition-colors hover:border-[#3f3f46]">
                <div>
                  <p className="font-mono text-xs text-cyan-400 mb-2">
                    Architecture comparison
                  </p>
                  <h3 className="text-base font-semibold text-[#f4f4f5]">
                    Vector Database Selection
                  </h3>

                  <div
                    role="tablist"
                    aria-label="Compare vector databases"
                    className="mt-4 inline-flex w-full p-1 rounded-lg bg-[#09090b] border border-[#27272a]"
                  >
                    {(
                      [
                        { key: 'faiss', label: 'FAISS' },
                        { key: 'redis', label: 'Redis VDB' },
                        { key: 'pgvector', label: 'pgvector' },
                      ] as { key: VectorDbKey; label: string }[]
                    ).map((opt) => {
                      const active = selectedDb === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedDb(opt.key)}
                          className={`flex-1 py-1.5 px-2 rounded-md text-xs font-mono transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#27272a] text-cyan-300 font-medium'
                              : 'text-[#a1a1aa] hover:text-[#f4f4f5]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#f4f4f5]">
                        {activeDb.name}
                      </h4>
                      <span className="font-mono text-[11px] text-emerald-400 whitespace-nowrap">
                        {activeDb.profile}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#a1a1aa] leading-relaxed">
                      {activeDb.summary}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 pt-4 border-t border-[#27272a] space-y-2.5 text-xs">
                  <div>
                    <dt className="text-[#a1a1aa] font-medium">Best fit</dt>
                    <dd className="text-[#f4f4f5] mt-0.5 leading-relaxed">
                      {activeDb.bestFor}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#a1a1aa] font-medium">Trade-off</dt>
                    <dd className="text-[#a1a1aa] mt-0.5 leading-relaxed">
                      {activeDb.tradeOff}
                    </dd>
                  </div>
                </dl>
              </article>

              {/* Card 2: E-Commerce AI Evaluation Workflow */}
              <article className="rounded-xl bg-[#18181b] border border-[#27272a] p-6 flex flex-col justify-between transition-colors hover:border-[#3f3f46]">
                <div>
                  <p className="font-mono text-xs text-emerald-400 mb-2">
                    Applied workflow · Mahendra Next Wealth
                  </p>
                  <h3 className="text-base font-semibold text-[#f4f4f5]">
                    LLM Quality &amp; Product Matching
                  </h3>
                  <p className="mt-2 text-sm text-[#a1a1aa] leading-relaxed">
                    Fact-checked e-commerce AI shopping assistant responses across general and product ASIN queries while auditing AI safety and policy compliance.
                  </p>

                  <ul className="mt-4 divide-y divide-[#27272a]">
                    {MATCH_TAXONOMY.map((item) => (
                      <li key={item.label} className="py-2.5 first:pt-0 last:pb-0">
                        <span className="font-mono text-xs text-[#f4f4f5] font-medium">
                          {item.label}
                        </span>
                        <span className="block text-xs text-[#a1a1aa] mt-0.5">
                          {item.note}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-5 pt-4 border-t border-[#27272a] font-mono text-xs text-[#a1a1aa]">
                  ASIN Verification · Safety Auditing · Policy Review
                </p>
              </article>

              {/* Card 3: Backend & API Engineering Blueprint */}
              <article className="rounded-xl bg-[#18181b] border border-[#27272a] p-6 flex flex-col justify-between transition-colors hover:border-[#3f3f46]">
                <div>
                  <p className="font-mono text-xs text-cyan-400 mb-2">
                    Backend blueprint
                  </p>
                  <h3 className="text-base font-semibold text-[#f4f4f5]">
                    FastAPI LLM Serving Stack
                  </h3>
                  <p className="mt-2 text-sm text-[#a1a1aa] leading-relaxed">
                    Structured backend pattern pairing async request handling with strict schema validation, stateless REST semantics, and relational reliability.
                  </p>

                  <pre className="mt-4 rounded-lg bg-[#09090b] border border-[#27272a] p-3.5 text-[11.5px] font-mono text-[#e4e4e7] overflow-x-auto leading-relaxed">
{`POST /api/query   → 201 / 200 JSON
  1. Pydantic request validation
  2. Redis semantic cache lookup
  3. Top-K vector search + RAG
  4. Grounded LLM response`}
                  </pre>
                </div>

                <p className="mt-5 pt-4 border-t border-[#27272a] font-mono text-xs text-[#a1a1aa]">
                  ASGI · Pydantic · OpenAPI · ACID · B-Tree Index
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 5. Professional Experience Timeline (#experience)                */}
        {/* ---------------------------------------------------------------- */}
        <section id="experience" className="border-b border-[#27272a]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f4f5]">
                Experience
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#a1a1aa]">
                Verified responsibilities and domain focus extracted strictly from my attached brief.
              </p>
            </div>

            <div className="relative pl-7 sm:pl-9">
              {/* Vertical timeline line */}
              <div
                aria-hidden="true"
                className="absolute left-[7px] sm:left-[9px] top-2 bottom-2 w-px bg-[#27272a]"
              />

              <div className="space-y-10">
                {/* Timeline Entry 1: Mahendra Next Wealth */}
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-7 sm:-left-9 top-2 w-4 h-4 rounded-full bg-[#09090b] border-2 border-cyan-400"
                  />

                  <article className="rounded-xl bg-[#18181b] border border-[#27272a] p-6 sm:p-7">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold text-[#f4f4f5]">
                          Mahendra Next Wealth
                        </h3>
                        <p className="text-sm text-cyan-400 font-medium mt-0.5">
                          AI Quality, Evaluation &amp; Enterprise AP Operations
                        </p>
                      </div>
                      <p className="font-mono text-xs text-[#a1a1aa] shrink-0">
                        Indonesia · Thailand · Philippines
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2.5 text-sm text-[#d4d4d8] leading-relaxed list-disc pl-5 marker:text-[#52525b]">
                      <li>
                        Worked directly on the <span className="text-[#f4f4f5] font-medium">AI quality and evaluation layer</span> for an e-commerce AI shopping assistant.
                      </li>
                      <li>
                        Fact-checked assistant responses across both general queries and product-specific <span className="font-mono text-xs text-cyan-300">ASIN</span> queries.
                      </li>
                      <li>
                        Audited <span className="text-[#f4f4f5] font-medium">AI safety and policy compliance</span> to verify model response alignment.
                      </li>
                      <li>
                        Performed structured <span className="text-[#f4f4f5] font-medium">e-commerce product matching</span> classifying pairs as exact match, variant, unsure, or total mismatch.
                      </li>
                      <li>
                        Handled enterprise <span className="font-mono text-xs text-[#e4e4e7]">SAP</span> and <span className="font-mono text-xs text-[#e4e4e7]">Coupa</span> Accounts Payable (AP) workflows across Indonesia, Thailand, and the Philippines.
                      </li>
                      <li>
                        Completed regional tax validation workflows including <span className="text-[#f4f4f5] font-medium">Faktur Pajak</span> compliance verification.
                      </li>
                    </ul>

                    <p className="mt-5 pt-4 border-t border-[#27272a] text-xs text-[#a1a1aa]">
                      Exact employment dates were not included in the attached brief and are available upon request.
                    </p>
                  </article>
                </div>

                {/* Timeline Entry 2: Engineering Transition Focus */}
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-7 sm:-left-9 top-2 w-4 h-4 rounded-full bg-[#09090b] border-2 border-emerald-400"
                  />

                  <article className="rounded-xl bg-[#18181b] border border-[#27272a] p-6 sm:p-7">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-semibold text-[#f4f4f5]">
                          Python &amp; AI Engineering Focus
                        </h3>
                        <p className="text-sm text-emerald-400 font-medium mt-0.5">
                          Target Role Direction · Production AI Applications
                        </p>
                      </div>
                      <p className="font-mono text-xs text-[#a1a1aa] shrink-0">
                        Current Focus
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2.5 text-sm text-[#d4d4d8] leading-relaxed list-disc pl-5 marker:text-[#52525b]">
                      <li>
                        Combining practical LLM evaluation and QA insight with <span className="font-mono text-xs text-cyan-300">Python</span>, <span className="font-mono text-xs text-cyan-300">FastAPI</span>, RAG, and Vector Database engineering to build grounded AI applications.
                      </li>
                      <li>
                        Deepening core computer science fundamentals spanning relational DBMS (SQL, ACID, B-Tree indexing), Linux/OS internals (processes, threads, CLI), and networking (TCP/IP, DNS, HTTP/HTTPS, TLS).
                      </li>
                      <li>
                        Leveraging modern AI developer tooling (<span className="font-mono text-xs text-emerald-300">ChatGPT Codex</span> and <span className="font-mono text-xs text-emerald-300">Claude Code</span>) for code generation, refactoring, debugging, and repository-level workflows.
                      </li>
                    </ul>
                  </article>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* 6. Footer / Contact (#contact)                                     */}
      {/* ------------------------------------------------------------------ */}
      <footer id="contact" className="bg-[#09090b]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f4f4f5]">
                Let’s connect
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#a1a1aa] leading-relaxed max-w-md">
                Open to Python &amp; AI Developer opportunities focused on FastAPI backends, RAG systems, vector retrieval, and LLM evaluation workflows.
              </p>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-3">
              {/* Direct Email Row */}
              <div className="rounded-xl bg-[#18181b] border border-[#27272a] p-4 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-3 text-sm font-mono text-[#f4f4f5] hover:text-cyan-400 transition-colors min-w-0"
                >
                  <Mail className="w-4 h-4 text-cyan-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{PROFILE.email}</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#09090b] border border-[#27272a] text-[#f4f4f5] hover:border-cyan-500/60 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Email</span>
                    </>
                  )}
                </button>
              </div>

              {/* LinkedIn Row */}
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-[#18181b] border border-[#27272a] p-4 flex items-center justify-between gap-3 hover:border-emerald-500/60 transition-colors group"
              >
                <div className="min-w-0">
                  <span className="block text-xs text-[#a1a1aa]">LinkedIn</span>
                  <span className="block text-sm font-mono text-[#f4f4f5] group-hover:text-emerald-300 transition-colors truncate">
                    {PROFILE.linkedinHandle}
                  </span>
                </div>
                <ExternalLink
                  className="w-4 h-4 text-[#a1a1aa] group-hover:text-emerald-400 shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-[#27272a] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#a1a1aa]">
            <p>© {new Date().getFullYear()} {PROFILE.name} · Python &amp; AI Developer</p>
            <a
              href="#about"
              className="inline-flex items-center gap-1.5 hover:text-[#f4f4f5] transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {/* ------------------------------------------------------------------ */}
      {/* Toast Notification (Copy Email / Download Resume)                  */}
      {/* ------------------------------------------------------------------ */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 right-6 z-50 transition-all duration-200 pointer-events-none ${
          toastMessage ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        {toastMessage && (
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#18181b] border border-emerald-500/60 text-sm font-medium text-[#f4f4f5] shadow-lg">
            <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
