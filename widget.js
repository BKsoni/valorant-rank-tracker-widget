let riotName, riotTag, region, apiKey, sessionHours, refreshInterval;
let mainDisplayTime, analysisDisplayTime;
let analysisData = {
  topAgent: "N/A",
  agentWR: "0%",
  kd: "0.00",
  hsPercent: "0%",
  topAgentImg: "",
};
let currentAnalysisIndex = 0;

const kdImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2300f3a0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='22 7 13.5 15.5 8.5 10.5 2 17'/%3E%3Cpolyline points='16 7 22 7 22 13'/%3E%3C/svg%3E";
const hsImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2300f3a0' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Ccircle cx='12' cy='12' r='6'/%3E%3Ccircle cx='12' cy='12' r='2'/%3E%3C/svg%3E";

window.addEventListener("onWidgetLoad", function (obj) {
  const fieldData = obj.detail.fieldData;
  riotName = fieldData.riotName;
  riotTag = fieldData.riotTag;
  region = fieldData.region;
  apiKey = fieldData.apiKey;
  sessionHours = fieldData.sessionHours || 12;
  refreshInterval = fieldData.refreshRate * 60 * 1000;

  // Pull the visual settings and multiply by 1000 to convert to milliseconds
  mainDisplayTime = (fieldData.mainDisplaySeconds || 120) * 1000;
  analysisDisplayTime = (fieldData.analysisDisplaySeconds || 12) * 1000;

  if (!apiKey) {
    document.getElementById("rank-name").innerText = "MISSING API KEY";
    return;
  }

  fetchValorantData();
  setInterval(fetchValorantData, refreshInterval);

  // Start the strict sequence timer using the dynamic variable
  setTimeout(cycleViews, mainDisplayTime);
});

function getSafeRegionCode(inputRegion) {
  const cleanRegion = String(inputRegion).toLowerCase().replace("$", "").trim();
  if (
    cleanRegion.includes("asia") ||
    cleanRegion.includes("mumbai") ||
    cleanRegion === "ap"
  )
    return "ap";
  if (cleanRegion.includes("north") || cleanRegion === "na") return "na";
  if (cleanRegion.includes("europe") || cleanRegion === "eu") return "eu";
  if (cleanRegion.includes("korea") || cleanRegion === "kr") return "kr";
  if (cleanRegion.includes("brazil") || cleanRegion === "br") return "br";
  if (cleanRegion.includes("latin") || cleanRegion === "latam") return "latam";
  return "ap";
}

async function fetchValorantData() {
  try {
    const safeRegion = getSafeRegionCode(region);
    const encodedName = encodeURIComponent(riotName);
    const encodedTag = encodeURIComponent(riotTag);
    const headers = { Authorization: apiKey.trim() };

    const [mmrRes, matchRes] = await Promise.all([
      fetch(
        "https://api.henrikdev.xyz/valorant/v2/mmr/" +
          safeRegion +
          "/" +
          encodedName +
          "/" +
          encodedTag,
        { headers }
      ),
      fetch(
        "https://api.henrikdev.xyz/valorant/v3/matches/" +
          safeRegion +
          "/" +
          encodedName +
          "/" +
          encodedTag +
          "?mode=competitive&size=15",
        { headers }
      ),
    ]);

    if (mmrRes.status === 200) {
      const mmrData = await mmrRes.json();
      updateMMR(mmrData.data);
    }
    if (matchRes.status === 200) {
      const matchData = await matchRes.json();
      processSessionAnalysis(matchData.data);
    }
  } catch (error) {
    console.error("API Request failed:", error);
  }
}

function updateMMR(data) {
  const stats = data.current_data;
  document.getElementById("rank-name").innerText = stats.currenttierpatched;
  document.getElementById("rank-rr").innerText = stats.ranking_in_tier + " RR";

  const tierId = stats.currenttier;
  const rankImgEl = document.getElementById("rank-img");
  if (rankImgEl) {
    rankImgEl.setAttribute(
      "src",
      "https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/" +
        tierId +
        "/largeicon.png"
    );
  }

  const lastChange = stats.mmr_change_to_last_game;
  const badge = document.getElementById("last-match");
  if (lastChange > 0) {
    badge.innerText = "LAST MATCH: +" + lastChange + " PTS";
    badge.className = "last-match-badge win";
  } else if (lastChange < 0) {
    badge.innerText = "LAST MATCH: " + lastChange + " PTS";
    badge.className = "last-match-badge loss";
  } else {
    badge.innerText = "LAST MATCH: 0 PTS (DRAW)";
    badge.className = "last-match-badge draw";
  }
}

