// Listen for translation requests from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "translate") {
    translateWord(request.word, request.sentence)
      .then(sendResponse)
      .catch((err) => sendResponse({ error: err.message }));
    return true; // keep message channel open for async response
  }
});

async function translateWord(word, sentence) {
  const { apiKey, targetLanguage } = await chrome.storage.local.get([
    "apiKey",
    "targetLanguage",
  ]);

  if (!apiKey) {
    return { error: "API key not set. Click the extension icon to configure." };
  }

  const lang = targetLanguage || "Russian";

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.3,
      max_tokens: 200,
      messages: [
        {
          role: "system",
          content: `You are a concise translator. Translate the given word to ${lang}. Consider the sentence context for accurate translation. Respond in this exact format:
translation: <translated word>
part_of_speech: <noun/verb/adj/adv/etc>
infinitive_form: <base form of the word in source language, if applicable>
sentence: <the full translated sentence to ${lang}>`,
        },
        {
          role: "user",
          content: `Word: "${word}"\nSentence: "${sentence}"`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API error: ${response.status} ${err}`);
  }

  const data = await response.json();
  const text = data.choices[0].message.content.trim();

  // Parse the structured response
  const lines = text.split("\n");
  const result = {};
  for (const line of lines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0) {
      const key = line.substring(0, colonIdx).trim().toLowerCase().replace(/ /g, "_");
      const value = line.substring(colonIdx + 1).trim();
      result[key] = value;
    }
  }

  return {
    word,
    translation: result.translation || text,
    partOfSpeech: result.part_of_speech || "",
    infinitiveForm: result.infinitive_form || "",
    sentenceTranslation: result.sentence || "",
  };
}
