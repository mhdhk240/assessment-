import { ImageResponse } from "next/og";

export const alt = "Personal Assessment — Discover what actually energizes you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #FAF9FB 0%, #EFF3F7 60%, #E6EEF5 100%)",
          fontFamily: "sans-serif",
          padding: "60px",
          position: "relative",
        }}
      >
        {/* Top pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            background: "#FFFFFF",
            border: "1px solid #C3C7CD",
            borderRadius: "9999px",
            padding: "10px 26px",
            fontSize: "20px",
            fontWeight: 600,
            color: "#1A1C1D",
            marginBottom: "38px",
          }}
        >
          Personal Assessment
        </div>

        {/* Compass / Star Logo Emblem */}
        <div
          style={{
            width: "84px",
            height: "84px",
            borderRadius: "9999px",
            background: "#05243B",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "32px",
          }}
        >
          <svg
            width="42"
            height="42"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          >
            <polygon points="12 3 14.5 9.5 21 12 14.5 14.5 12 21 9.5 14.5 3 12 9.5 9.5 12 3" />
          </svg>
        </div>

        {/* Headline */}
        <div
          style={{
            fontSize: "52px",
            fontWeight: 700,
            color: "#1A1C1D",
            textAlign: "center",
            lineHeight: 1.2,
            maxWidth: "900px",
            letterSpacing: "-0.02em",
          }}
        >
          Discover what actually energizes you—and where it can take you.
        </div>
      </div>
    ),
    { ...size }
  );
}
