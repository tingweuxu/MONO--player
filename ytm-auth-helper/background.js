chrome.webRequest.onBeforeSendHeaders.addListener(
  (details) => {
    if (!details.requestHeaders) return;

    const hasCookie = details.requestHeaders.some(
      (h) => h.name.toLowerCase() === "cookie" && h.value.includes("SAPISID")
    );
    const hasAuth = details.requestHeaders.some(
      (h) => h.name.toLowerCase() === "authorization"
    );

    if (hasCookie && hasAuth) {
      const rawHeaders = details.requestHeaders
        .map((h) => `${h.name.toLowerCase()}: ${h.value}`)
        .join("\n");

      chrome.storage.local.set({
        ytm_headers: rawHeaders,
        updated_at: Date.now()
      });
    }
  },
  { urls: ["https://music.youtube.com/youtubei/v1/*"] },
  ["requestHeaders", "extraHeaders"]
);