const displayEl = document.getElementById("display");
const expressionEl = document.getElementById("expression");
const keysEl = document.querySelector(".keys");

let currentValue = "0";
let storedValue = null;
let pendingOperator = null;
let shouldResetDisplay = false;

function formatNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "Errore";

  const str = String(num);
  if (Math.abs(num) >= 1e12 || (Math.abs(num) > 0 && Math.abs(num) < 1e-8)) {
    return num.toExponential(6).replace("+", "");
  }

  const parts = str.split(".");
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  if (parts[1] !== undefined) {
    return `${intPart},${parts[1]}`;
  }
  return intPart;
}

function parseDisplay(value) {
  return value.replace(/\./g, "").replace(",", ".");
}

function updateDisplay() {
  displayEl.textContent = formatNumber(parseDisplay(currentValue));
  if (pendingOperator !== null && storedValue !== null) {
    expressionEl.textContent = buildExpressionPreview();
  }
  updateOperatorHighlight();
}

function buildExpressionPreview() {
  if (storedValue === null || !pendingOperator) return "";
  const opSymbol = { "+": "+", "-": "−", "*": "×", "/": "÷" }[pendingOperator];
  return `${formatNumber(storedValue)} ${opSymbol}`;
}

function updateOperatorHighlight() {
  document.querySelectorAll(".key-op").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.value === pendingOperator);
  });
}

function clearAll() {
  currentValue = "0";
  storedValue = null;
  pendingOperator = null;
  shouldResetDisplay = false;
  expressionEl.textContent = "";
  updateDisplay();
}

function inputDigit(digit) {
  if (shouldResetDisplay) {
    expressionEl.textContent = "";
    currentValue = digit;
    shouldResetDisplay = false;
  } else if (currentValue === "0") {
    currentValue = digit;
  } else if (currentValue.replace(/[.,]/g, "").length < 12) {
    currentValue += digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (shouldResetDisplay) {
    currentValue = "0,";
    shouldResetDisplay = false;
  } else if (!currentValue.includes(",")) {
    currentValue += ",";
  }
  updateDisplay();
}

function toggleSign() {
  if (currentValue === "0") return;
  currentValue = currentValue.startsWith("-")
    ? currentValue.slice(1)
    : `-${currentValue}`;
  updateDisplay();
}

function applyPercent() {
  const num = parseFloat(parseDisplay(currentValue));
  currentValue = String(num / 100);
  updateDisplay();
}

function setOperator(op) {
  const current = parseFloat(parseDisplay(currentValue));

  if (storedValue !== null && pendingOperator && !shouldResetDisplay) {
    compute();
  } else {
    storedValue = current;
  }

  pendingOperator = op;
  shouldResetDisplay = true;
  updateDisplay();
}

function compute() {
  if (storedValue === null || !pendingOperator) return;

  const a = storedValue;
  const b = parseFloat(parseDisplay(currentValue));
  let result;

  switch (pendingOperator) {
    case "+":
      result = a + b;
      break;
    case "-":
      result = a - b;
      break;
    case "*":
      result = a * b;
      break;
    case "/":
      result = b === 0 ? NaN : a / b;
      break;
    default:
      return;
  }

  const opSymbol = { "+": "+", "-": "−", "*": "×", "/": "÷" }[pendingOperator];
  expressionEl.textContent = `${formatNumber(a)} ${opSymbol} ${formatNumber(b)} =`;

  currentValue = String(result);
  storedValue = null;
  pendingOperator = null;
  shouldResetDisplay = true;
  updateDisplay();
}

function handleAction(action, value) {
  switch (action) {
    case "clear":
      clearAll();
      break;
    case "toggle-sign":
      toggleSign();
      break;
    case "percent":
      applyPercent();
      break;
    case "digit":
      inputDigit(value);
      break;
    case "decimal":
      inputDecimal();
      break;
    case "operator":
      setOperator(value);
      break;
    case "equals":
      compute();
      break;
  }
}

keysEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  handleAction(btn.dataset.action, btn.dataset.value);
});

document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") {
    e.preventDefault();
    inputDigit(e.key);
    return;
  }

  const keyMap = {
    "+": () => setOperator("+"),
    "-": () => setOperator("-"),
    "*": () => setOperator("*"),
    "/": () => setOperator("/"),
    Enter: () => compute(),
    "=": () => compute(),
    Escape: () => clearAll(),
    Backspace: () => {
      if (currentValue.length <= 1 || (currentValue.length === 2 && currentValue.startsWith("-"))) {
        currentValue = "0";
      } else {
        currentValue = currentValue.slice(0, -1);
      }
      updateDisplay();
    },
    ",": () => inputDecimal(),
    ".": () => inputDecimal(),
  };

  if (keyMap[e.key]) {
    e.preventDefault();
    keyMap[e.key]();
  }
});

updateDisplay();
