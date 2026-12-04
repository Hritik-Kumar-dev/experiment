const resultDisplay = document.querySelector("#result");
const historyDisplay = document.querySelector("#history");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let previousValue = null;
let operator = null;
let waitingForOperand = false;
let lastOperand = null;
let lastOperator = null;
let errorState = false;

const symbols = {
  "+": "+",
  "−": "-",
  "×": "*",
  "÷": "/",
};

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  if (Object.is(value, -0)) value = 0;

  const rounded = Number.parseFloat(value.toPrecision(12));
  if (Math.abs(rounded) >= 1e12 || (rounded !== 0 && Math.abs(rounded) < 1e-9)) {
    return rounded.toExponential(6).replace(/\.?0+e/, "e");
  }

  return String(rounded);
}

function updateDisplay() {
  resultDisplay.textContent = currentInput;
  resultDisplay.classList.toggle("error", errorState);

  if (operator && previousValue !== null) {
    historyDisplay.textContent = `${formatNumber(previousValue)} ${operator}`;
  } else if (lastOperator && lastOperand !== null) {
    historyDisplay.textContent = `${formatNumber(lastOperand)} ${lastOperator} =`;
  } else {
    historyDisplay.textContent = "";
  }

  document.querySelectorAll(".key-operator").forEach((button) => {
    const isSelected = operator === button.dataset.value && waitingForOperand;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

function clearCalculator() {
  currentInput = "0";
  previousValue = null;
  operator = null;
  waitingForOperand = false;
  lastOperand = null;
  lastOperator = null;
  errorState = false;
}

function showError(message) {
  currentInput = message;
  previousValue = null;
  operator = null;
  waitingForOperand = false;
  lastOperand = null;
  lastOperator = null;
  errorState = true;
}

function inputDigit(digit) {
  if (errorState) clearCalculator();

  if (waitingForOperand) {
    currentInput = digit;
    waitingForOperand = false;
  } else if (currentInput === "0") {
    currentInput = digit;
  } else if (currentInput === "-0") {
    currentInput = `-${digit}`;
  } else if (currentInput.replace(/[-.]/g, "").length < 12) {
    currentInput += digit;
  }
}

function inputDecimal() {
  if (errorState) clearCalculator();

  if (waitingForOperand) {
    currentInput = "0.";
    waitingForOperand = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }
}

function calculate(left, right, selectedOperator) {
  switch (symbols[selectedOperator]) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return right === 0 ? NaN : left / right;
    default: return right;
  }
}

function chooseOperator(nextOperator) {
  if (errorState) return;

  const inputValue = Number.parseFloat(currentInput);
  if (operator && waitingForOperand) {
    operator = nextOperator;
    return;
  }

  if (operator !== null && previousValue !== null) {
    const result = calculate(previousValue, inputValue, operator);
    if (!Number.isFinite(result)) {
      showError("Cannot divide by 0");
      return;
    }
    currentInput = formatNumber(result);
    previousValue = result;
  } else {
    previousValue = inputValue;
  }

  operator = nextOperator;
  waitingForOperand = true;
  lastOperator = null;
  lastOperand = null;
}

function equals() {
  if (errorState) return;

  if (operator === null) {
    if (lastOperator === null || lastOperand === null) return;
    const result = calculate(Number.parseFloat(currentInput), lastOperand, lastOperator);
    if (!Number.isFinite(result)) {
      showError("Cannot divide by 0");
      return;
    }
    currentInput = formatNumber(result);
    return;
  }

  if (previousValue === null) return;

  const right = Number.parseFloat(currentInput);
  const result = calculate(previousValue, right, operator);
  if (!Number.isFinite(result)) {
    showError("Cannot divide by 0");
    return;
  }

  lastOperand = right;
  lastOperator = operator;
  currentInput = formatNumber(result);
  previousValue = null;
  operator = null;
  waitingForOperand = false;
}

function toggleSign() {
  if (errorState) return;
  if (currentInput !== "0") {
    currentInput = currentInput.startsWith("-")
      ? currentInput.slice(1)
      : `-${currentInput}`;
  }
}

function percent() {
  if (errorState) return;
  const value = Number.parseFloat(currentInput);
  currentInput = formatNumber(value / 100);
}

function handleAction(button) {
  const { action, value } = button.dataset;

  switch (action) {
    case "digit": inputDigit(value); break;
    case "decimal": inputDecimal(); break;
    case "operator": chooseOperator(value); break;
    case "equals": equals(); break;
    case "clear": clearCalculator(); break;
    case "sign": toggleSign(); break;
    case "percent": percent(); break;
  }

  updateDisplay();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) handleAction(button);
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const key = event.key;
  let button = null;

  if (/^[0-9]$/.test(key)) {
    button = document.querySelector(`[data-action="digit"][data-value="${key}"]`);
  } else if (key === "." || key === ",") {
    button = document.querySelector('[data-action="decimal"]');
  } else if (["+", "-", "*", "/"].includes(key)) {
    const operatorSymbol = { "+": "+", "-": "−", "*": "×", "/": "÷" }[key];
    button = document.querySelector(`[data-action="operator"][data-value="${operatorSymbol}"]`);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    button = document.querySelector('[data-action="equals"]');
  } else if (key === "Escape" || key === "Delete" || key.toLowerCase() === "c") {
    button = document.querySelector('[data-action="clear"]');
  } else if (key === "%") {
    button = document.querySelector('[data-action="percent"]');
  } else if (key === "Backspace") {
    event.preventDefault();
    if (errorState) {
      clearCalculator();
    } else if (!waitingForOperand) {
      currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
      if (currentInput === "-") currentInput = "0";
    }
    updateDisplay();
    return;
  }

  if (button) {
    event.preventDefault();
    button.classList.add("pressed");
    window.setTimeout(() => button.classList.remove("pressed"), 110);
    handleAction(button);
  }
});

updateDisplay();
