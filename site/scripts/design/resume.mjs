import puppeteer from "puppeteer-core";
const browser = await puppeteer.launch({ channel: "chrome" });
try {
  const p = await browser.newPage();
  const profile = "https://github.com/Nnguyen-dev2805";
  const projects = [
    [
      "InvoiceReferee",
      "InvoiceReferee",
      "Python · Mistral OCR · FastAPI · React",
      "Built a receipt review pipeline that checks model-proposed amounts against OCR text and links each accepted field to its source. Separated expense policy checks from extraction so reviewers can investigate mismatches.",
    ],
    [
      "Matera Vision",
      "matera-vision",
      "Computer vision · Gemini · Excel",
      "Aligned scanned forms to a template and scored handwritten marks. Routed uncertain regions to a vision-language model and preserved ambiguous answers for manual review.",
    ],
    [
      "Vietnamese PDF Engine",
      "module-gen-file-pdf",
      "EasyOCR · OpenCV · Typst",
      "Grouped OCR regions into labels, restored the image background and fitted translated text into diagrams. Added validation for untranslated labels and missing glyphs after PDF compilation.",
    ],
    [
      "8-Puzzle",
      "8_Puzzles_AI_Project",
      "Python · A* · BFS · Q-learning",
      "Developed an interactive comparison of search algorithms and reinforcement learning. Tracked path length, runtime and memory indicators for A* with a Manhattan distance heuristic.",
    ],
  ];
  await p.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><title>Trương Nhất Nguyên — AI / LLM Engineer</title>
 <style>@page{size:A4;margin:17mm 18mm}body{margin:0;font:10.5pt/1.45 Arial;color:#19191b}
 small,h2{font: bold 10pt Menlo,monospace;color:#b63b0a;text-transform:uppercase;letter-spacing:.04em}
 h1{font: bold 32pt/1.1 Arial;letter-spacing:-.06em;margin:8px 0}
 a{color:inherit;text-decoration:underline;text-underline-offset:3px}
 nav{display:flex;gap:18px;font-size:9.5pt}
 h2{border-top:1px solid #999;padding-top:14px;margin:23px 0 13px}
 h3{display:flex;justify-content:space-between;align-items:baseline;margin:15px 0 3px;font-size:13pt;letter-spacing:-.03em}
 span{font-size:9.5pt;font-weight:400;color:#4d4d4f;letter-spacing:0}
 p{margin:4px 0 8px;color:#353538}strong{color:#19191b}</style>
 <small>AI / LLM Engineer</small><h1>Trương Nhất Nguyên</h1>
 <nav>Ho Chi Minh City, Vietnam<a href="mailto:tnhatnguyen.dev2805@gmail.com">tnhatnguyen.dev2805@gmail.com</a><a href="${profile}">GitHub</a><a href="https://www.linkedin.com/in/tnhatnguyen2805/">LinkedIn</a><a href="https://www.youtube.com/@NNguyen2805">YouTube</a></nav>
 <h2>Education</h2><strong>AI Engineering</strong> · Ho Chi Minh City University of Technology and Engineering (HCMUTE)
 <h2>Selected engineering projects</h2>${projects.map(([title, repo, tools, body]) => `<h3><a href="${profile}/${repo}">${title}</a><span>${tools}</span></h3><p>${body}</p>`).join("")}
 <h2>Technical skills</h2>
 <p><strong>AI and vision</strong> · OCR, LLM extraction, vision-language models, document alignment, image inpainting</p>
 <p><strong>Software</strong> · Python, FastAPI, React, OpenCV, EasyOCR, Typst</p>
 <h2>Competitions</h2>
 <p><strong>Vietnam Student AI Olympiad 2026</strong> · Honorable mention with team HCMUTE.HLD</p>
 <p><strong>MLAI Hackathon 2026</strong> · Team participant</p>
 <p><strong>EXACT 2026, IEEE IJCNN</strong> · Participant in explainable AI for educational question answering</p></html>`);
  await p.pdf({
    path: "public/Truong-Nhat-Nguyen-CV.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
} finally {
  await browser.close();
}
