import { useState, useRef } from "react";

const STYLES = [
  { id: "minimal_geometric", name: "Minimal Geometric", desc: "Clean grids, circles, strong negative space, limited palette", color: "#2B4C7E" },
  { id: "editorial_collage", name: "Editorial Collage", desc: "Layered paper, cutouts, halftone, torn edges, cultural-magazine feel", color: "#C1440E" },
  { id: "cinematic_surrealism", name: "Cinematic Surrealism", desc: "Dreamlike but polished, moody lighting, symbolic objects, film-still atmosphere", color: "#1B1B2F" },
  { id: "vintage_screenprint", name: "Vintage Screenprint", desc: "Distressed ink, limited colours, old poster texture, tactile print feel", color: "#8B4513" },
  { id: "dream_painted", name: "Dream-Painted", desc: "Painterly, expressive, soft atmosphere, emotional colour, brushwork", color: "#6B5B95" },
  { id: "neo_noir", name: "Neo-Noir Photography", desc: "Dramatic shadows, city night, cinematic realism, reflective surfaces", color: "#0D0D0D" },
  { id: "pop_graphic", name: "Pop Graphic", desc: "Bold colours, playful icons, sharp forms, social-media-ready", color: "#FF6B6B" },
  { id: "abstract_texture", name: "Abstract Soundwave", desc: "Rhythm, motion, pattern, texture, non-figurative image language", color: "#3D5A80" },
  { id: "brutalist_swiss", name: "Brutalist / Swiss Grid", desc: "Heavy typography, strict layout, monochrome, hard-edged design", color: "#333333" },
  { id: "retro_futurist", name: "Retro-Futurist Synth", desc: "Chrome, neon, early digital aesthetics, futuristic nostalgia", color: "#E040FB" },
];

const OUTPUT_TYPES = [
  { id: "front_cover", name: "Front Cover", desc: "Strong central image, artist name, album title" },
  { id: "back_cover", name: "Back Cover", desc: "Tracklist, Side A/B layout, label-style details" },
  { id: "front_back", name: "Front + Back Set", desc: "Matching front and back concepts" },
  { id: "wall_art", name: "Wall-Art Print", desc: "Frame-worthy, image-led, minimal text" },
];

const TYPO_OPTIONS = [
  { id: "artist_album", name: "Artist + Album Title Only" },
  { id: "with_tracklist", name: "Include Tracklist" },
  { id: "no_text", name: "No Typography / Image Only" },
];

const MOOD_TAGS = [
  "nocturnal", "romantic", "abrasive", "nostalgic", "cinematic",
  "playful", "melancholic", "euphoric", "dystopian", "pastoral",
  "urban", "psychedelic", "minimalist", "chaotic", "intimate"
];

const MODELS = [
  { id: "openai", name: "OpenAI", desc: "ChatGPT / gpt-image-2 — strongest text rendering and composition", badge: "Recommended" },
  { id: "gemini", name: "Gemini", desc: "Gemini 3.1 Flash — cost-effective, good aesthetics, resolution tiers", badge: null },
];

