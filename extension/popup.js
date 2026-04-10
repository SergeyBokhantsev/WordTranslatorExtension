const enabledCheckbox = document.getElementById("enabled");
const apiKeyInput = document.getElementById("apiKey");
const targetLanguageSelect = document.getElementById("targetLanguage");
const saveButton = document.getElementById("save");
const statusDiv = document.getElementById("status");

// Load saved settings
chrome.storage.local.get(["enabled", "apiKey", "targetLanguage"], (data) => {
  enabledCheckbox.checked = data.enabled ?? false;
  apiKeyInput.value = data.apiKey || "";
  targetLanguageSelect.value = data.targetLanguage || "Russian";
});

// Toggle enabled state immediately
enabledCheckbox.addEventListener("change", () => {
  chrome.storage.local.set({ enabled: enabledCheckbox.checked });
});

// Save all settings
saveButton.addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();
  const targetLanguage = targetLanguageSelect.value;

  chrome.storage.local.set({ apiKey, targetLanguage }, () => {
    statusDiv.textContent = "Settings saved!";
    statusDiv.className = "status saved";
    setTimeout(() => {
      statusDiv.textContent = "";
      statusDiv.className = "status";
    }, 2000);
  });
});
