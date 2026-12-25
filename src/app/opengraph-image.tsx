import { ImageResponse } from "next/og";
import { portfolioData } from "@/content/portfolio.data";

export const alt = `${portfolioData.profile.name} — ${portfolioData.profile.role}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const { profile, projects } = portfolioData;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: "#07080b",
          color: "#f4f3ef",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          padding: "56px 64px",
          justifyContent: "space-between",
          alignItems: "center",
          overflow: "hidden",
        }}
      >
        {/* Crisp top architectural champagne hairline */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "58%",
            height: 2,
            backgroundColor: "#d6c7a9",
            display: "flex",
          }}
        />

        {/* Left editorial column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "62%",
            height: "100%",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 16,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#d6c7a9",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 9999,
                  backgroundColor: "#d6c7a9",
                }}
              />
              <span>{profile.role}</span>
            </div>

            <div
              style={{
                fontSize: 64,
                fontWeight: 700,
                letterSpacing: "-0.035em",
                lineHeight: 1.05,
                color: "#f7f5f0",
              }}
            >
              {profile.name}
            </div>

            <div
              style={{
                fontSize: 22,
                lineHeight: 1.48,
                color: "#c5c9d4",
                maxWidth: 640,
              }}
            >
              {profile.headline}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              {projects.map((project) => (
                <div
                  key={project.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 16px",
                    borderRadius: 9999,
                    border: "1px solid rgba(214, 199, 169, 0.28)",
                    backgroundColor: "rgba(20, 23, 32, 0.9)",
                    fontSize: 16,
                    color: "#f0e4cc",
                    fontFamily:
                      "ui-monospace, SFMono-Regular, Menlo, monospace",
                  }}
                >
                  <span>{project.title}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                fontSize: 15,
                color: "#8f96a6",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              }}
            >
              <span>{profile.location}</span>
              <span>/llms.txt</span>
            </div>
          </div>
        </div>

        {/* Right architectural orbital emblem */}
        <div
          style={{
            display: "flex",
            width: 340,
            height: 340,
            position: "relative",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              width: 320,
              height: 320,
              borderRadius: 9999,
              border: "1px solid rgba(214, 199, 169, 0.16)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 248,
              height: 248,
              borderRadius: 9999,
              border: "1.5px solid rgba(214, 199, 169, 0.36)",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 38,
              right: 78,
              width: 14,
              height: 14,
              borderRadius: 9999,
              backgroundColor: "#f0e4cc",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 62,
              left: 42,
              width: 10,
              height: 10,
              borderRadius: 9999,
              backgroundColor: "#98a1b5",
              display: "flex",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 42,
              right: 92,
              width: 8,
              height: 8,
              borderRadius: 9999,
              backgroundColor: "#6d7588",
              display: "flex",
            }}
          />
          <div
            style={{
              width: 84,
              height: 84,
              transform: "rotate(45deg)",
              border: "1.5px solid rgba(214, 199, 169, 0.55)",
              backgroundColor: "rgba(22, 26, 36, 0.94)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                border: "1px solid rgba(240, 228, 204, 0.7)",
                backgroundColor: "#262c3a",
                display: "flex",
              }}
            />
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
