export interface TelegramAnnouncement {
  readonly category: string;
  readonly title: string;
  readonly description: string;
  readonly linkUrl: string;
  readonly photoUrl?: string | null;
}

export interface TelegramSendResult {
  readonly sent: boolean;
  readonly method?: "sendPhoto" | "sendMessage";
  readonly reason?: string;
}

export function escapeTelegramHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function formatTelegramMessage(input: TelegramAnnouncement): string {
  const cat = escapeTelegramHtml(input.category);
  const title = escapeTelegramHtml(input.title);
  const desc = escapeTelegramHtml(input.description.slice(0, 700));
  const link = escapeTelegramHtml(input.linkUrl);

  return [
    `🚨 <b>[${cat}] ${title}</b>`,
    "",
    desc,
    "",
    `🔗 <a href="${link}">Buka Detail Resmi Transfermarkt Flash Peak</a>`,
    "#transfermarktflashpeak #flashpeak #leozeogaming",
  ].join("\n");
}

export async function sendTelegramAnnouncement(
  input: TelegramAnnouncement,
  options?: {
    readonly botToken?: string;
    readonly chatId?: string;
    readonly fetchImpl?: typeof fetch;
  }
): Promise<TelegramSendResult> {
  const token = (
    options?.botToken ??
    process.env.TELEGRAM_BOT_TOKEN ??
    ""
  ).trim();
  const chatId = (options?.chatId ?? process.env.TELEGRAM_CHAT_ID ?? "").trim();
  if (!token || !chatId) {
    return { sent: false, reason: "not_configured" };
  }

  const fetchFn = options?.fetchImpl ?? fetch;
  const caption = formatTelegramMessage(input);
  const hasPublicPhoto = Boolean(
    input.photoUrl && /^https?:\/\//i.test(input.photoUrl)
  );
  const method = hasPublicPhoto ? "sendPhoto" : "sendMessage";
  const endpoint = `https://api.telegram.org/bot${token}/${method}`;

  const body = hasPublicPhoto
    ? {
        chat_id: chatId,
        photo: input.photoUrl,
        caption,
        parse_mode: "HTML",
      }
    : {
        chat_id: chatId,
        text: caption,
        parse_mode: "HTML",
        disable_web_page_preview: false,
      };

  try {
    const res = await fetchFn(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[TELEGRAM_SEND_ERROR]", res.status, detail.slice(0, 200));
      return { sent: false, method, reason: `http_${res.status}` };
    }
    return { sent: true, method };
  } catch (err) {
    console.error("[TELEGRAM_NETWORK_ERROR]", err);
    return { sent: false, method, reason: "network_error" };
  }
}
