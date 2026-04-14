const passwordInput = document.getElementById("password");
const generateButton = document.getElementById("generatePassword");
const lengthSlider = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");
const uppercaseCheckbox = document.getElementById("uppercase");
const lowercaseCheckbox = document.getElementById("lowercase");
const numbersCheckbox = document.getElementById("numbers");
const symbolsCheckbox = document.getElementById("symbols");
const toggleVisibilityButton = document.getElementById("toggleVisibility");
const copyButton = document.getElementById("copyPassword");
const copyMessage = document.getElementById("copyMessage");
const strengthText = document.getElementById("strengthText");
const strengthBar = document.getElementById("strengthBar");
const crackTime = document.getElementById("crackTime");

const SYMBOLS = "!@#$%^&*";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const GUESSES_PER_SECOND = 1e9;

lengthSlider.addEventListener("input", () => {
  lengthValue.textContent = lengthSlider.value;
  updateAnalysis(passwordInput.value);
});

generateButton.addEventListener("click", () => {
  const password = generatePassword();

  if (!password) {
    passwordInput.value = "";
    copyMessage.textContent = "Select at least one character option.";
    updateAnalysis("");
    return;
  }

  passwordInput.value = password;
  copyMessage.textContent = "";
  updateAnalysis(password);
});

toggleVisibilityButton.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  toggleVisibilityButton.textContent = isHidden ? "🙈" : "👁";
  toggleVisibilityButton.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

copyButton.addEventListener("click", async () => {
  if (!passwordInput.value) {
    copyMessage.textContent = "Generate a password first.";
    return;
  }

  try {
    await navigator.clipboard.writeText(passwordInput.value);
    copyMessage.textContent = "Copied!";
  } catch {
    passwordInput.select();
    document.execCommand("copy");
    copyMessage.textContent = "Copied!";
  }
});

[uppercaseCheckbox, lowercaseCheckbox, numbersCheckbox, symbolsCheckbox].forEach((checkbox) => {
  checkbox.addEventListener("change", () => updateAnalysis(passwordInput.value));
});

function generatePassword() {
  let pool = "";

  if (uppercaseCheckbox.checked) pool += UPPERCASE;
  if (lowercaseCheckbox.checked) pool += LOWERCASE;
  if (numbersCheckbox.checked) pool += NUMBERS;
  if (symbolsCheckbox.checked) pool += SYMBOLS;

  const targetLength = Number(lengthSlider.value);
  if (!pool.length) return "";

  let result = "";
  for (let i = 0; i < targetLength; i += 1) {
    const randomIndex = Math.floor(Math.random() * pool.length);
    result += pool[randomIndex];
  }

  return result;
}

function scorePassword(password) {
  if (!password) {
    return 0;
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[!@#$%^&*]/.test(password)) score += 1;

  return score;
}

function getStrengthLabel(score) {
  if (score <= 2) {
    return { label: "Weak", className: "weak", width: "33%" };
  }
  if (score <= 4) {
    return { label: "Medium", className: "medium", width: "67%" };
  }
  return { label: "Strong", className: "strong", width: "100%" };
}

function getCharsetSize(password) {
  let size = 0;
  if (/[A-Z]/.test(password)) size += UPPERCASE.length;
  if (/[a-z]/.test(password)) size += LOWERCASE.length;
  if (/\d/.test(password)) size += NUMBERS.length;
  if (/[!@#$%^&*]/.test(password)) size += SYMBOLS.length;
  return size;
}

function estimateCrackTime(password) {
  if (!password) return "Instantly";

  const charsetSize = getCharsetSize(password);
  if (!charsetSize) return "Instantly";

  const combinations = charsetSize ** password.length;
  const seconds = combinations / GUESSES_PER_SECOND;

  if (seconds < 1) return "Instantly";
  if (seconds < 60) return "Seconds";
  if (seconds < 3600) return "Minutes";
  if (seconds < 86400) return "Hours";
  if (seconds < 31557600) return "Days";
  if (seconds < 31557600 * 100) return "Years";
  return "Centuries";
}

function updateAnalysis(password) {
  const score = scorePassword(password);
  const strength = getStrengthLabel(score);

  strengthText.textContent = strength.label;
  strengthText.className = `strength-text ${strength.className}`;

  strengthBar.className = `strength-bar ${strength.className}`;
  strengthBar.style.width = strength.width;

  crackTime.textContent = estimateCrackTime(password);
}

(function init() {
  const starterPassword = generatePassword();
  passwordInput.value = starterPassword;
  updateAnalysis(starterPassword);
})();
