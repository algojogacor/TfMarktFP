import { describe, expect, it, vi } from "vitest";
import {
  escapeTelegramHtml,
  formatTelegramMessage,
  sendTelegramAnnouncement,
} from "./telegram";

describe("stateless Telegram Bot notifier", () => {
  it("escapes HTML special characters cleanly in Telegram captions", () => {
    expect(escapeTelegramHtml("Tim <A> & Tim >B")).toBe(
      "Tim &lt;A&gt; &amp; Tim &gt;B"
    );
    const msg = formatTelegramMessage({
      category: "TRANSFER PLAYER",
      title: "HERE WE GO <LEOZEO>",
      description: "Deal resmi & sah",
      linkUrl: "https://tfp.my.id/media/test",
    });
    expect(msg).toContain("HERE WE GO &lt;LEOZEO&gt;");
    expect(msg).toContain("#transfermarktflashpeak");
  });

  it("skips gracefully when env credentials are not configured", async () => {
    const result = await sendTelegramAnnouncement(
      {
        category: "BERITA",
        title: "Test",
        description: "Desc",
        linkUrl: "https://tfp.my.id/media/test",
      },
      { botToken: "", chatId: "" }
    );
    expect(result).toEqual({ sent: false, reason: "not_configured" });
  });

  it("uses sendPhoto when public photoUrl is present and sendMessage otherwise", async () => {
    const mockFetch = vi.fn(async () => new Response("{}", { status: 200 }));

    const photoRes = await sendTelegramAnnouncement(
      {
        category: "TRANSFER PLAYER",
        title: "Transfer Resmi",
        description: "Detail",
        linkUrl: "https://tfp.my.id/media/x",
        photoUrl: "https://res.cloudinary.com/demo/image/upload/v1/card.png",
      },
      {
        botToken: "123:abc",
        chatId: "-1001234",
        fetchImpl: mockFetch as unknown as typeof fetch,
      }
    );
    expect(photoRes).toEqual({ sent: true, method: "sendPhoto" });
    expect(mockFetch).toHaveBeenCalledWith(
      "https://api.telegram.org/bot123:abc/sendPhoto",
      expect.objectContaining({ method: "POST" })
    );

    const msgRes = await sendTelegramAnnouncement(
      {
        category: "BERITA",
        title: "Pengumuman",
        description: "Detail",
        linkUrl: "https://tfp.my.id/media/y",
      },
      {
        botToken: "123:abc",
        chatId: "-1001234",
        fetchImpl: mockFetch as unknown as typeof fetch,
      }
    );
    expect(msgRes).toEqual({ sent: true, method: "sendMessage" });
  });
});
