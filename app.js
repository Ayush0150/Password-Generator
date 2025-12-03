// Password Generator - Professional Version
// All character sets encapsulated in the class

class PasswordGenerator {
  // Private static character sets
  static #CHARS = {
    numbers: "0123456789",
    lower: "abcdefghijklmnopqrstuvwxyz",
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    special: "!@#$%^&*()_-+=[]{}|;:',.<>/?`~",
  };

  constructor(type, length) {
    this.type = type;
    this.length = length;
  }

  // Use crypto API for secure randomness (fallback to Math.random)
  #getSecureRandom(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const array = new Uint32Array(1);
      window.crypto.getRandomValues(array);
      return array[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  generate() {
    const { numbers, lower, upper, special } = PasswordGenerator.#CHARS;
    let chars = "";
    let requiredChars = [];

    // Build character set based on type
    if (this.type === "weak") {
      chars = lower + upper;
      requiredChars = [lower, upper];
    } else if (this.type === "strong") {
      chars = lower + upper + numbers;
      requiredChars = [lower, upper, numbers];
    } else if (this.type === "very strong") {
      chars = lower + upper + numbers + special;
      requiredChars = [lower, upper, numbers, special];
    }

    if (!chars) return "";

    // Generate password
    let password = [];

    // Ensure at least one character from each required set
    for (const charSet of requiredChars) {
      const idx = this.#getSecureRandom(charSet.length);
      password.push(charSet[idx]);
    }

    // Fill remaining length with random characters
    for (let i = password.length; i < this.length; i++) {
      const idx = this.#getSecureRandom(chars.length);
      password.push(chars[idx]);
    }

    // Shuffle the password array (Fisher-Yates)
    for (let i = password.length - 1; i > 0; i--) {
      const j = this.#getSecureRandom(i + 1);
      [password[i], password[j]] = [password[j], password[i]];
    }

    return password.join("");
  }
}

// DOM Elements
const passwordOutput = document.getElementById("passwordOutput");
const copyBtn = document.getElementById("copyBtn");
const regenerateBtn = document.getElementById("regenerateBtn");
const copyFeedback = document.getElementById("copyFeedback");
const strengthRadios = document.querySelectorAll('input[name="strength"]');
const lengthValue = document.getElementById("lengthValue");
const decreaseBtn = document.getElementById("decreaseBtn");
const increaseBtn = document.getElementById("increaseBtn");
const presetBtns = document.querySelectorAll(".preset-btn");
const meterFill = document.getElementById("meterFill");
const meterLabel = document.getElementById("meterLabel");
const meterDetail = document.getElementById("meterDetail");
const generateBtn = document.getElementById("generateBtn");

// Password length state
let currentLength = 16;
const MIN_LENGTH = 4;
const MAX_LENGTH = 64;

// Get selected strength
function getSelectedStrength() {
  const selected = document.querySelector('input[name="strength"]:checked');
  return selected ? selected.value : "strong";
}

// Update length display
function updateLengthDisplay() {
  lengthValue.textContent = currentLength;
  updatePresetButtons();
  updateStrengthMeter();
}

// Update preset buttons active state
function updatePresetButtons() {
  presetBtns.forEach((btn) => {
    const presetVal = parseInt(btn.dataset.length);
    btn.classList.toggle("active", presetVal === currentLength);
  });
}

// Decrease length
decreaseBtn.addEventListener("click", () => {
  if (currentLength > MIN_LENGTH) {
    currentLength--;
    updateLengthDisplay();
  }
});

// Increase length
increaseBtn.addEventListener("click", () => {
  if (currentLength < MAX_LENGTH) {
    currentLength++;
    updateLengthDisplay();
  }
});

// Preset buttons
presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentLength = parseInt(btn.dataset.length);
    updateLengthDisplay();
  });
});

// Update strength meter when radio changes
strengthRadios.forEach((radio) => {
  radio.addEventListener("change", updateStrengthMeter);
});

function updateStrengthMeter() {
  const type = getSelectedStrength();

  // Remove all classes
  meterFill.className = "meter-fill";
  meterLabel.className = "meter-label";

  let strengthClass = "";
  let labelText = "";
  let detailText = "";

  if (type === "weak") {
    strengthClass = "weak";
    labelText = "Basic Security";
    detailText = "Uppercase & Lowercase";
  } else if (type === "strong") {
    strengthClass = "strong";
    labelText = "Strong Security";
    detailText = "Letters & Numbers";
  } else if (type === "very strong") {
    strengthClass = "very-strong";
    labelText = "Maximum Security";
    detailText = "Full Character Set";
  }

  meterFill.classList.add(strengthClass);
  meterLabel.classList.add(strengthClass);
  meterLabel.textContent = labelText;
  meterDetail.textContent = `${detailText} (${currentLength} chars)`;
}

// Generate password
function generatePassword() {
  const type = getSelectedStrength();

  if (currentLength < MIN_LENGTH || currentLength > MAX_LENGTH) {
    return;
  }

  const generator = new PasswordGenerator(type, currentLength);
  const password = generator.generate();

  passwordOutput.value = password;
  copyBtn.disabled = false;
  regenerateBtn.disabled = false;

  // Animate the generate button icon
  const btnIcon = generateBtn.querySelector("i");
  btnIcon.style.transform = "rotate(360deg)";
  setTimeout(() => {
    btnIcon.style.transform = "";
  }, 500);
}

generateBtn.addEventListener("click", generatePassword);

// Regenerate button
regenerateBtn.addEventListener("click", generatePassword);

// Copy to clipboard
copyBtn.addEventListener("click", async () => {
  const password = passwordOutput.value;

  if (!password) return;

  try {
    await navigator.clipboard.writeText(password);

    // Show feedback
    copyFeedback.classList.add("show");
    copyBtn.innerHTML =
      '<i class="fas fa-check"></i><span class="btn-tooltip">Copied</span>';

    setTimeout(() => {
      copyFeedback.classList.remove("show");
      copyBtn.innerHTML =
        '<i class="fas fa-copy"></i><span class="btn-tooltip">Copy</span>';
    }, 2000);
  } catch (err) {
    // Fallback for older browsers
    passwordOutput.select();
    document.execCommand("copy");

    copyFeedback.classList.add("show");
    setTimeout(() => copyFeedback.classList.remove("show"), 2000);
  }
});

// Allow Enter key to generate
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    generateBtn.click();
  }
});

// Initialize
updateLengthDisplay();
updateStrengthMeter();
