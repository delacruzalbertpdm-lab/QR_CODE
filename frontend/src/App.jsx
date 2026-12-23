import { useState } from "react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

function buildDefaultFilename(rawUrl) {
  try {
    const { hostname } = new URL(rawUrl);
    const cleaned = hostname
      .replace(/^www\./i, "")
      .replace(/[^a-zA-Z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return cleaned ? `${cleaned}-qr` : "qr-code";
  } catch {
    return "qr-code";
  }
}

function sanitizeFilename(name) {
  const cleaned = name
    .trim()
    .replace(/\.png$/i, "")
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "-");
  return cleaned || "qr-code";
}

export default function App() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [filename, setFilename] = useState("qr-code");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Please enter a link to generate a QR code.");
      return;
    }

    setLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await fetch(`${API_BASE}/api/generate-qr/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Unable to generate QR code.");
        setResult(null);
        return;
      }

      setResult(data);
      setFilename(buildDefaultFilename(data.url));
    } catch {
      setError(
        "Could not connect to the Django backend. Make sure it is running on port 8000."
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  function handleDownload() {
    if (!result?.qr_code) return;
    const safeName = sanitizeFilename(filename);
    const link = document.createElement("a");
    link.href = result.qr_code;
    link.download = `${safeName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  async function handleCopyLink() {
    if (!result?.url) return;
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Failed to copy link to clipboard.");
    }
  }

  function handleReset() {
    setUrl("");
    setResult(null);
    setFilename("qr-code");
    setError("");
    setCopied(false);
  }

  return (
    <main className="page">
      <section className="card">
        <header className="header">
          <div className="badge">QR Generator</div>
          <h1>Turn any link into a QR code</h1>
          <p className="subtitle">
            Paste a URL below to generate a scannable QR code that opens your
            link directly.
          </p>
        </header>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="label" htmlFor="url-input">
            Destination link
          </label>
          <div className="input-row">
            <input
              id="url-input"
              type="url"
              className="input"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              autoFocus
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Generating..." : "Generate QR"}
            </button>
          </div>
        </form>

        {error && (
          <div className="alert" role="alert">
            {error}
          </div>
        )}

        {result && (
          <div className="result">
            <div className="qr-frame">
              <img
                src={result.qr_code}
                alt={`QR code for ${result.url}`}
                className="qr-image"
              />
            </div>

            <div className="result-meta">
              <span className="meta-label">Scans to</span>
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="meta-link"
              >
                {result.url}
              </a>
            </div>

            <div className="rename-group">
              <label className="label" htmlFor="filename-input">
                File name
              </label>
              <div className="rename-input-wrap">
                <input
                  id="filename-input"
                  type="text"
                  className="rename-input"
                  placeholder="qr-code"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                />
                <span className="rename-ext">.png</span>
              </div>
            </div>

            <div className="actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDownload}
              >
                Download PNG
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCopyLink}
              >
                {copied ? "Copied!" : "Copy Link"}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleReset}
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