function buildPrompt({ artist, album, styles, outputType, typography, moods, notes }) {
  const selectedStyles = STYLES.filter(s => styles.includes(s.id));
  const outputDef = OUTPUT_TYPES.find(o => o.id === outputType);
  const typoDef = TYPO_OPTIONS.find(t => t.id === typography);
  const isMultiStyle = selectedStyles.length > 1;

  let prompt = "";

  if (isMultiStyle) {
    prompt += `Create ${selectedStyles.length} original reimagined album cover artworks for the same album, each in a different visual style.\n\n`;
  } else {
    prompt += `Create an original reimagined album cover artwork.\n\n`;
  }

  prompt += `ALBUM: "${album}" by ${artist}\n`;

  if (typography === "with_tracklist") {
    prompt += `\nLook up the full official tracklist for this album and include it on the cover, divided by side (Side A / Side B) where applicable.\n`;
  }

  if (moods.length > 0) prompt += `\nMOOD DIRECTION: ${moods.join(", ")}\n`;

  if (isMultiStyle) {
    prompt += `\nGENERATE ONE IMAGE IN EACH OF THESE STYLES:\n`;
    selectedStyles.forEach((s, i) => {
      prompt += `\n${i + 1}. ${s.name}\n   ${s.desc}.\n`;
    });
  } else {
    prompt += `\nVISUAL STYLE: ${selectedStyles[0].name}\n`;
    prompt += `${selectedStyles[0].desc}.\n`;
  }

  prompt += `\nOUTPUT TYPE: ${outputDef.name}\n`;
  prompt += `${outputDef.desc}.\n`;
  prompt += `\nTYPOGRAPHY: ${typoDef.name}\n`;

  if (typography !== "no_text") {
    prompt += `\nThe artist name "${artist}" and album title "${album}" must be clearly legible and correctly spelled.\n`;
  }

  if (notes.trim()) {
    prompt += `\nADDITIONAL DIRECTION: ${notes}\n`;
  }

  prompt += `\nCRITICAL INSTRUCTIONS:\n`;
  prompt += `- Do NOT copy or reference the official album cover artwork\n`;
  prompt += `- Do NOT use official logos, branding, or label marks\n`;
  prompt += `- Create a completely original visual reinterpretation inspired by the album's title, tracklist, mood, and musical identity\n`;
  prompt += `- The image should feel like a credible alternate-universe album cover\n`;

  if (outputType === "wall_art") {
    prompt += `- Prioritize frame-worthy composition over packaging realism\n`;
    prompt += `- Designed for square print at high resolution\n`;
  }
  if (outputType === "back_cover") {
    prompt += `- Use a layout-led design with clear tracklist hierarchy\n`;
    prompt += `- Include Side A / Side B divisions\n`;
  }
  if (outputType === "front_back") {
    prompt += `- Generate both front and back covers as a matching pair\n`;
  }

  prompt += `\nOutput as a square image (1:1 aspect ratio).`;

  return prompt;
}

