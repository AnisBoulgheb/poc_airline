// ── State ──
const state = {
  duration: "5",
  timeOfDay: "day",
  destination: "europe",
  diet: "standard",
};

const DIET_LABELS = {
  standard: "Standard",
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  halal: "Halal",
  gluten_free: "Gluten-Free",
};

// ── Duration slider ──
const durationSlider = document.getElementById("duration");
const durationVal = document.getElementById("duration-val");

durationSlider.addEventListener("input", () => {
  state.duration = durationSlider.value;
  durationVal.textContent = durationSlider.value + "h";
  resetResult();
});

// ── Toggle group helper ──
function setupToggleGroup(groupId, stateKey, activeClass) {
  const group = document.getElementById(groupId);
  group.querySelectorAll(".toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      group
        .querySelectorAll(".toggle-btn")
        .forEach((b) => b.classList.remove("active-blue", "active-gold"));
      btn.classList.add(activeClass);
      state[stateKey] = btn.dataset.val;
      resetResult();
    });
  });
}

setupToggleGroup("time-group", "timeOfDay", "active-blue");
setupToggleGroup("diet-group", "diet", "active-gold");

// ── Destination select ──
document.getElementById("destination").addEventListener("change", (e) => {
  state.destination = e.target.value;
  resetResult();
});

// ── Reset result panel ──
function resetResult() {
  document.getElementById("empty-state").style.display = "";
  document.getElementById("loading-state").style.display = "none";
  document.getElementById("result-card").style.display = "none";
}

// ── Meal recommendation logic ──
function getMealRecommendation(input) {
  const hours = parseFloat(input.duration) || 0;
  const isNight = input.timeOfDay === "night";
  const isHot = ["tropical", "middle_east", "africa"].includes(
    input.destination,
  );
  const isVeg = input.diet === "vegetarian";
  const isVegan = input.diet === "vegan";
  const isGF = input.diet === "gluten_free";
  const isHalal = input.diet === "halal";

  let base;

  if (isNight) {
    base = {
      meal: "Sleep-Friendly Night Meal",
      description: "Designed to aid rest and reduce in-flight fatigue",
      items: isVeg
        ? [
            "Warm lentil soup",
            "Soft bread roll",
            "Chamomile herbal tea",
            "Banana (natural melatonin)",
          ]
        : [
            "Light turkey wrap (tryptophan-rich)",
            "Warm miso soup",
            "Chamomile herbal tea",
            "Dark cherry compote",
          ],
      hydration: "Chamomile tea + still water",
      reason:
        "Night flights need low-sugar, tryptophan-rich foods that support natural sleep cycles.",
      emoji: "🌙",
      tag: "Night Flight",
    };
  } else if (hours < 3) {
    base = {
      meal: "Light Snack Meal",
      description: "Quick, refreshing and easy to digest for short hops",
      items: isVeg
        ? ["Fresh fruit cup", "Greek yogurt", "Granola bar", "Sparkling water"]
        : [
            "Smoked salmon bites",
            "Fresh fruit cup",
            "Whole-grain crackers",
            "Sparkling water",
          ],
      hydration: "Sparkling water + citrus juice",
      reason:
        "Short flights under 3h call for light, low-bloat snacks that don't cause discomfort on landing.",
      emoji: "🥗",
      tag: "Short-Haul",
    };
  } else if (hours <= 6) {
    base = {
      meal: "Balanced Main Meal",
      description:
        "Balanced carbs, proteins and micronutrients for medium flights",
      items: isHalal
        ? [
            "Halal chicken pasta",
            "Cucumber salad",
            "Whole grain roll",
            "Orange juice",
          ]
        : isVeg
          ? [
              "Pasta primavera",
              "Mixed green salad",
              "Whole grain roll",
              "Apple juice",
            ]
          : [
              "Chicken pasta with vegetables",
              "Mixed green salad",
              "Whole grain roll",
              "Orange juice",
            ],
      hydration: "Still water + fruit juice",
      reason:
        "Medium-haul flights benefit from balanced macros to maintain energy and avoid mid-flight slump.",
      emoji: "🍝",
      tag: "Medium-Haul",
    };
  } else {
    base = {
      meal: "High-Protein Long-Haul Meal",
      description:
        "Protein-rich with extra hydration for long-distance flights",
      items: isVegan
        ? [
            "Chickpea & rice bowl",
            "Steamed broccoli",
            "Avocado toast",
            "Coconut water",
            "Dried fruit mix",
          ]
        : isVeg
          ? [
              "Tofu & quinoa bowl",
              "Roasted vegetables",
              "Hummus & pita",
              "Electrolyte drink",
              "Mixed nuts pack",
            ]
          : [
              "Grilled chicken & brown rice",
              "Steamed vegetables",
              "Whole grain bread",
              "Electrolyte sports drink",
              "Protein bar",
            ],
      hydration: "Electrolyte drink + 2x still water",
      reason:
        "Long-haul flights cause dehydration and muscle fatigue — high protein + hydration combat this.",
      emoji: "🍗",
      tag: "Long-Haul",
    };
  }

  if (isHot && !isNight) {
    base.items.push("Extra coconut water bottle");
    base.hydration = "Coconut water + electrolyte drink";
    base.reason +=
      " Hot destination weather demands extra hydration preparation.";
  }

  if (isGF) {
    base.items = base.items.map((item) =>
      item
        .replace(/pasta/gi, "GF pasta")
        .replace(/roll/gi, "GF roll")
        .replace(/bread/gi, "GF bread")
        .replace(/pita/gi, "rice crackers"),
    );
  }

  return base;
}

// ── Submit handler ──
function handleSubmit() {
  const btn = document.getElementById("submit-btn");
  btn.disabled = true;
  btn.innerHTML = `<span class="spin">⚙️</span> Analyzing flight data...`;

  document.getElementById("empty-state").style.display = "none";
  document.getElementById("loading-state").style.display = "flex";
  document.getElementById("result-card").style.display = "none";

  setTimeout(() => {
    const r = getMealRecommendation(state);
    renderResult(r);
    btn.disabled = false;
    btn.innerHTML = `🤖 Get AI Meal Recommendation`;
  }, 700);
}

// ── Render result ──
function renderResult(r) {
  document.getElementById("loading-state").style.display = "none";

  document.getElementById("res-emoji").textContent = r.emoji;
  document.getElementById("res-tag").textContent = r.tag;
  document.getElementById("res-meal").textContent = r.meal;
  document.getElementById("res-desc").textContent = r.description;
  document.getElementById("res-hydration").textContent = r.hydration;
  document.getElementById("res-reason").textContent = r.reason;

  const ul = document.getElementById("res-items");
  ul.innerHTML = r.items
    .map((item, i) => `<li><span class="item-num">${i + 1}</span>${item}</li>`)
    .join("");

  const statsData = [
    { label: "Duration", value: state.duration + "h" },
    {
      label: "Departure",
      value: state.timeOfDay === "night" ? "🌙 Night" : "☀️ Day",
    },
    { label: "Diet", value: DIET_LABELS[state.diet] || "Standard" },
  ];
  document.getElementById("res-stats").innerHTML = statsData
    .map(
      (s) =>
        `<div class="stat-box"><p class="lbl">${s.label}</p><p class="val">${s.value}</p></div>`,
    )
    .join("");

  const card = document.getElementById("result-card");
  card.style.display = "block";
  card.classList.remove("fade-in");
  void card.offsetWidth; // force reflow to restart animation
  card.classList.add("fade-in");
}
