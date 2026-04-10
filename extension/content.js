(() => {
  let enabled = false;
  let tooltip = null;

  // Listen for toggle from popup
  chrome.runtime.onMessage.addListener((request) => {
    if (request.action === "toggle") {
      enabled = request.enabled;
      if (!enabled) {
        removeTooltip();
      }
    }
    if (request.action === "getState") {
      // no-op, popup reads from storage
    }
  });

  // Load saved state
  chrome.storage.local.get("enabled", (data) => {
    enabled = data.enabled ?? false;
  });

  // Listen for storage changes (when popup toggles)
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.enabled) {
      enabled = changes.enabled.newValue;
      if (!enabled) removeTooltip();
    }
  });

  // Click handler on the document
  document.addEventListener("click", (e) => {
    if (!enabled) return;

    // If clicking inside tooltip, ignore
    if (tooltip && tooltip.contains(e.target)) return;

    // If clicking on a link, let the browser handle it normally
    if (e.target.closest("a[href]")) return;

    // If a tooltip is visible, just close it without triggering a new translation
    if (tooltip) {
      removeTooltip();
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    const word = getWordAtPoint(e);
    if (!word) return;

    const sentence = getSentenceAroundNode(e.target, word);
    if (!sentence) return;

    e.preventDefault();
    e.stopPropagation();

    showTooltip(e.clientX, e.clientY, word, sentence);
  }, true);

  function getWordAtPoint(event) {
    // Use caretPositionFromPoint or caretRangeFromPoint depending on browser
    let range;
    if (document.caretRangeFromPoint) {
      range = document.caretRangeFromPoint(event.clientX, event.clientY);
    } else if (document.caretPositionFromPoint) {
      const pos = document.caretPositionFromPoint(event.clientX, event.clientY);
      if (!pos || !pos.offsetNode) return null;
      range = document.createRange();
      range.setStart(pos.offsetNode, pos.offset);
      range.setEnd(pos.offsetNode, pos.offset);
    }

    if (!range || !range.startContainer || range.startContainer.nodeType !== Node.TEXT_NODE) {
      return null;
    }

    const textNode = range.startContainer;
    const offset = range.startOffset;
    const text = textNode.textContent;

    // Find word boundaries
    let start = offset;
    let end = offset;

    const isWordChar = (ch) => /[\p{L}\p{M}'-]/u.test(ch);

    while (start > 0 && isWordChar(text[start - 1])) start--;
    while (end < text.length && isWordChar(text[end])) end++;

    const word = text.substring(start, end).trim();
    return word.length > 0 ? word : null;
  }

  function getSentenceAroundNode(element, word) {
    // Walk up to find a block-level container
    const block = findBlockParent(element);
    if (!block) return word;

    const fullText = block.textContent || "";
    if (!fullText.includes(word)) return fullText.substring(0, 200);

    // Find the sentence containing the word
    // Split on sentence-ending punctuation
    const sentences = fullText.split(/(?<=[.!?;¿¡…])\s+/);
    for (const s of sentences) {
      if (s.includes(word)) {
        return s.trim().substring(0, 500);
      }
    }

    return fullText.substring(0, 300);
  }

  function findBlockParent(el) {
    const blockTags = new Set([
      "P", "DIV", "LI", "TD", "TH", "BLOCKQUOTE", "H1", "H2", "H3",
      "H4", "H5", "H6", "ARTICLE", "SECTION", "FIGCAPTION", "DD", "DT",
    ]);
    let node = el;
    while (node && node !== document.body) {
      if (blockTags.has(node.tagName)) return node;
      node = node.parentElement;
    }
    return el.parentElement || el;
  }

  function showTooltip(x, y, word, sentence) {
    tooltip = document.createElement("div");
    tooltip.className = "wt-tooltip";
    tooltip.innerHTML = `
      <div class="wt-tooltip-word">${escapeHtml(word)}</div>
      <div class="wt-tooltip-loading">Translating…</div>
    `;
    document.body.appendChild(tooltip);
    positionTooltip(tooltip, x, y);

    // Request translation
    chrome.runtime.sendMessage(
      { action: "translate", word, sentence },
      (response) => {
        if (!tooltip) return;

        if (chrome.runtime.lastError || !response || response.error) {
          const errorMsg = response?.error || chrome.runtime.lastError?.message || "Unknown error";
          tooltip.innerHTML = `
            <div class="wt-tooltip-word">${escapeHtml(word)}</div>
            <div class="wt-tooltip-error">${escapeHtml(errorMsg)}</div>
          `;
          return;
        }

        tooltip.innerHTML = `
          <div class="wt-tooltip-word">${escapeHtml(word)}</div>
          <div class="wt-tooltip-translation">${escapeHtml(response.translation)}</div>
          ${response.partOfSpeech ? `<div class="wt-tooltip-pos">${escapeHtml(response.partOfSpeech)}</div>` : ""}
          ${response.infinitiveForm ? `<div class="wt-tooltip-infinitive">${escapeHtml(response.infinitiveForm)}</div>` : ""}
          ${response.sentenceTranslation ? `<div class="wt-tooltip-sentence">${escapeHtml(response.sentenceTranslation)}</div>` : ""}
        `;
        positionTooltip(tooltip, x, y);
      }
    );
  }

  function positionTooltip(el, x, y) {
    const margin = 10;
    // Position initially to measure
    el.style.left = "0px";
    el.style.top = "0px";

    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = x + window.scrollX;
    let top = y + window.scrollY - rect.height - margin;

    // If tooltip goes above viewport, place below
    if (top - window.scrollY < 0) {
      top = y + window.scrollY + margin;
    }

    // If tooltip goes off right edge
    if (left + rect.width > vw + window.scrollX) {
      left = vw + window.scrollX - rect.width - margin;
    }

    // If tooltip goes off left edge
    if (left < window.scrollX + margin) {
      left = window.scrollX + margin;
    }

    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  function removeTooltip() {
    if (tooltip) {
      tooltip.remove();
      tooltip = null;
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // Close tooltip on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") removeTooltip();
  });
})();
