(function () {
  function extractErrorMessage(err) {
    if (!err) return "Noma'lum xato yuz berdi.";
    if (typeof err === "string") return err;
    if (err.message && typeof err.message === "string") return err.message;
    if (err.error) {
      if (typeof err.error === "string") return err.error;
      if (err.error.message && typeof err.error.message === "string") {
        return err.error.message;
      }
    }
    try {
      return JSON.stringify(err);
    } catch (e) {
      return String(err);
    }
  }

  async function callGemini(promptText, apiKey) {
    if (!apiKey) {
      throw new Error("Gemini API kalit kiritilmagan! Sozlamalarda kalitni kiriting.");
    }
    var models = ["gemini-2.5-flash", "gemini-3.8-flash"];
    var lastError = "";

    for (var i = 0; i < models.length; i++) {
      var model = models[i];
      var url =
        "https://generativelanguage.googleapis.com/v1beta/models/" +
        model +
        ":generateContent?key=" +
        encodeURIComponent(apiKey);

      var res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }]
        })
      });

      var data = await res.json().catch(function () {
        return {};
      });

      if (res.ok) {
        var text =
          data &&
          data.candidates &&
          data.candidates[0] &&
          data.candidates[0].content &&
          data.candidates[0].content.parts &&
          data.candidates[0].content.parts[0] &&
          data.candidates[0].content.parts[0].text;

        if (text) return text.trim();
        throw new Error("Gemini bo'sh javob qaytardi.");
      }

      lastError =
        (data && data.error && data.error.message) ||
        "HTTP " + res.status + " xatosi (" + model + ")";
    }

    throw new Error(lastError || "Gemini API bilan bog'lanib bo'lmadi.");
  }

  async function callCloudflare(promptText, accountId, apiToken) {
    if (!accountId || !apiToken) {
      throw new Error(
        "Cloudflare Account ID yoki API Token kiritilmagan! Sozlamalarda to'ldiring."
      );
    }

    var res = await fetch("/api/cloudflare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accountId: accountId,
        apiToken: apiToken,
        cfAccountId: accountId,
        cfApiToken: apiToken,
        account_id: accountId,
        token: apiToken,
        prompt: promptText,
        text: promptText,
        messages: [{ role: "user", content: promptText }]
      })
    });

    var rawText = await res.text();
    var data = {};
    try {
      data = JSON.parse(rawText);
    } catch (e) {
      if (!res.ok) {
        throw new Error("Cloudflare server xatosi (" + res.status + "): " + rawText);
      }
      return rawText.trim();
    }

    if (!res.ok || data.success === false) {
      var errMsg =
        extractErrorMessage(data.error) !== "{}"
          ? extractErrorMessage(data.error)
          : data.errors && data.errors[0] && data.errors[0].message
          ? data.errors[0].message
          : data.message || "Cloudflare API xatosi (" + res.status + ")";
      throw new Error(errMsg);
    }

    var reply =
      data.reply ||
      data.response ||
      data.text ||
      (data.result && (data.result.response || data.result.text)) ||
      (data.choices &&
        data.choices[0] &&
        data.choices[0].message &&
        data.choices[0].message.content);

    if (typeof reply === "string" && reply.trim()) {
      return reply.trim();
    }

    throw new Error("Cloudflare kutilmagan javob qaytardi: " + JSON.stringify(data));
  }

  async function callCohere(promptText, apiKey) {
    if (!apiKey) {
      throw new Error("Cohere API kalit kiritilmagan! Sozlamalarda kalitni kiriting.");
    }

    var res = await fetch("https://api.cohere.com/v2/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: "command-a-03-2025",
        messages: [{ role: "user", content: promptText }]
      })
    });

    var data = await res.json().catch(function () {
      return {};
    });

    if (!res.ok) {
      throw new Error(
        data.message || extractErrorMessage(data.error) || "Cohere API xatosi (" + res.status + ")"
      );
    }

    var text =
      data &&
      data.message &&
      data.message.content &&
      data.message.content[0] &&
      data.message.content[0].text;

    if (text) return text.trim();
    throw new Error("Cohere bo'sh javob qaytardi.");
  }

  async function callOpenRouter(promptText, apiKey) {
    if (!apiKey) {
      throw new Error("OpenRouter API kalit kiritilmagan! Sozlamalarda kalitni kiriting.");
    }

    var models = [
      "meta-llama/llama-3.3-70b-instruct:free",
      "google/gemma-3-27b-it:free",
      "openrouter/free"
    ];
    var lastError = "";

    for (var i = 0; i < models.length; i++) {
      var res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + apiKey
        },
        body: JSON.stringify({
          model: models[i],
          messages: [{ role: "user", content: promptText }]
        })
      });

      var data = await res.json().catch(function () {
        return {};
      });

      if (res.ok) {
        var text =
          data &&
          data.choices &&
          data.choices[0] &&
          data.choices[0].message &&
          data.choices[0].message.content;

        if (text && text.trim()) return text.trim();
        lastError = "OpenRouter bo'sh javob qaytardi (" + models[i] + ")";
        continue;
      }

      lastError =
        (data && data.error && data.error.message) ||
        "OpenRouter API xatosi (" + res.status + ")";
    }

    throw new Error(lastError || "OpenRouter javob qaytarmadi.");
  }

  window.askAI = async function (promptText) {
    var selEl = document.getElementById("activeAiSelect");
    var provider = (selEl && selEl.value) || localStorage.getItem("arab_active_ai") || "cloudflare";

    var cfAccEl = document.getElementById("cfAccountId");
    var cfTokEl = document.getElementById("cfApiToken");
    var gemEl = document.getElementById("geminiKey");
    var cohEl = document.getElementById("cohereKey");
    var orEl = document.getElementById("openrouterKey");

    var cfAccountId = (
      (cfAccEl && cfAccEl.value) ||
      localStorage.getItem("cf_account_id") ||
      localStorage.getItem("arab_cf_account") ||
      ""
    ).trim();
    var cfApiToken = (
      (cfTokEl && cfTokEl.value) ||
      localStorage.getItem("cf_api_token") ||
      localStorage.getItem("arab_cf_token") ||
      ""
    ).trim();
    var geminiKey = ((gemEl && gemEl.value) || localStorage.getItem("arab_key_gemini") || "").trim();
    var cohereKey = ((cohEl && cohEl.value) || localStorage.getItem("arab_key_cohere") || "").trim();
    var openrouterKey = ((orEl && orEl.value) || localStorage.getItem("arab_key_openrouter") || "").trim();

    try {
      if (provider === "cloudflare") {
        return await callCloudflare(promptText, cfAccountId, cfApiToken);
      }
      if (provider === "cohere") {
        return await callCohere(promptText, cohereKey);
      }
      if (provider === "openrouter") {
        return await callOpenRouter(promptText, openrouterKey);
      }
      return await callGemini(promptText, geminiKey);
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  };
})();
