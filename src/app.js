const view = document.getElementById("view");
function renderHome() {
  view.innerHTML = `
    <div class="card">
      <h2>Home</h2>
    </div>
  `;
}

async function loadMetadata() {
  return fetch("./data/metadata/metadata.json")
    .then(r => r.json())
    .then(j => j.rows);
}

async function loadAnswers() {
  return fetch("./data/metadata/answers_problems.json").then(r => r.json());
}

function answerKeyFromSourcePath(sourcePath) {
  // metadata source_path looks like: rendered/2016_AMC_10B_Problems/Problem_12
  // answers_problems.json keys look like: 2016_AMC_10B_Problems/Problem_12
  if (!sourcePath) return "";
  return String(sourcePath).replace(/^rendered\//, "");
}

async function renderAdmin() {
  view.innerHTML = `
    <div class="card">
      <h2>Admin</h2>

      <label>Topic:</label>
      <select id="topicSel">
        <option value="">(any)</option>
        <option value="Geo">Geo</option>
        <option value="Algebra">Algebra</option>
        <option value="Comb">Comb</option>
        <option value="Num theo">Num theo</option>
        <option value="General">General</option>
      </select>

      <br><br>

      <label>Difficulty:</label>
      <select id="diffSel">
        <option value="">(any)</option>
        <option value="Very Easy">Very Easy</option>
        <option value="Easy">Easy</option>
        <option value="Medium">Medium</option>
        <option value="Hard">Hard</option>
        <option value="Very Hard">Very Hard</option>
      </select>

      <br><br>

      <button id="btnFilter">Generate</button>

      <hr>

      <div id="results">Loading metadata...</div>
    </div>
  `;

  const items = await loadMetadata();

  const resultsDiv = document.getElementById("results");
  const topicSel = document.getElementById("topicSel");
  const diffSel = document.getElementById("diffSel");

  function runFilter() {
    const topic = topicSel.value;
    const diff = diffSel.value;

    const filtered = items.filter(p => {
      if (topic && p.topic !== topic) return false;
      if (diff && p.difficulty !== diff) return false;
      return true;
    });

    resultsDiv.innerHTML = `
      <p><b>Loaded:</b> ${items.length}</p>
      <p><b>Matches:</b> ${filtered.length}</p>
      <ol>
        ${filtered.slice(0, 10).map(p => `<li>${p.id}</li>`).join("")}
      </ol>
    `;
  }

  document.getElementById("btnFilter").addEventListener("click", runFilter);

  runFilter();
}

async function renderTtt() {
  view.innerHTML = `
    <div class="card">
      <h2>Tic-Tac-Toe</h2>

      <label><input type="radio" name="mode" id="modeVaried" checked> Varied</label>
      <label style="margin-left:12px;"><input type="radio" name="mode" id="modeFocused"> Focused</label>

      <br><br>

      <label>Topic (only used for Focused):</label>
      <select id="tttTopic">
        <option value="Geo">Geo</option>
        <option value="Algebra">Algebra</option>
        <option value="Comb">Comb</option>
        <option value="Num theo">Num theo</option>
        <option value="General">General</option>
      </select>

      <br><br>

      <label>Difficulty:</label>
      <select id="tttDiff">
        <option value="Very Easy">Very Easy</option>
        <option value="Easy">Easy</option>
        <option value="Medium" selected>Medium</option>
        <option value="Hard">Hard</option>
        <option value="Very Hard">Very Hard</option>
      </select>

      <br><br>

      <button id="tttGen">Generate Board</button>

      <hr>

      <div id="tttStatus"><b>Turn:</b> X</div>
      <br>

      <div id="tttBoard"></div>

      <hr>

      <h3>Problem</h3>
      <div id="tttProblem" class="small">Click a square.</div>

      <br>

      <button id="btnCorrect">Correct</button>
      <button id="btnWrong">Wrong</button>

      <div id="tttMsg" style="margin-top:10px;"></div>
    </div>
  `;

  const items = await loadMetadata();

  const boardDiv = document.getElementById("tttBoard");
  const statusDiv = document.getElementById("tttStatus");
  const problemDiv = document.getElementById("tttProblem");
  const msgDiv = document.getElementById("tttMsg");

  let currentPlayer = "X";
  let currentCell = null;   // 0..8
  let cellOwner = Array(9).fill(""); // "X" / "O" / ""
  let cellProblem = Array(9).fill(null);

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function selectedMode() {
    return document.getElementById("modeFocused").checked ? "focused" : "varied";
  }

  function buildPool() {
    const diff = document.getElementById("tttDiff").value;
    const mode = selectedMode();
    const topic = document.getElementById("tttTopic").value;

    return items.filter(p => {
      if (p.difficulty !== diff) return false;
      if (mode === "focused" && p.topic !== topic) return false;
      return true;
    });
  }

  function renderBoard() {
    // Simple 3x3 table of buttons
    const cells = Array.from({ length: 9 }, (_, i) => {
      const label = cellOwner[i] || "";
      const disabled = cellOwner[i] ? "disabled" : "";
      return `
        <button class="tttCell" data-i="${i}" ${disabled}
          style="width:90px;height:90px;font-size:32px;margin:4px;cursor:pointer;">
          ${label}
        </button>
      `;
    }).join("");

    boardDiv.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3, 98px);">${cells}</div>`;

    document.querySelectorAll(".tttCell").forEach(btn => {
      btn.addEventListener("click", async () => {
        const i = Number(btn.dataset.i);
        if (cellOwner[i]) return;

        currentCell = i;

        const p = cellProblem[i];
        if (!p) {
          problemDiv.innerHTML = "No problem assigned to this cell (regen board).";
          return;
        }

        const url = "./data/" + p.source_path;
        const html = await fetch(url).then(r => r.text());
        problemDiv.innerHTML = html;

        msgDiv.textContent = "";
      });
    });
  }

  function checkWin() {
    const b = cellOwner;

    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    for (const [a,c,d] of lines) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    }

    if (b.every(x => x)) return "TIE";
    return null;
  }

  function switchPlayer() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusDiv.innerHTML = `<b>Turn:</b> ${currentPlayer}`;
  }

  function resetUIAfterMark() {
    currentCell = null;
    problemDiv.innerHTML = "Click a square.";
    msgDiv.textContent = "";
  }

  function generateBoard() {
    const pool = buildPool();
    if (pool.length < 9) {
      msgDiv.textContent = "Not enough problems for that filter. Try another difficulty/topic.";
      return;
    }

    // pick 9 unique problems
    const used = new Set();
    for (let i = 0; i < 9; i++) {
      let chosen = null;
      let tries = 0;
      while (!chosen && tries < 200) {
        const p = pickRandom(pool);
        const key = p.id || p.source_path;
        if (!used.has(key)) {
          used.add(key);
          chosen = p;
        }
        tries++;
      }
      cellProblem[i] = chosen;
    }

    cellOwner = Array(9).fill("");
    currentPlayer = "X";
    statusDiv.innerHTML = `<b>Turn:</b> ${currentPlayer}`;
    resetUIAfterMark();
    renderBoard();
  }

  document.getElementById("tttGen").addEventListener("click", generateBoard);

  document.getElementById("btnCorrect").addEventListener("click", () => {
    if (currentCell === null) return;
    if (cellOwner[currentCell]) return;

    cellOwner[currentCell] = currentPlayer;
    renderBoard();

    const result = checkWin();
    if (result === "X" || result === "O") {
      msgDiv.textContent = result === "X" ? "Winning Yippeeee!" : "Winning Yippeeee!";
      // disable all cells by filling owners? simplest: just disable clicks by leaving as-is (buttons already disable filled only)
      return;
    }
    if (result === "TIE") {
      msgDiv.textContent = "Tie game!";
      return;
    }

    switchPlayer();
    resetUIAfterMark();
  });

  document.getElementById("btnWrong").addEventListener("click", () => {
    if (currentCell === null) return;
    // wrong = no mark, just switch turns
    switchPlayer();
    resetUIAfterMark();
  });

  // make an initial board
  generateBoard();
}

