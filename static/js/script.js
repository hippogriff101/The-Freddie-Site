(function () {
console.log("Hey, welcome to my site fellow coder!")
// OK, I don't know JS, pretty much all of this JavaScript doc is vibecoded! Thats ok, right? We can still be friends? :sob: 

// gh commits
var root = document.getElementById("footer-commit");
if (!root) return;

var owner = root.getAttribute("data-owner");
var repo = root.getAttribute("data-repo");
var link = root.querySelector(".commit-link");
var text = root.querySelector(".commit-text");
var hash = root.querySelector(".commit-hash");

if (!owner || !repo || !link || !text || !hash) return;

fetch("https://api.github.com/repos/" + owner + "/" + repo + "/commits?per_page=1")
    .then(function (res) {
    if (!res.ok) throw new Error("GitHub API request failed");
    return res.json();
    })
    .then(function (commits) {
    if (!Array.isArray(commits) || commits.length === 0) return;

    var latest = commits[0];
    if (!latest.sha || !latest.html_url) return;

    link.href = latest.html_url;
    if (latest.commit && latest.commit.message) {
        var message = latest.commit.message.split("\n")[0].trim();
        if (message) text.textContent = message;
    }
    hash.textContent = "(" + latest.sha.slice(0, 7) + ")";
    })
    .catch(function (error) {
    console.error("GitHub API Error:", error);
    });
})();

// fetch my blog posts 

getLatestPost().then(post => {
  const title = document.getElementById("post-title");
  const date = document.getElementById("post-date");
  const postLink = document.getElementById("post-link");

  if (title) {
    title.textContent = post.title;
  }

  if (date) {
    date.textContent = new Date(post.date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  if (postLink) {
    postLink.href = post.link;
  }
}).catch(function (error) {
  console.error("Blog fetch error:", error);
});

async function getLatestPost() {
  const res = await fetch("https://blog.freddieyershon.co.uk/feed.xml");
  const text = await res.text();

  const parser = new DOMParser();
  const xml = parser.parseFromString(text, "text/xml");

  const entry = xml.querySelector("entry");

  if (!entry) {
    throw new Error("No blog entry found in feed");
  }

  const title = entry.querySelector("title").textContent;
  const date = entry.querySelector("updated").textContent;
  const link = entry.querySelector("link").getAttribute("href");

  return {
    title,
    date,
    link
  };
}

// hackatime things
const heartbeatEl = document.getElementById("heartbeat");
if (heartbeatEl) {
  fetch("/api/heartbeat")
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => {
      const lang = d.language ? ` in ${d.language}` : "";
      const code = document.createElement("code");
      code.textContent = d.project;
      heartbeatEl.replaceChildren(
        "Last coding on ", code, `${lang} with ${d.editor}, ${d.time_ago}.`
      );
    })
    .catch(() => { heartbeatEl.textContent = "Couldn't reach Hackatime right now."; });
}

const hackatimeEl = document.getElementById("hackatime");
if (hackatimeEl) {
  fetch("/api/hackatime")
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => {
      hackatimeEl.replaceChildren(`I have a ${d.streak} day streak and ${d.total} hours of tracked coding.`);
    })
    .catch(() => { hackatimeEl.textContent = "Couldn't reach Hackatime right now."; });
}

// Current time for me
const options = {
  timeZone: 'Europe/London',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false 
};

const weekdayOptions = {
  timeZone: 'Europe/London',
  weekday: 'long'
};

const formatter = new Intl.DateTimeFormat('en-GB', options);
const weekdayFormatter = new Intl.DateTimeFormat('en-GB', weekdayOptions);

function getOrdinalSuffix(day) {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1:  return "st";
    case 2:  return "nd";
    case 3:  return "rd";
    default: return "th";
  }
}

let currentLondonTime = "";

const updateTimeVariable = () => {
  const now = new Date();
  
  const londonDay = parseInt(now.toLocaleDateString('en-GB', { timeZone: 'Europe/London', day: 'numeric' }));
  
  const weekday = weekdayFormatter.format(now);
  
  const parts = formatter.format(now); 
  
  currentLondonTime = `${weekday}, ${londonDay}${getOrdinalSuffix(londonDay)} ${parts}`;
  
  const dateElement = document.getElementById("date");
  if (dateElement) {
    const i = currentLondonTime.lastIndexOf(":");
    const colon = document.createElement("span");
    colon.className = "blink";
    colon.textContent = ":";
    dateElement.replaceChildren(
      currentLondonTime.slice(0, i),
      colon,
      currentLondonTime.slice(i + 1)
    );
  }
  
  console.log("Variable updated:", currentLondonTime);
};

updateTimeVariable();
setInterval(updateTimeVariable, 60000);

const ageEl = document.getElementById("age");
if (ageEl) {
  const birthday = Number(ageEl.dataset.birthday);
  const msPerYear = 365.2425 * 24 * 60 * 60 * 1000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tick = () => {
    ageEl.textContent = ((Date.now() - birthday) / msPerYear).toFixed(reducedMotion ? 2 : 9);
    if (!reducedMotion) requestAnimationFrame(tick);
  };
  tick();
}

// Info button popup
(function () {
  const button = document.getElementById("info-button");
  const overlay = document.getElementById("info-overlay");
  const closeButton = document.getElementById("info-close");
  if (!button || !overlay || !closeButton) return;

  function openOverlay() {
    overlay.hidden = false;
  }

  function closeOverlay() {
    overlay.hidden = true;
  }

  button.addEventListener("click", openOverlay);
  closeButton.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", function (event) {
    if (event.target === overlay) closeOverlay();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !overlay.hidden) closeOverlay();
  });
})();