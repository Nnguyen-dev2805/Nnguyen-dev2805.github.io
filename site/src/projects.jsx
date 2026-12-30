import { seek } from "./scroll";
import React, { useState, useEffect } from "react";
import { ArrowUpRight, Check, Code } from "@phosphor-icons/react";
export const gh = "https://github.com/Nnguyen-dev2805";
export const work = [
  {
    title: "InvoiceReferee",
    category: "Document AI",
    repo: "InvoiceReferee",
    tools: "Mistral OCR · LLMs · FastAPI · React",
    summary: "Trace a ₫300,000 claim to a receipt that says ₫270,000.",
    question: "Can a reviewer trace a number back to the receipt?",
    body: "A receipt can contain a subtotal, a tax rate and a total in the same line. The model proposes values, then Python checks the quoted text against OCR and ties each accepted field to its page and position. Unreadable fields stay unresolved.",
    note: "The policy engine checks amounts and permissions separately. The person reviewing the claim can see where a number came from and what still needs a decision.",
    steps: [
      ["Read", "The receipt shows a subtotal of ₫250,000 and 8% tax."],
      ["Verify", "The quoted total matches the subtotal plus ₫20,000 in tax."],
      [
        "Review",
        "The submitted claim is ₫30,000 higher. A reviewer needs to check the difference.",
      ],
    ],
  },
  {
    title: "Matera Vision",
    category: "Computer vision",
    repo: "matera-vision",
    tools: "Python · OpenCV · Gemini · Excel",
    summary:
      "Read hand-marked surveys and send faint strokes for a second look.",
    question: "What should a system do with a faint mark?",
    body: "A scanner can shift an entire form by a few pixels. Matera aligns the page to a template before scoring each option. It checks the results against the rules for that question, including how many answers are allowed.",
    note: "A vision-language model can inspect a crop of a single question. The output keeps an explicit uncertain state, so the review queue can preserve ambiguity instead of forcing a yes or no.",
    steps: [
      ["Align", "The scanned page is registered against a reference layout."],
      [
        "Score",
        "Marks 02 and 04 are clear. The faint stroke on question 03 falls between the thresholds.",
      ],
      ["Review", "The third answer stays uncertain until it can be checked."],
    ],
  },
  {
    title: "Vietnamese PDF Engine",
    category: "Language tools",
    repo: "module-gen-file-pdf",
    tools: "Python · EasyOCR · OpenCV · Typst",
    summary:
      "Translate diagram labels into Vietnamese while preserving the page layout.",
    question: "What happens when a translated label no longer fits?",
    body: "Vietnamese labels can be longer than the source text. OCR locates words, spatial grouping reconstructs the labels, and OpenCV fills the old text area. The renderer then fits the translation into the available space.",
    note: "After Typst compiles the report, the validator looks for missing glyphs and leftover English labels. Recovery starts with Unicode normalization and can fall back to a different font or a simpler layout.",
    steps: [
      ["Locate", "OCR locates the English labels inside a diagram."],
      [
        "Translate",
        "The labels are replaced in place, with sizes adjusted for Vietnamese.",
      ],
      [
        "Validate",
        "After compilation, the PDF is checked for broken characters and missed labels.",
      ],
    ],
  },
  {
    title: "8-Puzzle",
    steps: [
      [
        "Start",
        "Two tiles are out of place. A* looks for the shortest solution.",
      ],
      [
        "Move 5",
        "Moving tile 5 up puts it in the center and frees the space below.",
      ],
      ["Solve", "Tile 8 slides left. The board is solved in two moves."],
    ],
    category: "Search algorithms",
    repo: "8_Puzzles_AI_Project",
    tools: "Python · A* · BFS · Q-learning",
    summary: "Watch A* find the shortest path, then try another shuffle.",
    question: "How much work does it take to find a short path?",
    body: "This visualizer uses a single puzzle to compare uninformed search, heuristics and reinforcement learning. You can follow how each method moves the tiles and compare the paths it discovers.",
    note: "The A* implementation uses a priority queue and Manhattan distance. Along with the path, it records runtime, depth and the largest queue and visited set reached during the search.",
  },
];
import { scramble, solve } from "./solver";
import {
  ArrowRight as Right,
  Play,
  Pause,
  ArrowsClockwise,
} from "@phosphor-icons/react";
const methods = [
  ["Mistral OCR", "Field extraction", "Evidence checks", "Policy review"],
  ["Template alignment", "Mark detection", "VLM inspection", "Review queue"],
  ["EasyOCR", "Label grouping", "OpenCV inpainting", "Typst export"],
  ["Initial state", "Manhattan distance", "Priority queue", "Shortest path"],
];
const tests = [
  "By checking the OCR text against the extracted amount, the reviewer can distinguish tax from total. This example flags a ₫30,000 difference and leaves the final decision with the reviewer.",
  "Compare the mark in row 03 with the darker strokes in rows 02 and 04. Here the third question is routed to review, preserving the faint stroke as evidence.",
  "Check for untranslated labels and missing glyphs after compiling the document. In this example both diagram labels have a Vietnamese counterpart.",
  "Shuffle the board to run a fresh search. The live counters report the number of legal moves on the shortest path and the states expanded before reaching the goal.",
];
function Puzzle({ detail, position }) {
  const [run, set] = useState(() => solve("123406758")),
    [manual, step] = useState(0),
    [play, start] = useState(false);
  const i = position ?? manual;
  useEffect(() => {
    if (!play) return;
    if (i >= run.path.length - 1) {
      start(false);
      return;
    }
    const delay = setTimeout(() => step(i + 1), 360);
    return () => clearTimeout(delay);
  }, [play, i, run]);
  return (
    <>
      <div className="art a3">
        <div className="board">
          {Array.from({ length: 8 }, (_, n) => {
            const pos = run.path[i].indexOf(String(n + 1));
            return (
              <span
                key={n}
                style={{
                  left: (pos % 3) * 33.333 + "%",
                  top: Math.floor(pos / 3) * 33.333 + "%",
                }}
              >
                {n + 1}
              </span>
            );
          })}
          {i === run.path.length - 1 && (
            <img className="solved" src="/ng.svg" alt="Solved" />
          )}
        </div>
        <div className="stat" aria-live="polite">
          {i} / {run.path.length - 1} moves
        </div>
        {!detail && position == null && (
          <button
            className="run"
            onClick={() => {
              if (i === run.path.length - 1) {
                set(solve(scramble()));
                step(0);
              }
              start(!play);
            }}
          >
            {play ? <Pause weight="fill" /> : <Play weight="fill" />}
            {play
              ? "Pause"
              : i === run.path.length - 1
                ? "Shuffle & solve"
                : "Solve"}
          </button>
        )}
      </div>
      {detail && (
        <>
          <div className="steps">
            <button
              onClick={() => {
                set(solve(scramble()));
                step(0);
                start(false);
              }}
            >
              <ArrowsClockwise /> Shuffle
            </button>
            <button
              onClick={() => {
                start(false);
                step((i + 1) % run.path.length);
              }}
            >
              Step
            </button>
            <button
              aria-pressed={play}
              onClick={() => {
                if (i === run.path.length - 1) step(0);
                start(!play);
              }}
            >
              {play ? <Pause /> : <Play />}
              {play ? "Pause" : "Solve"}
            </button>
          </div>
          <p className="metrics" aria-live="polite">
            Move {i} / {run.path.length - 1}　·　{run.visited} states expanded
          </p>
        </>
      )}
    </>
  );
}
function Invoice({ step }) {
  return (
    <>
      <div className="till">
        <div className="ticket">
          <strong>InvoiceReferee</strong>
          <small>HỒ CHÍ MINH　 /　 028</small>
          <div>
            Subtotal <b>250,000</b>
          </div>
          <div>
            VAT (8%) <b>20,000</b>
          </div>
          <div className="amount">
            Total <b>₫270,000</b>
          </div>
          <div className="barcode" />
          <i className="beam" />
        </div>
      </div>
      <div className="audit-slip">
        <span>{["Claim", "Verified total", "Difference"][step]}</span>
        <b>{["₫300,000", "₫270,000", "+₫30,000"][step]}</b>
      </div>
    </>
  );
}
function Survey({ step }) {
  return (
    <>
      <div className="scan-page" />
      <svg className="scope" viewBox="0 0 200 200" aria-hidden="true">
        <circle
          cx="100"
          cy="100"
          r="97"
          fill="#eef4ff"
          stroke="white"
          strokeWidth="6"
        />
        <g transform="rotate(7 100 100)">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${i * 43})`}>
              <text x="43" y="62" fontSize="14" fill="#243aa3">
                0{i + 2}
              </text>
              {[0, 1, 2].map((j) => (
                <rect
                  key={j}
                  x={77 + j * 32}
                  y="47"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="#8492bc"
                />
              ))}
              <path
                transform={`translate(${32 * i} 0)`}
                d="M76 54l9 8q7-13 16-23"
                fill="none"
                stroke="#1a2d8e"
                strokeWidth="3.5"
                opacity={i === 1 ? 0.22 : 1}
              />
            </g>
          ))}
          <rect
            x="32"
            y="80"
            width="140"
            height="36"
            stroke={step === 2 ? "#e54a1a" : "#344be2"}
            strokeWidth="2"
            fill="none"
            strokeDasharray="5 3"
          />
        </g>
      </svg>
      <div className="scan-note">
        {["03 / B", "Faint mark", "Review 03"][step]}
      </div>
    </>
  );
}
function Report({ step }) {
  const vi = step > 0;
  return (
    <div className="report">
      <div className="edition">
        {vi ? "VI" : "EN"}　 /　 01<span>PDF</span>
      </div>
      <strong>{vi ? "Báo cáo" : "Report"}</strong>
      <svg viewBox="0 0 240 151" aria-hidden="true">
        {Array.from({ length: 35 }, (_, i) => (
          <ellipse
            key={i}
            cx="120"
            cy="76"
            rx="108"
            ry="30"
            transform={`rotate(${i * 2.2 - 37} 120 76)`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.15"
          />
        ))}
      </svg>
      <div className="legend">
        <span>{vi ? "Dữ liệu" : "Data"}</span>
        <Right />
        <span>{vi ? "Kết quả" : "Result"}</span>
      </div>
      {step === 2 && (
        <span className="proof">
          <Check weight="bold" /> 2 / 2
        </span>
      )}
    </div>
  );
}
const scenes = [Invoice, Survey, Report];
const actions = [
  ["Scan receipt", "Check claim", "Reset"],
  ["Inspect mark", "Route answer", "Reset"],
  ["Translate", "Check labels", "Reset"],
];
function Demo({ id, detail = false, step, set, story }) {
  if (id === 3)
    return <Puzzle detail={detail} position={story ? step : undefined} />;
  const Scene = scenes[id];
  return (
    <>
      <div className={`art a${id} s${step}`}>
        <div className="scene" aria-hidden="true">
          <Scene step={step} />
        </div>
        {!detail && !story && (
          <button className="run" onClick={() => set((step + 1) % 3)}>
            {step === 2 ? <ArrowsClockwise /> : <Play weight="fill" />}
            {actions[id][step]}
          </button>
        )}
      </div>
      {detail && (
        <div className="steps">
          {work[id].steps.map(([name], n) => (
            <button key={name} aria-pressed={step === n} onClick={() => set(n)}>
              {name}
            </button>
          ))}
        </div>
      )}
      {detail && (
        <p className="caption" aria-live="polite">
          {work[id].steps[step][1]}
        </p>
      )}
    </>
  );
}
function Piece({ w, i, open }) {
  const [step, set] = useState(0);
  return (
    <div className="piece" role="group" aria-label={w.title}>
      <Demo id={i} step={step} set={set} />
      <div className="work-index">
        <span>
          0{i + 1}　/　{w.category}
        </span>
        <span>{i === 3 ? "Live A*" : "Sample data"}</span>
      </div>
      <h3>
        <button
          className="project"
          onClick={() => open(i)}
          aria-label={"Open case study for " + w.title}
        >
          {w.title}
          <ArrowUpRight />
        </button>
      </h3>
      <p aria-live="polite">{step ? w.steps[step][1] : w.summary}</p>
      <div className="stack-line">{w.tools}</div>
    </div>
  );
}
const showcaseQuery =
  "(min-width: 901px) and (min-height: 625px) and (prefers-reduced-motion:no-preference), (min-width:350px) and (min-height:640px) and (prefers-reduced-motion:no-preference)";
export function projectOffset(el, index, stage = 0) {
  return (
    scrollY +
    el.getBoundingClientRect().top +
    ((index + (stage + 0.32) / 3) / work.length) *
      (el.offsetHeight - el.firstChild.offsetHeight)
  );
}
function Showcase({ open }) {
  const root = React.useRef(null);
  const [frame, change] = useState(0);
  const id = Math.floor(frame / 3),
    step = frame % 3;
  const project = work[id];
  React.useLayoutEffect(() => {
    const el = root.current;
    let previous = -1;
    function update() {
      const bounds = el.getBoundingClientRect();
      const position = Math.max(
        0,
        Math.min(1, -bounds.top / (bounds.height - el.firstChild.offsetHeight)),
      );
      if (position === previous) return;
      previous = position;
      const beat = position * work.length;
      change(Math.min(11, Math.floor(beat * 3)));
      el.style.setProperty(
        "--phase",
        Math.min(1, beat - Math.min(3, Math.floor(beat))).toFixed(4),
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  function jump(index, stage = 0) {
    seek(projectOffset(root.current, index, stage), index !== id);
  }
  return (
    <section
      ref={root}
      id="projects"
      className="reel"
      aria-labelledby="work-title"
    >
      <div className="pin">
        <div className="wrap">
          <div className="section-title">
            <h2 id="work-title">
              Selected work<span>.</span>
            </h2>
            <a
              className="more"
              href={gh + "?tab=repositories"}
              target="_blank"
              rel="noreferrer"
            >
              All repositories <ArrowUpRight />
            </a>
          </div>
          <div className="spread">
            <div className="index">
              {work.map((w, i) => (
                <div className="entry" key={w.repo} data-current={i === id}>
                  <h3>
                    <button onClick={() => jump(i)} aria-expanded={i === id}>
                      <small>0{i + 1}</small>
                      {w.title}
                    </button>
                  </h3>
                  <div className="fold" inert={i !== id}>
                    <div>
                      <p>{w.summary}</p>
                      <button
                        className="case-link"
                        aria-label={"View case study for " + w.title}
                        onClick={() => open(i)}
                      >
                        View case study <ArrowUpRight />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="viewer">
              <div className="folio-meta">
                <span>
                  {project.category} · {id === 3 ? "Live A*" : "Sample data"}
                </span>
                <span>0{id + 1} / 04</span>
              </div>
              <div className="plate">
                {work.map((w, i) => (
                  <div
                    className="layer"
                    key={w.repo}
                    data-active={i === id}
                    inert={i !== id}
                  >
                    <Demo
                      id={i}
                      story
                      step={i === id ? step : i < id ? 2 : 0}
                    />
                  </div>
                ))}
              </div>
              <div className="timeline">
                {project.steps.map(([name], i) => (
                  <button
                    key={i}
                    aria-pressed={i === step}
                    onClick={() => jump(id, i)}
                    style={{ "--n": i }}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <p className="narration" key={frame}>
                {project.steps[step][1]}
              </p>
            </div>
          </div>
          <div className="colophon">
            <span>↓　Scroll to explore</span>
            <span>{project.tools}</span>
            <a href="#about">About me ↓</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Projects({ open }) {
  const pending = React.useRef();
  const [wide, setWide] = useState(() => matchMedia(showcaseQuery).matches);
  React.useLayoutEffect(() => {
    const mq = matchMedia(showcaseQuery);
    let width = innerWidth;
    let frame = pending.current;
    function remember() {
      if (width !== innerWidth || mq.matches !== wide) return;
      const section = document.getElementById("projects");
      const rect = section.getBoundingClientRect();
      const center = innerHeight / 2;
      if (rect.top > center || rect.bottom < center) {
        frame = undefined;
        return;
      }
      if (wide) {
        frame = Math.min(
          11,
          Math.max(
            0,
            Math.floor(
              (-rect.top * 12) /
                (rect.height - section.firstChild.offsetHeight),
            ),
          ),
        );
      } else {
        const pieces = Array.from(section.querySelectorAll(".piece"));
        const distance = (el) =>
          Math.abs(
            el.getBoundingClientRect().top + el.offsetHeight / 2 - center,
          );
        const closest = pieces.reduce((a, b) =>
          distance(a) <= distance(b) ? a : b,
        );
        // Two pieces can share a row after rotation. Keep the original case
        // and step until the reader moves to another row.
        const previous = pieces[Math.floor(frame / 3)];
        if (!previous || previous.offsetTop !== closest.offsetTop)
          frame = pieces.indexOf(closest) * 3;
      }
    }
    function resize() {
      if (mq.matches !== wide) {
        pending.current = frame;
        setWide(mq.matches);
      } else {
        width = innerWidth;
        remember();
      }
    }
    if (pending.current !== undefined) {
      const i = Math.floor(pending.current / 3);
      if (wide)
        seek(
          projectOffset(
            document.querySelector(".reel"),
            i,
            pending.current % 3,
          ),
          true,
        );
      else
        document
          .querySelectorAll(".piece")
          [i].scrollIntoView({ block: "center", behavior: "instant" });
      pending.current = undefined;
    }
    remember();
    mq.addEventListener("change", resize);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      mq.removeEventListener("change", resize);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", remember);
    };
  }, [wide]);
  if (wide) return <Showcase open={open} />;
  return (
    <section id="projects" aria-labelledby="work-title">
      <div className="wrap block">
        <div className="section-title">
          <h2 id="work-title">
            Selected work<span>.</span>
          </h2>
          <a
            className="more"
            href={gh + "?tab=repositories"}
            target="_blank"
            rel="noreferrer"
          >
            All repositories <ArrowUpRight />
          </a>
        </div>
        <div className="works">
          {work.map((w, i) => (
            <Piece key={w.repo} w={w} i={i} open={open} />
          ))}
        </div>
      </div>
    </section>
  );
}
function Evidence({ id }) {
  if (id === 0)
    return (
      <a
        className="more"
        target="_blank"
        rel="noreferrer"
        href={
          gh +
          "/InvoiceReferee/blob/405e361ffd1cc1fec629cb7cc9eefedbeced1a92/src/invoice_referee/evidence/extraction.py"
        }
      >
        Read the extraction code <ArrowUpRight />
      </a>
    );
  if (id === 3)
    return (
      <figure>
        <video
          controls
          playsInline
          preload="metadata"
          muted
          src="/work/astar.mp4"
          aria-label="A* moves tiles in the original Python app"
        />
        <figcaption>A* solving a larger shuffle in my Python app.</figcaption>
      </figure>
    );
  const path = id === 1 ? "/work/survey.webp" : "/work/workflow.png";
  const label =
    id === 1
      ? "Matera’s blank reference form for aligning scans"
      : "PDF generation and recovery flow from the project repository";
  return (
    <figure>
      <a href={path} target="_blank" rel="noreferrer">
        <img src={path} alt={label} />
        <figcaption>{label} ↗</figcaption>
      </a>
    </figure>
  );
}
export function Detail({ id, go }) {
  const p = work[id];
  const [step, set] = useState(0);
  return (
    <article>
      <div className="kicker">
        Case 0{id + 1} / {p.category}
      </div>
      <h2>{p.title}</h2>
      <div className="tools">{p.tools}</div>
      <h3>{p.question}</h3>
      <p>{p.body}</p>
      <div className="example">
        {id === 3
          ? "Interactive demo · Live A* search"
          : "Interactive example · Sample data"}
      </div>
      <Demo id={id} detail step={step} set={set} />
      <h3>System architecture</h3>
      <ol className="pipeline">
        {methods[id].map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ol>
      <h3>Engineering decisions</h3>
      <p>{p.note}</p>
      <h3>What to check</h3>
      <p>{tests[id]}</p>
      <Evidence id={id} />
      {id === 3 && (
        <a
          className="more"
          target="_blank"
          rel="noreferrer"
          href="https://www.youtube.com/watch?v=sj3jgI3YAgc"
        >
          Watch on YouTube <ArrowUpRight />
        </a>
      )}
      <div className="links">
        <a
          className="pill"
          href={gh + "/" + p.repo}
          target="_blank"
          rel="noreferrer"
        >
          <Code /> Source code
        </a>
        <button className="more" onClick={() => go((id + 1) % work.length)}>
          Next project <Right />
        </button>
      </div>
    </article>
  );
}
