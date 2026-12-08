import { ImageResponse } from "next/og";
import { profile } from "@/content/site";

export const dynamic = "force-static";
export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f1f1ec",
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(21,22,26,0.12) 1.5px, transparent 0)",
          backgroundSize: "28px 28px",
          color: "#15161a",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 700 }}>
          shibil
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#2242e3" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 0.9 }}>{profile.name}</div>
          <div style={{ display: "flex", marginTop: 34, fontSize: 40, color: "#45474e" }}>
            Full-stack engineer building
            <span style={{ background: "#d6f25a", color: "#15161a", padding: "0 12px", marginLeft: 12 }}>AI systems</span>
          </div>
        </div>
        <div style={{ display: "flex", gap: 28, fontSize: 26, color: "#2242e3" }}>
          <span>React</span>
          <span>Next.js</span>
          <span>Node.js</span>
          <span>RAG + agents</span>
          <span>AWS</span>
        </div>
      </div>
    ),
    size,
  );
}
