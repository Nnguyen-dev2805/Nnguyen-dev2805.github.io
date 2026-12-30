import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowsHorizontal,
  Scan,
  ArrowRight,
} from "@phosphor-icons/react";
import "./studies.css";
const studies = [
  {
    label: "Hero",
    tag: "AI / LLM Engineer",
    name: (
      <>
        Nhất <br />
        Nguyên
      </>
    ),
    explanation:
      "Kéo đường quét qua chân dung để chuyển giữa ảnh gốc và các điểm in theo độ sáng.",
    term: "Halftone reveal",
    href: "https://tympanus.net/codrops/2026/01/04/efecto-building-real-time-ascii-and-dithering-effects-with-webgl-shaders/",
  },
  {
    label: "InvoiceReferee",
    tag: "Document intelligence",
    name: (
      <>
        Trace the <br />
        source
      </>
    ),
    explanation:
      "Chọn một con số để tìm đúng dòng trên hóa đơn. Khoản khai 300.000 ₫ có khớp với chứng từ không?",
    term: "Linked highlighting",
    href: "https://distill.pub/2020/communicating-with-interactive-articles/",
  },
  {
    label: "Matera Vision",
    tag: "Computer vision",
    name: (
      <>
        When in <br />
        doubt
      </>
    ),
    explanation:
      "Thay đổi độ đậm của nét bút. Khi nào máy nên chuyển câu trả lời cho người kiểm tra?",
    term: "Explorable explanation",
    href: "https://distill.pub/2020/communicating-with-interactive-articles/",
  },
];
function Portrait() {
  const raw = useRef(),
    screen = useRef(),
    [pos, change] = useState(63);
  useEffect(() => {
    const photo = new Image();
    let alive = true;
    photo.onload = () => {
      if (!alive) return;
      const a = raw.current.getContext("2d"),
        b = screen.current.getContext("2d");
      const f = photo.width / 1000;
      a.filter = "grayscale(1) contrast(1.14)";
      a.drawImage(
        photo,
        240 * f,
        120 * f,
        282 * f,
        310.2 * f,
        0,
        0,
        1200,
        1320,
      );
      const data = a.getImageData(0, 0, 1200, 1320).data;
      b.fillStyle = "#131313";
      b.fillRect(0, 0, 1200, 1320);
      b.fillStyle = "#ff5a21";
      for (let y = 0; y < 1320; y += 10)
        for (let x = y % 20 ? 5 : 0; x < 1200; x += 10) {
          const light = data[(y * 1200 + x) * 4] / 255;
          const radius = 0.45 + 5.14 * Math.pow(light, 1.43);
          b.beginPath();
          b.arc(x, y, radius, 0, Math.PI * 2);
          b.fill();
        }
    };
    photo.src = "/gallery.webp";
    return () => {
      alive = false;
    };
  }, []);
  return (
    <div className="portrait" style={{ "--position": pos + "%" }}>
      <canvas width="1200" height="1320" ref={raw} />
      <canvas width="1200" height="1320" ref={screen} />
      <span className="line">
        <i>
          <ArrowsHorizontal weight="bold" />
        </i>
      </span>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => change(+e.target.value)}
        aria-label="Vị trí đường quét chân dung"
      />
      <div className="readout">
        <span>IMG / 4936</span>
        <span>HALFTONE {100 - pos}%</span>
      </div>
      <div className="registration" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
const entries = [
  ["Tạm tính", "250.000 ₫", "subtotal"],
  ["Thuế GTGT 8%", "20.000 ₫", "vat"],
  ["Tổng cộng", "270.000 ₫", "total"],
];
function Receipt() {
  const [field, set] = useState(2);
  const [name] = entries[field];
  return (
    <div className="device invoice">
      <div className="receipt">
        <div className="top">
          <b>NN</b>
          <span>
            HÓA ĐƠN <br />
            #02805
          </span>
        </div>
        <div className="costs">
          {entries.map(([k, v], i) => (
            <button key={k} aria-pressed={field === i} onClick={() => set(i)}>
              {k}
              <strong>{v}</strong>
            </button>
          ))}
        </div>
        <div className="barcode" />
      </div>
      <div className="panel">
        <div className="legend">
          <Scan size={17} /> Extracted fields
        </div>
        {entries.map(([k, v, c], i) => (
          <button key={c} onClick={() => set(i)} aria-pressed={field === i}>
            {c}
            <span>{v}</span>
          </button>
        ))}
        <p aria-live="polite">
          {field === 2
            ? "Chênh lệch 30.000 ₫. Cần kiểm tra."
            : name + " · Dòng " + (field + 1) + " trên hóa đơn"}
        </p>
      </div>
    </div>
  );
}
function Survey() {
  const [mark, set] = useState(45);
  const verdict =
    mark < 25 ? "Để trống" : mark < 70 ? "Cần người kiểm tra" : "Đã chọn";
  return (
    <div className="device survey">
      <div className="sheet">
        <div className="legend">
          MATERA / FORM 03 <Scan size={22} />
        </div>
        <div className="sample">
          <div className="mark">
            <svg viewBox="0 0 100 100" style={{ opacity: mark / 100 }}>
              <path d="M13 50 Q21 59 37 85 Q61 42 99 4 M16 54 Q21 55 37 80 Q77 20 99 6" />
            </svg>
          </div>
          <div className="value" aria-live="polite">
            <small>ĐỘ ĐẬM</small>
            <strong>{mark}%</strong>
          </div>
        </div>
        <div className="scale">
          <span>0</span>
          <span>25</span>
          <span>70</span>
          <span>100</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={mark}
          aria-label="Độ đậm nét bút"
          onChange={(e) => set(+e.target.value)}
        />
        <div className="verdict" aria-live="polite">
          <i
            style={{
              background:
                mark < 25 ? "gray" : mark < 70 ? "#ff5a21" : "#36a26b",
            }}
          />
          {verdict}
        </div>
      </div>
      <small>Ngưỡng minh họa, không phải kết quả mô hình</small>
    </div>
  );
}
function App() {
  const [page, setPage] = useState(0),
    s = studies[page];
  return (
    <>
      <header>
        <a className="brand" href="/" title="Portfolio">
          <img src="/ng.svg" alt="Nhất Nguyên" />
        </a>
        <nav>
          {studies.map((a, i) => (
            <button
              key={a.label}
              aria-pressed={i === page}
              onClick={() => setPage(i)}
            >
              <span>0{i + 1}</span>
              {a.label}
            </button>
          ))}
        </nav>
        <a href="/" className="original">
          Portfolio <ArrowUpRight />
        </a>
      </header>
      <main key={page}>
        <section>
          <div className="tag">
            <i />
            {s.tag}
          </div>
          <h1>
            {s.name}
            <em>.</em>
          </h1>
          <p>{s.explanation}</p>
          <div className="row">
            <button className="next" onClick={() => setPage((page + 1) % 3)}>
              {page === 2 ? "Về Hero" : "Thử tiếp"}
              <ArrowRight />
            </button>
            <a href={s.href} target="_blank" rel="noreferrer">
              {s.term} <ArrowUpRight />
            </a>
          </div>
        </section>
        <aside>{[<Portrait />, <Receipt />, <Survey />][page]}</aside>
      </main>
      <footer>
        <span>Nhất Nguyên / Motion studies</span>
        <span>
          {page ? "Dữ liệu minh họa" : "DSCF4936.JPG"} 　·　0{page + 1} / 03
        </span>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