export default function CoverVersions() {
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [selectedStyles, setSelectedStyles] = useState([]);
  const [outputType, setOutputType] = useState("front_cover");
  const [typography, setTypography] = useState("with_tracklist");
  const [selectedMoods, setSelectedMoods] = useState([]);
  const [notes, setNotes] = useState("");
  const [model, setModel] = useState("openai");
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState("form");
  const promptRef = useRef(null);

  const toggleStyle = (id) => {
    setSelectedStyles(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const toggleMood = (mood) => {
    setSelectedMoods(prev =>
      prev.includes(mood) ? prev.filter(m => m !== mood) : prev.length < 4 ? [...prev, mood] : prev
    );
  };

  const handleGenerate = () => {
    if (!artist.trim() || !album.trim() || selectedStyles.length === 0) return;
    const prompt = buildPrompt({
      artist, album, styles: selectedStyles, outputType, typography,
      moods: selectedMoods, notes
    });
    setGeneratedPrompt(prompt);
    setView("prompt");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      if (promptRef.current) {
        promptRef.current.select();
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const canGenerate = artist.trim() && album.trim() && selectedStyles.length > 0;
  const modelInfo = MODELS.find(m => m.id === model);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#FAF6F0",
      fontFamily: "'Libre Baskerville', 'Georgia', serif",
      color: "#1A1A2E",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1A1A2E 0%, #16213E 50%, #0F3460 100%)",
        padding: "32px 24px 28px",
        borderBottom: "3px solid #C4A35A",
      }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 11,
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: "#C4A35A",
            marginBottom: 8,
          }}>
            Chai Publications
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            color: "#FAF6F0",
            margin: 0,
            lineHeight: 1.2,
          }}>
            Cover Versions
          </h1>
          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 14,
            color: "#A0A0B8",
            margin: "8px 0 0",
            fontStyle: "italic",
          }}>
            Create alternate visual worlds for your favourite albums
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px 60px" }}>

        {view === "form" ? (
          <>
            {/* Artist + Album */}
            <Section title="Album Details" req>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Field label="Artist" value={artist} onChange={setArtist} placeholder="e.g. Pet Shop Boys" />
                <Field label="Album Title" value={album} onChange={setAlbum} placeholder="e.g. Please" />
              </div>
            </Section>

            {/* House Styles - multi-select */}
            <Section title="House Style" req subtitle="Select one or more — multi-style generates a set">
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 10,
              }}>
                {STYLES.map(style => {
                  const active = selectedStyles.includes(style.id);
                  return (
                    <button
                      key={style.id}
                      onClick={() => toggleStyle(style.id)}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        padding: "12px 14px",
                        border: active ? "2px solid #C4A35A" : "1.5px solid #D4C5A9",
                        borderRadius: 8,
                        background: active ? "#F5EFE0" : "#FFFDF8",
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "all 0.15s ease",
                        boxShadow: active ? "0 0 0 2px rgba(196,163,90,0.2)" : "none",
                        position: "relative",
                      }}
                    >
                      <div style={{
                        width: 20,
                        height: 20,
                        minWidth: 20,
                        borderRadius: 4,
                        background: active ? style.color : "transparent",
                        border: active ? `2px solid ${style.color}` : "2px solid #CCC",
                        marginTop: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "all 0.15s ease",
                      }}>
                        {active && (
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </div>
                      <div>
                        <div style={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontWeight: 600,
                          fontSize: 13,
                          color: "#1A1A2E",
                          lineHeight: 1.3,
                        }}>
                          {style.name}
                        </div>
                        <div style={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontSize: 11,
                          color: "#777",
                          marginTop: 3,
                          lineHeight: 1.4,
                        }}>
                          {style.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {selectedStyles.length > 1 && (
                <div style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 12,
                  color: "#C4A35A",
                  marginTop: 10,
                  padding: "8px 12px",
                  background: "rgba(196,163,90,0.08)",
                  borderRadius: 6,
                  border: "1px solid rgba(196,163,90,0.15)",
                }}>
                  {selectedStyles.length} styles selected — prompt will request a multi-style set
                </div>
              )}
            </Section>

            {/* Typography */}
            <Section title="Typography" req>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {TYPO_OPTIONS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTypography(t.id)}
                    style={{
                      padding: "9px 18px",
                      border: typography === t.id ? "2px solid #C4A35A" : "1.5px solid #D4C5A9",
                      borderRadius: 20,
                      background: typography === t.id ? "#F5EFE0" : "#FFFDF8",
                      cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: 13,
                      fontWeight: typography === t.id ? 600 : 400,
                      color: "#1A1A2E",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
              {typography === "with_tracklist" && (
                <div style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 12,
                  color: "#888",
                  marginTop: 8,
                  fontStyle: "italic",
                }}>
                  The model will look up the official tracklist automatically
                </div>
              )}
            </Section>

            {/* Output Type */}
            <Section title="Output Type">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
                {OUTPUT_TYPES.map(ot => (
                  <button
                    key={ot.id}
                    onClick={() => setOutputType(ot.id)}
                    style={{
                      padding: "12px 14px",
                      border: outputType === ot.id ? "2px solid #C4A35A" : "1.5px solid #D4C5A9",
                      borderRadius: 8,
                      background: outputType === ot.id ? "#F5EFE0" : "#FFFDF8",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontWeight: 600,
                      fontSize: 13,
                      color: "#1A1A2E",
                    }}>
                      {ot.name}
                    </div>
                    <div style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: 11,
                      color: "#777",
                      marginTop: 3,
                    }}>
                      {ot.desc}
                    </div>
                  </button>
                ))}
              </div>
            </Section>

            {/* Model Choice */}
            <Section title="Generation Model" req>
              <div style={{ display: "flex", gap: 12 }}>
                {MODELS.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setModel(m.id)}
                    style={{
                      flex: 1,
                      padding: "14px 16px",
                      border: model === m.id ? "2px solid #C4A35A" : "1.5px solid #D4C5A9",
                      borderRadius: 8,
                      background: model === m.id ? "#F5EFE0" : "#FFFDF8",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.15s ease",
                      position: "relative",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontWeight: 700,
                        fontSize: 14,
                        color: "#1A1A2E",
                      }}>
                        {m.name}
                      </div>
                      {m.badge && (
                        <span style={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontSize: 10,
                          fontWeight: 600,
                          background: "#C4A35A",
                          color: "#1A1A2E",
                          padding: "2px 8px",
                          borderRadius: 10,
                          letterSpacing: "0.5px",
                        }}>
                          {m.badge}
                        </span>
                      )}
                    </div>
                    <div style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: 11,
                      color: "#777",
                      marginTop: 4,
                      lineHeight: 1.4,
                    }}>
                      {m.desc}
                    </div>
                  </button>
                ))}
              </div>
            </Section>

            {/* Mood Tags */}
            <Section title="Mood Tags" subtitle="Optional — select up to 4">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {MOOD_TAGS.map(mood => {
                  const active = selectedMoods.includes(mood);
                  return (
                    <button
                      key={mood}
                      onClick={() => toggleMood(mood)}
                      style={{
                        padding: "6px 14px",
                        border: active ? "1.5px solid #C4A35A" : "1px solid #D4C5A9",
                        borderRadius: 16,
                        background: active ? "#1A1A2E" : "transparent",
                        color: active ? "#C4A35A" : "#666",
                        cursor: "pointer",
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: 12,
                        fontWeight: active ? 600 : 400,
                        transition: "all 0.15s ease",
                      }}
                    >
                      {mood}
                    </button>
                  );
                })}
              </div>
            </Section>

            {/* Additional Notes */}
            <Section title="Additional Direction" subtitle="Optional — your own references or creative steer">
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="e.g. Emphasise the London nightlife imagery. Subtle references to consumerism. Keep composition clean..."
                style={{
                  width: "100%",
                  minHeight: 80,
                  padding: "12px 14px",
                  border: "1.5px solid #D4C5A9",
                  borderRadius: 6,
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 13,
                  lineHeight: 1.5,
                  background: "#FFFDF8",
                  color: "#1A1A2E",
                  resize: "vertical",
                  boxSizing: "border-box",
                  outline: "none",
                }}
                onFocus={e => e.target.style.borderColor = "#C4A35A"}
                onBlur={e => e.target.style.borderColor = "#D4C5A9"}
              />
            </Section>

            {/* Required fields note */}
            <div style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 12,
              color: "#999",
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}>
              <span style={{ color: "#C4A35A", fontWeight: 700 }}>*</span> Required fields
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              style={{
                width: "100%",
                padding: "16px 24px",
                background: canGenerate
                  ? "linear-gradient(135deg, #1A1A2E 0%, #0F3460 100%)"
                  : "#CCC",
                color: canGenerate ? "#C4A35A" : "#999",
                border: canGenerate ? "2px solid #C4A35A" : "2px solid #CCC",
                borderRadius: 8,
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: "1px",
                cursor: canGenerate ? "pointer" : "not-allowed",
                transition: "all 0.2s ease",
              }}
            >
              BUILD PROMPT{selectedStyles.length > 1 ? ` (${selectedStyles.length} STYLES)` : ""}
            </button>
          </>
        ) : (
          /* Prompt Output View */
          <>
            <button
              onClick={() => setView("form")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                background: "transparent",
                border: "1.5px solid #D4C5A9",
                borderRadius: 6,
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 13,
                color: "#666",
                cursor: "pointer",
                marginBottom: 20,
              }}
            >
              ← Back to form
            </button>

            <div style={{
              background: "#1A1A2E",
              borderRadius: 10,
              padding: 24,
              border: "2px solid #C4A35A",
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 16,
                flexWrap: "wrap",
                gap: 8,
              }}>
                <div>
                  <div style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: "2px",
                    textTransform: "uppercase",
                    color: "#C4A35A",
                    marginBottom: 4,
                  }}>
                    Generated Prompt
                  </div>
                  <div style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 13,
                    color: "#E0E0E0",
                  }}>
                    {artist} — <em>{album}</em>
                  </div>
                </div>
                <div style={{
                  display: "flex",
                  gap: 6,
                  flexWrap: "wrap",
                }}>
                  {selectedStyles.map(sid => {
                    const s = STYLES.find(st => st.id === sid);
                    return (
                      <span key={sid} style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: 10,
                        fontWeight: 600,
                        background: "rgba(196,163,90,0.15)",
                        color: "#C4A35A",
                        padding: "3px 10px",
                        borderRadius: 10,
                      }}>
                        {s?.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Model destination badge */}
              <div style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 12px",
                background: model === "openai" ? "rgba(116,204,160,0.12)" : "rgba(66,133,244,0.12)",
                borderRadius: 6,
                marginBottom: 14,
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%",
                  background: model === "openai" ? "#74CCA0" : "#4285F4",
                }} />
                <span style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 12,
                  fontWeight: 600,
                  color: model === "openai" ? "#74CCA0" : "#4285F4",
                }}>
                  Paste into {modelInfo?.name}
                </span>
              </div>

              <textarea
                ref={promptRef}
                readOnly
                value={generatedPrompt}
                style={{
                  width: "100%",
                  minHeight: 300,
                  padding: "16px",
                  background: "#0D0D1A",
                  border: "1px solid #333",
                  borderRadius: 6,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 12,
                  lineHeight: 1.7,
                  color: "#E0E0E0",
                  resize: "vertical",
                  boxSizing: "border-box",
                  outline: "none",
                }}
              />

              <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
                <button
                  onClick={handleCopy}
                  style={{
                    flex: 1,
                    padding: "14px 24px",
                    background: copied ? "#2D5A27" : "linear-gradient(135deg, #C4A35A 0%, #D4B86A 100%)",
                    color: copied ? "#FFF" : "#1A1A2E",
                    border: "none",
                    borderRadius: 6,
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  {copied ? "✓ Copied to Clipboard" : "Copy Prompt"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Section({ title, subtitle, req, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        display: "flex",
        alignItems: "baseline",
        gap: 8,
        marginBottom: 12,
        flexWrap: "wrap",
      }}>
        <h2 style={{
          fontFamily: "'Libre Baskerville', serif",
          fontSize: 17,
          fontWeight: 700,
          color: "#1A1A2E",
          margin: 0,
        }}>
          {title}
          {req && <span style={{ color: "#C4A35A", marginLeft: 4, fontSize: 14 }}>*</span>}
        </h2>
        {subtitle && (
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 12,
            color: "#999",
            fontStyle: "italic",
          }}>
            {subtitle}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label style={{
        display: "block",
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 12,
        fontWeight: 600,
        color: "#555",
        marginBottom: 6,
        letterSpacing: "0.5px",
      }}>
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "10px 14px",
          border: "1.5px solid #D4C5A9",
          borderRadius: 6,
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 14,
          background: "#FFFDF8",
          color: "#1A1A2E",
          boxSizing: "border-box",
          outline: "none",
          transition: "border-color 0.15s ease",
        }}
        onFocus={e => e.target.style.borderColor = "#C4A35A"}
        onBlur={e => e.target.style.borderColor = "#D4C5A9"}
      />
    </div>
  );
}
