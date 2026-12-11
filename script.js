const searchInput = document.getElementById("searchInput");
const resultCountInput = document.getElementById("resultCount");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const showAllBtn = document.getElementById("showAllBtn");

let allMeals = [];
let currentLimit = 5;
let currentSearchTerm = "";

function showStatusMessage(message, alertClass = "") {
  statusEl.innerHTML = "";
  if (alertClass) {
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert ${alertClass} mb-0`;
    alertDiv.setAttribute("role", "alert");
    alertDiv.textContent = message;
    statusEl.appendChild(alertDiv);
  } else {
    statusEl.textContent = message;
  }
}

function showLoadingSpinner() {
  statusEl.innerHTML = `
    <div class="d-inline-flex align-items-center gap-2 text-primary">
      <div class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></div>
      <span>Searching meals...</span>
    </div>
  `;
}

function createMealCard(meal) {
  const col = document.createElement("div");
  col.className = "col-12 col-md-6 col-lg-4";

  const card = document.createElement("div");
  card.className = "card h-100 shadow-sm";

  const img = document.createElement("img");
  img.src = meal.strMealThumb || "";
  img.alt = meal.strMeal || "Meal image";
  img.className = "card-img-top";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column";

  const title = document.createElement("h5");
  title.className = "card-title";
  title.textContent = meal.strMeal || "Untitled Meal";

  const subtitle = document.createElement("h6");
  subtitle.className = "card-subtitle mb-2 text-muted";
  const category = meal.strCategory || "Unknown Category";
  const area = meal.strArea || "Unknown Area";
  subtitle.textContent = `${category} • ${area}`;

  const mealId = document.createElement("p");
  mealId.className = "small text-secondary mb-2";
  mealId.textContent = `Meal ID: ${meal.idMeal || "N/A"}`;

  const instructions = document.createElement("p");
  instructions.className = "card-text";
  instructions.textContent = meal.strInstructions || "";

  body.appendChild(title);
  body.appendChild(subtitle);
  body.appendChild(mealId);
  body.appendChild(instructions);

  card.appendChild(img);
  card.appendChild(body);
  col.appendChild(card);

  return col;
}

function renderMeals(meals) {
  const fragment = document.createDocumentFragment();
  meals.forEach((meal) => {
    fragment.appendChild(createMealCard(meal));
  });
  resultsEl.appendChild(fragment);
}

function getValidatedLimit() {
  const parsed = parseInt(resultCountInput.value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    resultCountInput.value = 5;
    return 5;
  }
  return parsed;
}

async function handleSearch() {
  const text = searchInput.value.trim();

  allMeals = [];
  resultsEl.innerHTML = "";
  showAllBtn.classList.add("d-none");

  if (!text) {
    showStatusMessage("Please type a meal name", "alert-warning");
    return;
  }

  currentSearchTerm = text;
  currentLimit = getValidatedLimit();
  showLoadingSpinner();

  try {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.meals) {
      showStatusMessage(`No meals found for '${text}'`, "alert-info");
      return;
    }

    allMeals = data.meals;
    const initialMeals = allMeals.slice(0, currentLimit);
    renderMeals(initialMeals);

    if (allMeals.length > currentLimit) {
      const remaining = allMeals.length - currentLimit;
      showStatusMessage(`Showing ${currentLimit} of ${allMeals.length} meals for '${text}'`);
      showAllBtn.textContent = `SHOW ALL (${remaining} more)`;
      showAllBtn.classList.remove("d-none");
    } else {
      showStatusMessage(`Showing all ${allMeals.length} meals for '${text}'`);
      showAllBtn.classList.add("d-none");
    }

    resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    showStatusMessage("Something went wrong. Please try again.", "alert-danger");
  }
}

showAllBtn.addEventListener("click", () => {
  const remainingMeals = allMeals.slice(currentLimit);
  renderMeals(remainingMeals);
  showAllBtn.classList.add("d-none");
  showStatusMessage(`Showing all ${allMeals.length} meals for '${currentSearchTerm}'`);
});

searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});