function processSessionAnalysis(matches) {
  let wins = 0,
    losses = 0,
    draws = 0;
  let totalKills = 0,
    totalDeaths = 0;
  let totalHS = 0,
    totalBody = 0,
    totalLeg = 0;
  let agentMap = {};

  const now = Date.now() / 1000;
  const sessionSeconds = sessionHours * 3600;

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    if (now - match.metadata.game_start > sessionSeconds) continue;

    const player = match.players.all_players.find(
      (p) =>
        p.name.toLowerCase() === riotName.toLowerCase() &&
        p.tag.toLowerCase() === riotTag.toLowerCase()
    );

    if (player) {
      const teamColor = player.team.toLowerCase();
      const isWin = match.teams[teamColor].has_won;
      const isDraw = match.teams.red.rounds_won === match.teams.blue.rounds_won;

      if (isWin) wins++;
      else if (isDraw) draws++;
      else losses++;

      totalKills += player.stats.kills;
      totalDeaths += player.stats.deaths;
      totalHS += player.stats.headshots;
      totalBody += player.stats.bodyshots;
      totalLeg += player.stats.legshots;

      const agent = player.character;
      const agentImage = player.assets.agent.small;

      if (!agentMap[agent]) {
        agentMap[agent] = { matches: 0, wins: 0, img: agentImage };
      }
      agentMap[agent].matches += 1;
      if (isWin) agentMap[agent].wins += 1;
    }
  }

  let wlText = wins + "W - " + losses + "L";
  if (draws > 0) wlText += " (" + draws + "D)";
  document.getElementById("win-loss").innerText = "DAILY W/L: " + wlText;

  if (totalDeaths > 0) analysisData.kd = (totalKills / totalDeaths).toFixed(2);
  const totalShots = totalHS + totalBody + totalLeg;
  if (totalShots > 0)
    analysisData.hsPercent = Math.round((totalHS / totalShots) * 100) + "%";

  let bestAgent = "N/A",
    maxMatches = 0,
    agentWinRate = "0%",
    bestAgentImg = "";
  for (const agent in agentMap) {
    if (agentMap[agent].matches > maxMatches) {
      maxMatches = agentMap[agent].matches;
      bestAgent = agent;
      bestAgentImg = agentMap[agent].img;
      agentWinRate =
        Math.round((agentMap[agent].wins / agentMap[agent].matches) * 100) +
        "%";
    }
  }
  analysisData.topAgent = bestAgent;
  analysisData.agentWR = agentWinRate;
  analysisData.topAgentImg =
    bestAgentImg ||
    "https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/0/largeicon.png";
}

function cycleViews() {
  const statsView = document.querySelector(".stats-view");
  const analysisView = document.querySelector(".analysis-view");

  if (!statsView || !analysisView) return;

  rotateAnalysisInsight();
  statsView.classList.remove("active");
  analysisView.classList.add("active");

  // Utilize the dynamic analysis display time
  setTimeout(() => {
    analysisView.classList.remove("active");
    statsView.classList.add("active");

    // Utilize the dynamic main stats display time
    setTimeout(cycleViews, mainDisplayTime);
  }, analysisDisplayTime);
}

function rotateAnalysisInsight() {
  const titleEl = document.getElementById("analysis-title");
  const statEl = document.getElementById("analysis-stat");
  const iconEl = document.getElementById("analysis-icon");

  if (!titleEl || !statEl || !iconEl) return;

  if (currentAnalysisIndex === 0) {
    titleEl.innerText = "TOP SESSION AGENT";
    statEl.innerText =
      analysisData.topAgent + " (" + analysisData.agentWR + " WR)";
    iconEl.setAttribute("src", analysisData.topAgentImg);
  } else if (currentAnalysisIndex === 1) {
    titleEl.innerText = "SESSION K/D RATIO";
    statEl.innerText = analysisData.kd + " K/D OVERALL";
    iconEl.setAttribute("src", kdImage);
  } else {
    titleEl.innerText = "HEADSHOT PRECISION";
    statEl.innerText = analysisData.hsPercent + " ACCURACY";
    iconEl.setAttribute("src", hsImage);
  }

  currentAnalysisIndex = (currentAnalysisIndex + 1) % 3;
}
