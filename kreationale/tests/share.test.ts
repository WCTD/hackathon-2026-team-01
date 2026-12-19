import { describe, expect, it } from "vitest";

import { shareMessage } from "../src/playground/share";

const URL_ = "https://yellow-water-02ee2300f.4.azurestaticapps.net/playground/";

describe("share bar", () => {
  it("links to Google Classroom and WhatsApp with the playground URL", () => {
    const share = shareMessage("Solving equations", URL_);
    const classroom = new URL(share.targets.find((t) => t.id === "classroom")!.href);
    expect(classroom.origin + classroom.pathname).toBe("https://classroom.google.com/share");
    expect(classroom.searchParams.get("url")).toBe(URL_);
    const whatsapp = new URL(share.targets.find((t) => t.id === "whatsapp")!.href);
    expect(whatsapp.origin).toBe("https://wa.me");
    expect(whatsapp.searchParams.get("text")).toContain(URL_);
    expect(share.text).toContain("Solving equations");
  });

  it("never carries a number, so no question or answer can leak through a share", () => {
    const share = shareMessage("Times tables 7 x 8 = 56", URL_);
    expect(share.text).not.toMatch(/[0-9]/);
    expect(share.title).not.toMatch(/[0-9]/);
  });

  it("drops numbers from a lesson title without leaving a dangling word", () => {
    expect(shareMessage("Counting to 120", URL_).text).toContain("a Counting question");
    expect(shareMessage("Adding within 20", URL_).text).toContain("an Adding question");
  });
});
