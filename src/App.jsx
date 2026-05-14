import { Routes, Route, Link, useLocation } from 'react-router-dom'
import CoverVersions from './pages/CoverVersions'
import GenreGenerator from './pages/GenreGenerator'

const TOOLS = [
  {
    path: "/cover-versions",
    name: "Cover Versions",
    desc: "Create alternate visual worlds for your favourite albums",
    status: "live",
    icon: "🎨",
  },
  {
    path: "/genre-generator",
    name: "Genre Roulette",
    desc: "Spin three reels across 6,000+ genres — 249 billion possible mashups",
    status: "live",
    icon: "🎰",
  },
];

function Nav() {
  const loc = useLocation();
  const isHome = loc.pathname === "/" || loc.pathname === "";

  if (isHome) return null;

  return (
    <div style={{
      background: "#1A1A2E",
      padding: "8px 24px",
      display: "flex",
      alignItems: "center",
      gap: 16,
      borderBottom: "1px solid rgba(196,163,90,0.3)",
    }}>
      <Link to="/" style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 12,
        letterSpacing: "2px",
        textTransform: "uppercase",
        color: "#C4A35A",
        textDecoration: "none",
      }}>
        ← Chai Tests
      </Link>
    </div>
  );
}

function Home() {
  return (
    <div style={{
      minHeight: "100vh",
      background: "#FAF6F0",
      fontFamily: "'Libre Baskerville', Georgia, serif",
    }}>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, #1A1A2E 0%, #16213E 50%, #0F3460 100%)",
        padding: "80px 24px 60px",
        textAlign: "center",
        borderBottom: "3px solid #C4A35A",
      }}>
        <div style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 11,
          letterSpacing: "4px",
          textTransform: "uppercase",
          color: "#C4A35A",
          marginBottom: 16,
        }}>
          Chai Publications
        </div>
        <h1 style={{
          fontSize: 42,
          fontWeight: 700,
          color: "#FAF6F0",
          margin: "0 0 12px",
          lineHeight: 1.2,
        }}>
          Chai Tests
        </h1>
        <p style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 16,
          color: "#A0A0B8",
          fontStyle: "italic",
          maxWidth: 500,
          margin: "0 auto",
          lineHeight: 1.6,
        }}>
          Experimental tools in development — AI meets art, music, and creative mischief
        </p>
      </div>

      {/* Tool Cards */}
      <div style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "40px 16px 80px",
      }}>
        <div style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 12,
          letterSpacing: "2px",
          textTransform: "uppercase",
          color: "#999",
          marginBottom: 20,
        }}>
          Tools
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {TOOLS.map(tool => (
            <Link
              key={tool.path}
              to={tool.path}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "24px 28px",
                background: tool.status === "live" ? "#FFFDF8" : "#F5F3EE",
                border: tool.status === "live" ? "2px solid #C4A35A" : "1.5px solid #D4C5A9",
                borderRadius: 10,
                textDecoration: "none",
                color: "#1A1A2E",
                transition: "all 0.2s ease",
                opacity: tool.status === "live" ? 1 : 0.6,
                pointerEvents: tool.status === "live" ? "auto" : "none",
              }}
            >
              <div style={{ fontSize: 32 }}>{tool.icon}</div>
              <div>
                <div style={{
                  fontFamily: "'Libre Baskerville', serif",
                  fontSize: 20,
                  fontWeight: 700,
                  marginBottom: 4,
                }}>
                  {tool.name}
                </div>
                <div style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 14,
                  color: "#777",
                  fontStyle: tool.status === "coming" ? "italic" : "normal",
                }}>
                  {tool.desc}
                </div>
              </div>
              {tool.status === "live" && (
                <div style={{
                  marginLeft: "auto",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 11,
                  fontWeight: 600,
                  background: "#2D5A27",
                  color: "#FFF",
                  padding: "4px 10px",
                  borderRadius: 10,
                  letterSpacing: "0.5px",
                }}>
                  LIVE
                </div>
              )}
              {tool.status === "coming" && (
                <div style={{
                  marginLeft: "auto",
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 11,
                  fontWeight: 600,
                  background: "#D4C5A9",
                  color: "#666",
                  padding: "4px 10px",
                  borderRadius: 10,
                  letterSpacing: "0.5px",
                }}>
                  SOON
                </div>
              )}
            </Link>
          ))}
        </div>

        <div style={{
          marginTop: 48,
          padding: "20px 24px",
          background: "rgba(196,163,90,0.08)",
          borderRadius: 8,
          border: "1px solid rgba(196,163,90,0.15)",
        }}>
          <div style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            color: "#777",
            lineHeight: 1.7,
          }}>
            This site hosts experiments and prototypes from{" "}
            <strong style={{ color: "#1A1A2E" }}>Chai Publications</strong>.
            Everything here is a work in progress. If something catches fire,
            that's a feature.
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cover-versions" element={<CoverVersions />} />
        <Route path="/genre-generator" element={<GenreGenerator />} />
      </Routes>
    </>
  );
}
