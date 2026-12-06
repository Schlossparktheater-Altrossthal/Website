// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

import { SyncClient } from "../sync-client";

function flushedEvent(origin: string) {
  return new MessageEvent("message", { data: { type: "offline-events:flushed" }, origin });
}

describe("SyncClient background sync bridge (window fallback)", () => {
  it("ignores messages from foreign origins", async () => {
    // shortcut: no IndexedDB in jsdom, so every pull attempt ends in this warning
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    new SyncClient();
    window.dispatchEvent(flushedEvent("https://evil.example"));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("reacts to messages from its own origin", async () => {
    // shortcut: no IndexedDB in jsdom, so every pull attempt ends in this warning
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    new SyncClient();
    window.dispatchEvent(flushedEvent(window.location.origin));
    await vi.waitFor(() => expect(warn).toHaveBeenCalled());
    warn.mockRestore();
  });
});
