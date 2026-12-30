import { usePageScroll } from "./scroll";
import { Orbit } from "./Orbit";
import React, { useEffect, useState, useRef, useLayoutEffect } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  GlobeHemisphereEast,
  YoutubeLogo,
  GithubLogo,
  LinkedinLogo,
  Copy,
  Check,
  X,
  List,
  ArrowDownRight,
} from "@phosphor-icons/react";
import { enterHero } from "./intro";
import { Badge } from "./Badge";
import { Projects, Detail, work, gh, projectOffset } from "./projects";
import { Field } from "./Motion";
import { Sound } from "./Sound";
import { Album, Activity, CV, youtube } from "./Story";
const email = "tnhatnguyen.dev2805@gmail.com";
const linkedin = "https://www.linkedin.com/in/tnhatnguyen2805/";
const links = [
  ["home", "Home"],
  ["projects", "Projects"],
  ["about", "About"],
  ["recognition", "Recognition"],
];
const info = [
  {
    label: "Vietnam Student AI Olympiad",
    year: "Dec 2026",
    kind: "Honorable mention",
    image: "field.webp",
    caption: "Our team HCMUTE.HLD at the national finals in Đà Nẵng.",
    cert: "olpai.jpg",
  },
  {
    label: "MLAI Hackathon",
    year: "2026",
    kind: "Team participant",
    image: "event.webp",
    caption: "With my teammates at the 2026 MLAI Hackathon.",
  },
  {
    label: "EXACT 2026",
    year: "Jun 2026",
    kind: "Participant",
    cert: "exact.jpg",
    caption:
      "I submitted an entry to the international challenge on explainable AI for educational question answering, part of IEEE IJCNN 2026.",
  },
];
function Clock() {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Ho_Chi_Minh",
  });
  const [now, set] = useState(() => fmt.format(new Date()));
  useEffect(() => {
    const interval = setInterval(() => set(fmt.format(new Date())), 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="clock">
      <GlobeHemisphereEast size={19} />
      Ho Chi Minh City, VN <i /> <time>{now}</time>
    </div>
  );
}
function Social() {
  return (
    <>
      <a href={gh} target="_blank" rel="noreferrer" aria-label="GitHub">
        <GithubLogo weight="fill" />
      </a>
      <a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
        <LinkedinLogo weight="fill" />
      </a>
      <a href={youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
        <YoutubeLogo weight="fill" />
      </a>
    </>
  );
}
function Header() {
  const [menu, setMenu] = useState(false),
    [active, select] = useState("home");
  const burger = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const panel = document.getElementById("nav");
    panel.querySelector("a").focus({ preventScroll: true });
    function dismiss(event) {
      if (
        !panel.contains(event.target) &&
        !burger.current?.contains(event.target)
      )
        setMenu(false);
    }
    const wide = matchMedia("(min-width:761px)");
    const close = () => setMenu(false);
    wide.addEventListener("change", close);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      wide.removeEventListener("change", close);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [menu]);

  useEffect(() => {
    const spy = () =>
      select(
        links
          .filter(
            ([id]) =>
              document.getElementById(id).getBoundingClientRect().top <=
              innerHeight * 0.36,
          )
          .at(-1)?.[0],
      );
    const exit = (e) => {
      if (
        e.key === "Escape" &&
        burger.current?.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false);
        burger.current.focus({ preventScroll: true });
      }
    };
    spy();
    window.addEventListener("scroll", spy);
    window.addEventListener("keydown", exit);
    return () => {
      window.removeEventListener("scroll", spy);
      window.removeEventListener("keydown", exit);
    };
  }, []);
  return (
    <header className="wrap">
      <a
        href="#home"
        aria-label="Nhất Nguyên home"
        onClick={() => setMenu(false)}
      >
        <img src="/ng.svg" alt="" width="56" height="56" />
      </a>
      <nav className={menu ? "open" : ""} id="nav">
        {links.map(([id, name]) => (
          <a
            href={"#" + id}
            key={id}
            aria-current={active === id ? "location" : undefined}
            onClick={() => setMenu(false)}
          >
            {name}
          </a>
        ))}
        <a
          href="#contact"
          className="navContact"
          onClick={() => setMenu(false)}
        >
          Let’s talk
        </a>
      </nav>
      <a className="talk pill" href="#contact" onClick={() => setMenu(false)}>
        Let’s talk <ArrowUpRight weight="bold" />
      </a>
      <button
        className="burger"
        ref={burger}
        aria-label="Menu"
        aria-controls="nav"
        aria-expanded={menu}
        onClick={() => setMenu(!menu)}
      >
        {menu ? <X /> : <List />}
      </button>
    </header>
  );
}
function Hero() {
  const hero = useRef(null);
  useLayoutEffect(() => enterHero(hero.current), []);
  return (
    <section ref={hero} id="home">
      <Field />
      <Header />
      <div className="intro wrap">
        <div className="copy">
          <div className="role" aria-label="AI / LLM Engineer">
            <span aria-hidden className="roleText">
              AI / LLM Engineer
            </span>
          </div>
          <h1 aria-label="Nhất Nguyên">
            {["Nhất", "Nguyên"].map((word, line) => (
              <React.Fragment key={word}>
                {line === 1 && <br />}
                {Array.from(word, (c, i) => (
                  <b
                    aria-hidden
                    key={i}
                    data-initial={i === 0 ? "" : undefined}
                    data-letter={i || undefined}
                  >
                    {c}
                  </b>
                ))}
              </React.Fragment>
            ))}
            <span>
              <b data-initial="" aria-hidden>
                .
              </b>
            </span>
          </h1>
          <p>
            I build AI that reads invoices, checks the numbers and points to the
            source.
          </p>
          <div className="actions">
            <a className="pill" href="#projects">
              View projects <ArrowDownRight weight="bold" />
            </a>
            <Social />
          </div>
        </div>
      </div>
      <Badge github={gh} />
      <div className="edge wrap">
        <Clock />
        <Sound />
        <a href="#projects">
          Scroll to explore <ArrowDown size={17} />
        </a>
      </div>
    </section>
  );
}
function About({ open }) {
  return (
    <>
      <section id="about">
        <div className="wrap profile block">
          <Album />
          <div>
            <div className="byline">Trương Nhất Nguyên · HCMUTE</div>
            <h2>How did it get that answer?</h2>
            <p>
              I study AI engineering in Ho Chi Minh City. When I built a sliding
              puzzle solver, I wanted to see every wrong turn the algorithm
              took.
            </p>
            <p>
              Today I use OCR, computer vision and language models to read
              scanned documents. When a model picks the wrong total, I want to
              see the exact line that fooled it.
            </p>
            <CV />
            <a
              className="more"
              href={linkedin}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <ArrowUpRight />
            </a>
          </div>
        </div>
        <Activity />
      </section>
      <section id="recognition" className="wrap block">
        <h2>Competitions</h2>
        <div className="events">
          {info.map((item, i) => (
            <button
              className="record"
              key={item.label}
              onClick={() => open(i + 4)}
            >
              <span className="eventPhoto">
                <img
                  loading="lazy"
                  src={"/" + (item.image || item.cert)}
                  alt=""
                />
              </span>
              <span>
                <b>{item.label}</b>
                <small>
                  {item.kind} · {item.year}
                </small>
              </span>
              <ArrowUpRight />
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
function Footer() {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = "mailto:" + email;
    }
  }
  return (
    <footer id="contact">
      <a
        className="orbit-home"
        href="#home"
        aria-label="Back to top with Bơ Orbit"
      >
        <Orbit />
      </a>
      <div className="wrap block">
        <a className="big" href={"mailto:" + email}>
          Let’s talk
          <ArrowUpRight />
        </a>
        <button
          className="email"
          onClick={copy}
          aria-label={"Copy email address " + email}
        >
          {email} {copied ? <Check /> : <Copy />}
          <span className="copy-status" role="status">
            {copied ? "Email copied" : ""}
          </span>
        </button>
        <div className="base">
          <span>© {new Date().getFullYear()} Nhất Nguyên</span>
          <Social />
          <a href="#home" className="up">
            Back to top <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  );
}
function Viewer({ item, go }) {
  const modal = useRef(null);
  useLayoutEffect(() => {
    const el = modal.current;
    const opener = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    modal.current.scrollTop = 0;
    modal.current.querySelector(".close").focus({ preventScroll: true });
  }, [item]);
  const award = info[item - 4];
  return (
    <dialog
      ref={modal}
      aria-label={award?.label || "Project details"}
      onCancel={() => go(null)}
      onClick={(e) => {
        if (e.target === modal.current) go(null);
      }}
    >
      <div className="dialogBody">
        <button className="close" onClick={() => go(null)} aria-label="Close">
          <X />
        </button>
        {award ? (
          <article>
            <div className="kicker">
              {award.kind} / {award.year}
            </div>
            <h2>{award.label}</h2>
            <p>{award.caption}</p>
            {[award.image, award.cert].filter(Boolean).map((file) => (
              <img
                className="evidence"
                src={"/" + file}
                key={file}
                alt={
                  file === award.cert
                    ? award.label + " certificate"
                    : award.caption
                }
              />
            ))}
          </article>
        ) : (
          <Detail key={item} id={item} go={go} />
        )}
      </div>
    </dialog>
  );
}
export function App() {
  function readCase() {
    const i = work.findIndex((w) => location.hash === "#case/" + w.repo);
    return i === -1 ? null : i;
  }
  const returnTarget = useRef(null);
  const [item, setItem] = useState(readCase);
  usePageScroll(item !== null);
  // A fragment may be resolved before React has mounted the section.
  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (target && !window.scrollY)
      target.scrollIntoView({ behavior: "instant" });
  }, []);
  useEffect(() => {
    const sync = () => {
      const current = readCase();
      setItem(current);
      if (current === null && returnTarget.current) {
        const { top, opener } = returnTarget.current;
        returnTarget.current = null;
        window.scrollTo({ top, behavior: "instant" });
        requestAnimationFrame(() => {
          if (opener?.isConnected && !document.querySelector("dialog[open]"))
            opener.focus({ preventScroll: true });
        });
      }
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function go(id) {
    if (id !== null && id < 4) {
      if (item === null) {
        returnTarget.current = { top: scrollY, opener: document.activeElement };
        history.pushState(
          { from: location.hash },
          "",
          "#case/" + work[id].repo,
        );
      } else history.replaceState(history.state, "", "#case/" + work[id].repo);
    } else if (readCase() !== null) {
      if (history.state?.from !== undefined) history.back();
      else {
        history.replaceState(null, "", "#projects");
        const current = item;
        requestAnimationFrame(() => {
          const reel = document.querySelector(".reel");
          if (reel) {
            window.scrollTo({
              top: projectOffset(reel, current),
              behavior: "instant",
            });
            reel
              .querySelectorAll(".entry h3 button")
              [current].focus({ preventScroll: true });
          } else {
            const project = document.querySelectorAll(".piece")[current];
            project.scrollIntoView({ behavior: "instant", block: "center" });
            project.querySelector(".project").focus({ preventScroll: true });
          }
        });
      }
    }
    setItem(id);
  }
  return (
    <>
      <main>
        <Hero />
        <Projects open={go} />
        <About open={go} />
      </main>
      <Footer />
      {item !== null && <Viewer item={item} go={go} />}
    </>
  );
}
