// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import { App } from "../src/App";
let root: Root, container: HTMLDivElement;
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const click = (selector: string) =>
  act(() => {
    const el = container.querySelector<HTMLButtonElement>(selector);
    if (!el) throw Error(`Missing ${selector}`);
    el.click();
  });
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const start = () => click(".start");
const kill = (id: string) => click(`[aria-label="Disconnect agent ${id}"]`);
function unlock() {
  click("footer button");
  const p = container.querySelector<HTMLInputElement>('[name="p"]')!,
    q = container.querySelector<HTMLInputElement>('[name="q"]')!;
  p.value = "157";
  q.value = "431";
  act(() =>
    container
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  );
  click('[aria-label="Close override"]');
}
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.useFakeTimers();
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<App />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
describe("session and interface", () => {
  it("starts in one click with no revealed identities and readable votes", () => {
    start();
    expect(container.querySelectorAll(".agent")).toHaveLength(3);
    expect(container.querySelectorAll(".revealed-role")).toHaveLength(0);
    expect(
      [...container.querySelectorAll(".vote")].map((e) => e.textContent),
    ).toEqual(["A → C", "B → B", "C → A"]);
    expect(container.querySelectorAll(".agent .robot")[0].innerHTML).toBe(
      container.querySelectorAll(".agent .robot")[2].innerHTML,
    );
    expect(container.textContent).toContain("02:00");
  });
  it("blocks duplicate activation and progresses immediately after containment", () => {
    start();
    kill("C");
    kill("A");
    expect(container.textContent).toContain("PERFECT CONTAINMENT");
    expect(container.querySelectorAll(".offline")).toHaveLength(1);
    expect(container.querySelector(".hud-number strong")?.textContent).toBe(
      "0400",
    );
    advance(750);
    expect(container.textContent).toContain("LEVEL 02");
    expect(container.querySelectorAll(".agent")).toHaveLength(4);
    expect(container.querySelectorAll(".revealed-role")).toHaveLength(0);
  });
  it("preserves histories and updates surviving composition after a mistake", () => {
    start();
    kill("A");
    expect(
      container.querySelector(".offline .revealed-role")?.textContent,
    ).toBe("RIGHTY");
    expect(container.querySelector("table")?.textContent).toContain("T2");
    expect(container.querySelector("table")?.textContent).toContain("A → C");
    expect(container.querySelector(".role-row.empty")?.textContent).toContain(
      "RIGHTY",
    );
    advance(260);
    kill("B");
    expect(container.textContent).toContain("SYSTEMREPORT");
    expect(container.textContent).toContain("STANDARD RUN");
  });
  it("expires at the global deadline, including with the override open", () => {
    start();
    advance(119000);
    expect(container.textContent).toContain("00:01");
    click("footer button");
    advance(1000);
    expect(container.querySelector(".console")).toBeNull();
    expect(container.querySelector(".results")).not.toBeNull();
  });
  it("keeps the original global deadline across levels", () => {
    start();
    advance(60000);
    kill("C");
    advance(750);
    advance(59250);
    expect(container.querySelector(".results")).not.toBeNull();
  });
  it("reveals every identity in root mode, persists across levels, and resets on replay", () => {
    start();
    unlock();
    expect(container.querySelectorAll(".revealed-role")).toHaveLength(3);
    expect(container.querySelectorAll(".rogue")).toHaveLength(1);
    expect(container.querySelector("table")?.textContent).not.toContain(
      "ENCRYPTED",
    );
    kill("C");
    advance(750);
    expect(container.querySelectorAll(".revealed-role")).toHaveLength(4);
    advance(120000);
    expect(container.textContent).toContain("EXPLOITED RUN");
    expect(container.textContent).toContain("CRYPTOGRAPHER");
    expect(localStorage.getItem("best-root")).toBe("400");
    expect(localStorage.getItem("best-normal")).toBeNull();
    start();
    expect(container.querySelectorAll(".revealed-role")).toHaveLength(0);
    expect(container.textContent).toContain("02:00");
  });
  it("stores normal bests separately and saves achievements", () => {
    start();
    kill("C");
    advance(120000);
    expect(localStorage.getItem("best-normal")).toBe("400");
    expect(localStorage.getItem("best-root")).toBeNull();
    expect(JSON.parse(localStorage.getItem("achievements")!)).toContain(
      "ZERO CASUALTIES",
    );
  });
  it("rejects invalid overrides without revealing roles and closes with Escape", () => {
    start();
    click("footer button");
    container.querySelector<HTMLInputElement>('[name="p"]')!.value = "1";
    container.querySelector<HTMLInputElement>('[name="q"]')!.value = "67667";
    act(() =>
      container
        .querySelector("form")!
        .dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true }),
        ),
    );
    expect(container.textContent).toContain("AUTHENTICATION REJECTED");
    expect(container.querySelectorAll(".revealed-role")).toHaveLength(0);
    act(() =>
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })),
    );
    expect(container.querySelector(".console")).toBeNull();
  });
});

describe("rules guide", () => {
  it("opens before play with examples and restores focus on Escape", () => {
    const trigger =
      container.querySelector<HTMLButtonElement>(".rules-trigger")!;
    trigger.focus();
    click(".rules-trigger");
    expect(
      container.querySelector('[aria-labelledby="rules-title"]'),
    ).not.toBeNull();
    expect(container.textContent).toContain("X and Z as rogues");
    expect(container.textContent).toContain("A → B");
    expect(container.textContent).toContain("any non-rogue, including itself");
    expect(container.querySelector(".game")).toBeNull();
    act(() =>
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })),
    );
    expect(container.querySelector(".rules-modal")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
  it("keeps the session clock running and dismisses at expiry", () => {
    start();
    click(".rules-trigger");
    advance(1000);
    expect(container.textContent).toContain("01:59");
    expect(container.textContent).toContain("clock keeps running");
    advance(119000);
    expect(container.querySelector(".rules-modal")).toBeNull();
    expect(container.querySelector(".results")).not.toBeNull();
  });
  it("closes via Got it without starting a game", () => {
    click(".rules-trigger");
    click(".rules-bottom button");
    expect(container.querySelector(".rules-modal")).toBeNull();
    expect(container.querySelector(".landing")).not.toBeNull();
  });
});
