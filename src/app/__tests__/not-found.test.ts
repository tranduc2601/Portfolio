import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NotFound, { metadata } from "@/app/not-found";

describe("NotFound page", () => {
  it("exports concise 404 metadata", () => {
    expect(String(metadata.title)).toContain("404");
    expect(typeof metadata.description).toBe("string");
    expect(String(metadata.description).trim().length).toBeGreaterThan(0);
  });

  it("renders a single <h1> 404 heading and concise obsidian copy", () => {
    const html = renderToStaticMarkup(React.createElement(NotFound));

    const h1Matches = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) ?? [];
    expect(h1Matches).toHaveLength(1);
    expect(h1Matches[0]).toContain("404");

    const paragraphMatches = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)];
    expect(paragraphMatches.length).toBeGreaterThanOrEqual(1);

    const plainText = paragraphMatches
      .map((match) => match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
      .join(" ")
      .trim();

    expect(plainText.length).toBeGreaterThan(15);
    expect(plainText.length).toBeLessThanOrEqual(240);
    expect(plainText).toMatch(/not found|could not|missing|does not exist|orbit/i);
  });

  it("renders accessible links to '/' and '/llms.txt' with focus-visible rings", () => {
    const html = renderToStaticMarkup(React.createElement(NotFound));

    const homeLinkMatch = html.match(/<a\b[^>]*href="\/"[^>]*>[\s\S]*?<\/a>/i);
    const llmsLinkMatch = html.match(
      /<a\b[^>]*href="\/llms\.txt"[^>]*>[\s\S]*?<\/a>/i
    );

    expect(homeLinkMatch).not.toBeNull();
    expect(llmsLinkMatch).not.toBeNull();
    expect(homeLinkMatch?.[0]).toContain("focus-visible:outline");
    expect(llmsLinkMatch?.[0]).toContain("focus-visible:outline");
  });

  it("uses dark obsidian studio palette with zero external assets", () => {
    const html = renderToStaticMarkup(React.createElement(NotFound));

    expect(html).toContain("#07080b");
    expect(html).toContain("#d6c7a9");
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).not.toMatch(/<img\b|<script\b|<iframe\b|<video\b/i);
  });
});
