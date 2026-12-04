import { validate } from "./validator.js";


// ==========================================
// DOM ELEMENTS
// ==========================================

const input = document.querySelector("#input");

const checkButton = document.querySelector("#check");
const clearButton = document.querySelector("#clear");
const exampleButton = document.querySelector("#try-example");

const lineCount = document.querySelector("#line-count");
const feedback = document.querySelector("#feedback");

const emptyState = document.querySelector("#empty-state");
const resultsSection = document.querySelector("#results-section");

const summaryTotal = document.querySelector("#summary-total");
const summaryDetails = document.querySelector("#summary-details");

const tableBody = document.querySelector("#results-table-body");
const mobileResults = document.querySelector("#mobile-results");

const noFilterResults = document.querySelector("#no-filter-results");

const countAll = document.querySelector("#count-all");
const countValid = document.querySelector("#count-valid");
const countInvalid = document.querySelector("#count-invalid");

const filterButtons = [
  ...document.querySelectorAll(".filter-button")
];


// ==========================================
// SAMPLE INPUTS
// ==========================================

const SAMPLE_INPUTS = [
  "L17110MH1973PLC019786",
  "U74999DL2015PTC123456",
  "AAA-1234",
  "AAA1234",
  "U74999ZZ2015PTC123456",
  "hello world"
];


// ==========================================
// APPLICATION STATE
// ==========================================

let allResults = [];

let activeFilter = "all";


// ==========================================
// UPDATE LINE COUNTER
// ==========================================

function updateLineCount() {

  const count = input.value
    .split(/\r?\n/)
    .filter(line => line.trim())
    .length;

  lineCount.textContent =
    `${count} ${count === 1 ? "line" : "lines"}`;

}


// ==========================================
// FEEDBACK MESSAGE
// ==========================================

function setFeedback(message = "") {

  feedback.textContent = message;

}


// ==========================================
// RUN VALIDATION
// ==========================================

function runValidation() {

  setFeedback("");

  const lines = input.value.split(/\r?\n/);

  const seen = new Set();

  const rows = [];


  for (const line of lines) {

    const result = validate(line);

    // Ignore blank lines
    if (!result) continue;


    // Detect duplicates
    result.duplicate = seen.has(result.input);

    seen.add(result.input);

    rows.push(result);

  }


  // Handle empty input
  if (rows.length === 0) {

    allResults = [];

    resultsSection.hidden = true;

    emptyState.hidden = false;

    setFeedback(
      "Enter at least one CIN or LLPIN to begin."
    );

    return;

  }


  allResults = rows;

  activeFilter = "all";


  updateSummary();

  updateFilterButtons();

  renderResults();


  emptyState.hidden = true;

  resultsSection.hidden = false;

}


// ==========================================
// UPDATE SUMMARY
// ==========================================

function updateSummary() {

  const total = allResults.length;

  const valid = allResults.filter(
    item => item.valid
  ).length;

  const invalid = total - valid;


  summaryTotal.textContent =
    `${total} checked`;


  summaryDetails.textContent =
    `${valid} valid format${valid === 1 ? "" : "s"} · ` +
    `${invalid} invalid format${invalid === 1 ? "" : "s"}`;


  countAll.textContent = total;

  countValid.textContent = valid;

  countInvalid.textContent = invalid;

}


// ==========================================
// UPDATE FILTER BUTTONS
// ==========================================

function updateFilterButtons() {

  filterButtons.forEach(button => {

    const selected =
      button.dataset.filter === activeFilter;

    button.classList.toggle(
      "active",
      selected
    );

    button.setAttribute(
      "aria-pressed",
      String(selected)
    );

  });

}


// ==========================================
// FILTER RESULTS
// ==========================================

function getVisibleResults() {

  if (activeFilter === "valid") {

    return allResults.filter(
      item => item.valid
    );

  }


  if (activeFilter === "invalid") {

    return allResults.filter(
      item => !item.valid
    );

  }


  return allResults;

}


// ==========================================
// SAFE ELEMENT CREATION
// ==========================================

function createElement(tag, className, text) {

  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== undefined && text !== null) {
    element.textContent = String(text);
  }

  return element;

}


// ==========================================
// STATUS BADGE
// ==========================================

function createStatus(result) {

  return createElement(
    "span",
    `status-pill ${result.valid ? "valid" : "invalid"}`,
    result.valid
      ? "✓ Valid format"
      : "✕ Invalid"
  );

}


// ==========================================
// ERROR AND WARNING MESSAGES
// ==========================================

