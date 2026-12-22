import { describe, expect, it } from "vitest";
import { parseVideoUrl, toVideoEmbed } from "./video";

describe("toVideoEmbed", () => {
  it("embeds a YouTube video through the privacy-enhanced domain", () => {
    expect(toVideoEmbed("youtube", "dQw4w9WgXcQ")).toEqual({
      provider: "youtube",
      id: "dQw4w9WgXcQ",
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
      watchUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    });
  });

  it("embeds a Vimeo video with tracking turned off and no automatic thumbnail", () => {
    expect(toVideoEmbed("Vimeo", "76979871")).toEqual({
      provider: "vimeo",
      id: "76979871",
      embedUrl: "https://player.vimeo.com/video/76979871?autoplay=1&dnt=1",
      watchUrl: "https://vimeo.com/76979871",
      thumbnailUrl: null,
    });
  });

  it("refuses ids that could change the embed URL", () => {
    for (const id of ["dQw4w9WgXc", "dQw4w9WgXcQ?x=1", "../../evil", "dQw4w9WgXcQ&autoplay=0", ""]) {
      expect(toVideoEmbed("youtube", id)).toBeNull();
    }
    expect(toVideoEmbed("vimeo", "12ab")).toBeNull();
  });

  it("refuses unknown or missing providers", () => {
    expect(toVideoEmbed("dailymotion", "x7tgad0")).toBeNull();
    expect(toVideoEmbed(null, "dQw4w9WgXcQ")).toBeNull();
    expect(toVideoEmbed("youtube", null)).toBeNull();
  });
});

describe("parseVideoUrl", () => {
  it("recognises the usual YouTube link shapes", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com/watch?v=dQw4w9WgXcQ&t=42s",
      "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://youtu.be/dQw4w9WgXcQ?si=abc",
      "https://www.youtube.com/shorts/dQw4w9WgXcQ",
      "https://www.youtube.com/embed/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ]) {
      expect(parseVideoUrl(url), url).toEqual({ provider: "youtube", id: "dQw4w9WgXcQ" });
    }
  });

  it("recognises Vimeo links", () => {
    expect(parseVideoUrl("https://vimeo.com/76979871")).toEqual({ provider: "vimeo", id: "76979871" });
    expect(parseVideoUrl("https://player.vimeo.com/video/76979871")).toEqual({ provider: "vimeo", id: "76979871" });
  });

  it("ignores other sites, look-alike hosts and malformed links", () => {
    for (const url of [
      "https://example.com/watch?v=dQw4w9WgXcQ",
      "https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ",
      "http://www.youtube.com/watch?v=dQw4w9WgXcQ",
      "https://www.youtube.com/watch?v=short",
      "https://vimeo.com/channels/staffpicks",
      "javascript:alert(1)",
      "not a url",
    ]) {
      expect(parseVideoUrl(url), url).toBeNull();
    }
  });
});
