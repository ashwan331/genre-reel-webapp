const plotEl = document.getElementById("plot");
const wordcountEl = document.getElementById("wordcount");
const predictBtn = document.getElementById("predictBtn");
const errorMsg = document.getElementById("errorMsg");
const resultPanel = document.getElementById("resultPanel");
const loadingPanel = document.getElementById("loadingPanel");
const genreDisplay = document.getElementById("genreDisplay");
const candidateBars = document.getElementById("candidateBars");

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

plotEl.addEventListener("input", () => {
  wordcountEl.textContent = `${countWords(plotEl.value)} words`;
});

plotEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    predict();
  }
});

predictBtn.addEventListener("click", predict);

async function predict() {
  const plot = plotEl.value.trim();
  errorMsg.hidden = true;

  if (!plot) {
    showError("Please enter a plot summary.");
    return;
  }

  resultPanel.hidden = true;
  loadingPanel.hidden = false;
  predictBtn.disabled = true;

  try {
    const res = await fetch("/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plot }),
    });
    const data = await res.json();

    if (!res.ok) {
      showError(data.error || "Something went wrong. Try again.");
      return;
    }

    renderResult(data);
  } catch (err) {
    showError("Couldn't reach the server. Is app.py running?");
  } finally {
    loadingPanel.hidden = true;
    predictBtn.disabled = false;
  }
}

function renderResult(data) {
  genreDisplay.textContent = data.predicted_genre;
  candidateBars.innerHTML = "";

  const maxScore = Math.max(...data.candidates.map((c) => c.score), 0.001);

  data.candidates.forEach((c) => {
    const row = document.createElement("div");
    row.className = "candidate-row";

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = c.genre;

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    track.appendChild(fill);

    const pct = document.createElement("span");
    pct.className = "pct";
    pct.textContent = `${Math.round(c.score * 100)}%`;

    row.appendChild(name);
    row.appendChild(track);
    row.appendChild(pct);
    candidateBars.appendChild(row);

    requestAnimationFrame(() => {
      fill.style.width = `${(c.score / maxScore) * 100}%`;
    });
  });

  resultPanel.hidden = false;
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.hidden = false;
}