function appendMessages(container, result) {


  // Duplicate warning
  if (result.duplicate) {

    container.append(
      createElement(
        "p",
        "duplicate-note",
        "⚠ Duplicate entry"
      )
    );

  }


  // Validation errors
  if (result.errors?.length) {

    const list = createElement(
      "ul",
      "detail-list"
    );

    result.errors.forEach(message => {

      list.append(
        createElement("li", "", message)
      );

    });

    container.append(list);

  }


  // Validation warnings
  if (result.warnings?.length) {

    const list = createElement(
      "ul",
      "detail-list warning"
    );

    result.warnings.forEach(message => {

      list.append(
        createElement("li", "", message)
      );

    });

    container.append(list);

  }

}


// ==========================================
// DESKTOP TABLE ROW
// ==========================================

function createDesktopRow(result) {

  const row = document.createElement("tr");


  const numberCell = createElement(
    "td",
    "cin-cell",
    result.input
  );


  const statusCell = document.createElement("td");

  statusCell.append(
    createStatus(result)
  );


  const typeCell = createElement(
    "td",
    "",
    result.type || result.kind || "—"
  );


  const stateCell = createElement(
    "td",
    "",
    result.state || "—"
  );


  const yearCell = createElement(
    "td",
    "",
    result.year ?? "—"
  );


  row.append(
    numberCell,
    statusCell,
    typeCell,
    stateCell,
    yearCell
  );


  const hasDetails =
    result.duplicate ||
    result.errors?.length ||
    result.warnings?.length;


  if (!hasDetails) {
    return [row];
  }


  const detailRow = document.createElement("tr");

  detailRow.className = "detail-row";


  const detailCell = document.createElement("td");

  detailCell.colSpan = 5;


  appendMessages(detailCell, result);


  detailRow.append(detailCell);


  return [row, detailRow];

}


// ==========================================
// MOBILE RESULT CARD
// ==========================================

function createMobileCard(result) {

  const card = createElement(
    "article",
    "result-card"
  );


  const top = createElement(
    "div",
    "result-card-top"
  );


  top.append(
    createElement(
      "div",
      "cin-cell",
      result.input
    ),

    createStatus(result)
  );


  card.append(top);


  const grid = createElement(
    "div",
    "result-card-grid"
  );


  const fields = [

    ["Category", result.kind || "—"],

    ["Type", result.type || "—"],

    ["State", result.state || "—"],

    ["Year", result.year ?? "—"]

  ];


  fields.forEach(([label, value]) => {

    const field = createElement(
      "div",
      "result-field"
    );

    field.append(

      createElement(
        "small",
        "",
        label
      ),

      createElement(
        "span",
        "",
        value
      )

    );

    grid.append(field);

  });


  card.append(grid);


  appendMessages(card, result);


  return card;

}


// ==========================================
// RENDER RESULTS
// ==========================================

function renderResults() {

  const visible = getVisibleResults();


  tableBody.replaceChildren();

  mobileResults.replaceChildren();


  noFilterResults.hidden =
    visible.length !== 0;


  const tableFragment =
    document.createDocumentFragment();

  const mobileFragment =
    document.createDocumentFragment();


  visible.forEach(result => {

    createDesktopRow(result).forEach(row => {

      tableFragment.append(row);

    });


    mobileFragment.append(
      createMobileCard(result)
    );

  });


  tableBody.append(tableFragment);

  mobileResults.append(mobileFragment);

}


// ==========================================
// RESET APPLICATION
// ==========================================

function clearAll() {

  input.value = "";

  allResults = [];

  activeFilter = "all";


  updateLineCount();

  setFeedback("");


  resultsSection.hidden = true;

  emptyState.hidden = false;


  updateFilterButtons();


  tableBody.replaceChildren();

  mobileResults.replaceChildren();

  noFilterResults.hidden = true;


  input.focus();

}


// ==========================================
// EVENT LISTENERS
// ==========================================


// Update line counter
input.addEventListener(
  "input",
  updateLineCount
);


// Check button
checkButton.addEventListener(
  "click",
  runValidation
);


// Reset button
clearButton.addEventListener(
  "click",
  clearAll
);


// Sample input button
exampleButton.addEventListener(
  "click",
  () => {

    input.value = SAMPLE_INPUTS.join("\n");

    updateLineCount();

    setFeedback("");

    input.focus();

  }
);


// Filter buttons
filterButtons.forEach(button => {

  button.addEventListener(
    "click",
    () => {

      activeFilter = button.dataset.filter;

      updateFilterButtons();

      renderResults();

    }
  );

});


// Keyboard shortcut: Cmd/Ctrl + Enter
input.addEventListener(
  "keydown",
  event => {

    if (
      (event.metaKey || event.ctrlKey) &&
      event.key === "Enter"
    ) {

      runValidation();

    }

  }
);


// ==========================================
// INITIALIZE APPLICATION
// ==========================================

updateLineCount();

updateFilterButtons();