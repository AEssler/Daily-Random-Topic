(function () {
  "use strict";

  const topicText = document.getElementById("topic-text");
  const categoryBadge = document.getElementById("category-badge");
  const topicCard = document.getElementById("topic-card");
  const dateDisplay = document.getElementById("date-display");
  const btnShuffle = document.getElementById("btn-shuffle");
  const btnToday = document.getElementById("btn-today");
  const btnShare = document.getElementById("btn-share");
  const filterChips = document.getElementById("filter-chips");
  const toast = document.getElementById("toast");

  let activeCategory = "All";
  let isShowingToday = true;

  // Deterministic hash from a string (for date-seeded randomness)
  function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }

  // Seeded pseudo-random number generator
  function seededRandom(seed) {
    let state = seed;
    return function () {
      state = (state * 1664525 + 1013904223) & 0xffffffff;
      return (state >>> 0) / 0x100000000;
    };
  }

  function getTodayString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function getFilteredTopics() {
    if (activeCategory === "All") return TOPICS;
    return TOPICS.filter(function (t) { return t.category === activeCategory; });
  }

  function getTodayTopic() {
    const pool = getFilteredTopics();
    const dateStr = getTodayString();
    const seed = hashString(dateStr + activeCategory);
    const rng = seededRandom(seed);
    const index = Math.floor(rng() * pool.length);
    return pool[index];
  }

  function getRandomTopic() {
    const pool = getFilteredTopics();
    const index = Math.floor(Math.random() * pool.length);
    return pool[index];
  }

  function displayTopic(topic) {
    topicCard.classList.remove("animate-in");
    // Force reflow to restart animation
    void topicCard.offsetWidth;
    topicCard.classList.add("animate-in");

    topicText.textContent = topic.text;
    categoryBadge.textContent = topic.category;
  }

  function showToday() {
    isShowingToday = true;
    dateDisplay.textContent = formatDate(getTodayString());
    displayTopic(getTodayTopic());
  }

  function showRandom() {
    isShowingToday = false;
    dateDisplay.textContent = "Random Pick";
    displayTopic(getRandomTopic());
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(function () {
      toast.classList.remove("show");
    }, 2000);
  }

  function buildFilterChips() {
    var categories = ["All"];
    var seen = {};
    TOPICS.forEach(function (t) {
      if (!seen[t.category]) {
        seen[t.category] = true;
        categories.push(t.category);
      }
    });

    filterChips.innerHTML = "";
    categories.forEach(function (cat) {
      var chip = document.createElement("button");
      chip.className = "chip" + (cat === activeCategory ? " active" : "");
      chip.textContent = cat;
      chip.addEventListener("click", function () {
        activeCategory = cat;
        buildFilterChips();
        if (isShowingToday) {
          showToday();
        } else {
          showRandom();
        }
      });
      filterChips.appendChild(chip);
    });
  }

  // Event listeners
  btnShuffle.addEventListener("click", showRandom);
  btnToday.addEventListener("click", showToday);
  btnShare.addEventListener("click", function () {
    var text = topicText.textContent;
    var shareText = "Today's topic: " + text + "\n\nFrom Daily Random Topic";

    if (navigator.share) {
      navigator.share({ title: "Daily Random Topic", text: shareText }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).then(function () {
        showToast("Copied to clipboard!");
      });
    } else {
      showToast("Sharing not supported");
    }
  });

  // Initialize
  buildFilterChips();
  showToday();
})();
