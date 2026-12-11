const searchInput = document.getElementById("searchInput");
const resultCountInput = document.getElementById("resultCount");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const showAllBtn = document.getElementById("showAllBtn");

const INSTRUCTIONS_PREVIEW_LENGTH = 180;

let allMeals = [];
let currentLimit = 5;
let currentSearchTerm = "";

function formatMealWord(count) {
  return count === 1 ? "meal" : "meals";
}

function showStatusMessage(message, alertClass = "") {
  statusEl.innerHTML = "";
  if (alertClass) {
    const alertDiv = document.createElement("div");
    alertDiv.className = `alert ${alertClass} d-inline-block mb-0`;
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

function setSearchButtonLoading(isLoading) {
  searchBtn.disabled = isLoading;
  if (isLoading) {
    searchBtn.innerHTML = `
      <span class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
      <span>Searching...</span>
    `;
  } else {
    searchBtn.textContent = "Search";
  }
}

function createMealCard(meal) {
  const col = document.createElement("div");
  col.className = "col-12 col-md-6 col-lg-4";

  const card = document.createElement("div");
  card.className = "card meal-card h-100 shadow-sm";

  const img = document.createElement("img");
  img.src = meal.strMealThumb || "";
  img.alt = meal.strMeal || "Meal image";
  img.className = "card-img-top meal-card-img";

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column";

  const title = document.createElement("h5");
  title.className = "card-title fw-semibold mb-2";
  title.textContent = meal.strMeal || "Untitled Meal";

  const badgesWrapper = document.createElement("div");
  badgesWrapper.className = "d-flex flex-wrap gap-2 mb-2";

  const categoryBadge = document.createElement("span");
  categoryBadge.className = "badge bg-warning text-dark";
  categoryBadge.textContent = meal.strCategory || "Unknown Category";

  const areaBadge = document.createElement("span");
  areaBadge.className = "badge bg-info text-dark";
  areaBadge.textContent = meal.strArea || "Unknown Area";

  badgesWrapper.appendChild(categoryBadge);
  badgesWrapper.appendChild(areaBadge);

  const mealId = document.createElement("p");
  mealId.className = "small text-muted mb-2";
  mealId.textContent = `Meal ID: ${meal.idMeal || "N/A"}`;

  const fullText = (meal.strInstructions || "").trim();
  const isLong = fullText.length > INSTRUCTIONS_PREVIEW_LENGTH;
  const shortText = isLong
    ? `${fullText.slice(0, INSTRUCTIONS_PREVIEW_LENGTH).trimEnd()}...`
    : fullText;

  const instructions = document.createElement("p");
  instructions.className = "card-text meal-instructions mb-2";
  instructions.textContent = shortText;

  body.appendChild(title);
  body.appendChild(badgesWrapper);
  body.appendChild(mealId);
  body.appendChild(instructions);

  if (isLong) {
    let expanded = false;
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "btn btn-link btn-sm p-0 mt-auto align-self-start text-decoration-none fw-medium";
    toggleBtn.textContent = "Read more";

    toggleBtn.addEventListener("click", () => {
      expanded = !expanded;
      instructions.textContent = expanded ? fullText : shortText;
      toggleBtn.textContent = expanded ? "Show less" : "Read more";
    });

    body.appendChild(toggleBtn);
  }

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
  setSearchButtonLoading(true);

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

    const total = allMeals.length;
    if (total > currentLimit) {
      const remaining = total - currentLimit;
      showStatusMessage(`Showing ${currentLimit} of ${total} ${formatMealWord(total)} for '${text}'`);
      showAllBtn.textContent = `SHOW ALL (${remaining} more)`;
      showAllBtn.classList.remove("d-none");
    } else if (total === 1) {
      showStatusMessage(`Showing 1 meal for '${text}'`);
      showAllBtn.classList.add("d-none");
    } else {
      showStatusMessage(`Showing all ${total} meals for '${text}'`);
      showAllBtn.classList.add("d-none");
    }

    resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    showStatusMessage("Something went wrong. Please try again.", "alert-danger");
  } finally {
    setSearchButtonLoading(false);
  }
}

showAllBtn.addEventListener("click", () => {
  const remainingMeals = allMeals.slice(currentLimit);
  renderMeals(remainingMeals);
  showAllBtn.classList.add("d-none");

  const total = allMeals.length;
  if (total === 1) {
    showStatusMessage(`Showing 1 meal for '${currentSearchTerm}'`);
  } else {
    showStatusMessage(`Showing all ${total} meals for '${currentSearchTerm}'`);
  }
});

searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});