async function renderJeopardy() {
  view.innerHTML = `
    <div class="card">
      <h2>Jeopardy</h2>

      <label>Topics (pick up to 5):</label><br>
      <label><input type="checkbox" class="topicCb" value="Geo" checked> Geo</label>
      <label><input type="checkbox" class="topicCb" value="Algebra" checked> Algebra</label>
      <label><input type="checkbox" class="topicCb" value="Comb" checked> Comb</label>
      <label><input type="checkbox" class="topicCb" value="Num theo" checked> Num theo</label>
      <label><input type="checkbox" class="topicCb" value="General" checked> General</label>

      <hr>

      <label>Teams (comma separated):</label><br>
      <input id="teamNames" style="width:100%;padding:8px;" value="Team 1, Team 2" />
      <br><br>
      <button id="applyTeams">Apply Teams</button>

      <hr>

      <button id="makeBoard">Generate Board</button>

      <hr>

      <h3>Scoreboard</h3>
      <div id="scoreboard" class="small"></div>

      <hr>

      <div id="board"></div>

      <hr>

      <h3>Problem</h3>
      <div id="problemBox" class="small">Click a cell.</div>

      <br>
      <button id="btnShowJAnswer">Show answer</button>
      <span id="jAnswerText" class="small"></span>

      <hr>

      <div class="small">
        <b>Mark for team:</b>
        <select id="teamSelect"></select>
        <button id="btnJCorrect">Correct</button>
        <button id="btnJWrong">Wrong</button>
        <span id="jMsg"></span>
      </div>
    </div>
  `;

  const items = await loadMetadata();
  const answers = await loadAnswers();

  const DIFFS = ["Very Easy", "Easy", "Medium", "Hard", "Very Hard"];

  let currentProblem = null;
  let currentValue = 0;

  let teamList = [];
  let teamScores = {};

  const scoreboardDiv = document.getElementById("scoreboard");
  const teamSelect = document.getElementById("teamSelect");
  const msgSpan = document.getElementById("jMsg");

  function selectedTopics() {
    return Array.from(document.querySelectorAll(".topicCb"))
      .filter(cb => cb.checked)
      .map(cb => cb.value)
      .slice(0, 5);
  }

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function parseTeamsFromInput() {
    const raw = document.getElementById("teamNames").value || "";
    const names = raw.split(",").map(s => s.trim()).filter(Boolean);
    return names.length ? names : ["Team 1", "Team 2"];
  }

  function renderScoreboard() {
    scoreboardDiv.innerHTML = `
      <ul style="margin:0;padding-left:18px;">
        ${teamList.map(n => `<li><b>${n}:</b> ${teamScores[n] ?? 0}</li>`).join("")}
      </ul>
    `;
  }

  function renderTeamSelect() {
    teamSelect.innerHTML = teamList.map(n => `<option value="${n}">${n}</option>`).join("");
  }

  function applyTeams() {
    const names = parseTeamsFromInput();
    const newScores = {};
    names.forEach(n => {
      newScores[n] = (teamScores[n] ?? 0);
    });
    teamList = names;
    teamScores = newScores;
    renderScoreboard();
    renderTeamSelect();
  }

  async function showProblem(p, value) {
    currentProblem = p;
    currentValue = value;

    const url = "./data/" + p.source_path;
    const html = await fetch(url).then(r => r.text());
    document.getElementById("problemBox").innerHTML = html;

    document.getElementById("jAnswerText").textContent = "";
    msgSpan.textContent = `  (value: ${currentValue})`;
  }

  function generateBoard() {
    const topics = selectedTopics();
    const boardDiv = document.getElementById("board");
    const used = new Set();

    if (topics.length === 0) {
      boardDiv.innerHTML = "<p>Pick at least 1 topic.</p>";
      return;
    }

    const grid = DIFFS.map(diff => topics.map(topic => {
      const pool = items.filter(p =>
        p.topic === topic &&
        p.difficulty === diff &&
        !used.has(p.id)
      );
      const chosen = pool.length ? pickRandom(pool) : null;
      if (chosen) used.add(chosen.id);
      return chosen;
    }));

    const header = `<tr><th></th>${topics.map(t => `<th>${t}</th>`).join("")}</tr>`;
    const rows = grid.map((row, r) => {
      const cells = row.map((p, c) => {
        const value = (r + 1) * 100;
        if (!p) return `<td style="border:1px solid #ddd;padding:6px;">—</td>`;
        return `<td style="border:1px solid #ddd;padding:6px;">
          <button class="cell" data-r="${r}" data-c="${c}" style="width:100%;padding:10px;">${value}</button>
        </td>`;
      }).join("");
      return `<tr><th style="border:1px solid #ddd;padding:6px;text-align:left;">${DIFFS[r]}</th>${cells}</tr>`;
    }).join("");

    boardDiv.innerHTML = `<table style="border-collapse:collapse;width:100%">${header}${rows}</table>`;

    document.querySelectorAll(".cell").forEach(btn => {
      btn.addEventListener("click", async () => {
        const r = Number(btn.dataset.r);
        const c = Number(btn.dataset.c);
        const p = grid[r][c];
        if (!p) return;

        const value = (r + 1) * 100;
        await showProblem(p, value);

        btn.disabled = true;
      });
    });
  }

  document.getElementById("btnShowJAnswer").addEventListener("click", () => {
    if (!currentProblem) return;
    const key = answerKeyFromSourcePath(currentProblem.source_path);
    const ans = answers[key];
    document.getElementById("jAnswerText").textContent = ans ? ` Answer: ${ans}` : " Answer: (not found)";
  });

  document.getElementById("applyTeams").addEventListener("click", () => applyTeams());

  document.getElementById("btnJCorrect").addEventListener("click", () => {
    if (!currentProblem || !currentValue) return;
    const team = teamSelect.value;
    teamScores[team] = (teamScores[team] ?? 0) + currentValue;
    renderScoreboard();
    msgSpan.textContent = " ✅ added";
  });

  document.getElementById("btnJWrong").addEventListener("click", () => {
    if (!currentProblem || !currentValue) return;
    const team = teamSelect.value;
    teamScores[team] = (teamScores[team] ?? 0) - currentValue;
    renderScoreboard();
    msgSpan.textContent = " ❌ subtracted";
  });

  document.getElementById("makeBoard").addEventListener("click", generateBoard);

  applyTeams();
  generateBoard();
}


document.getElementById("btnAdmin").addEventListener("click", () => renderAdmin());
document.getElementById("btnTtt").addEventListener("click", () => renderTtt());
document.getElementById("btnJeopardy").addEventListener("click", () => renderJeopardy());

renderHome();

