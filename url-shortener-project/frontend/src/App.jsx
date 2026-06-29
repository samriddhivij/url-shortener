import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link2, Copy, Check, BarChart3 } from "lucide-react";
import { shortenUrl } from "./api/client.js";

export default function App() {
  const [originalUrl, setOriginalUrl] = useState("");
  const [result, setResult] = useState(null); // { shortUrl, qrCode }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!originalUrl.trim()) {
      setError("Paste a URL first.");
      return;
    }

    setLoading(true);
    try {
      const data = await shortenUrl(originalUrl.trim());
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.error || "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const getCodeFromUrl = (url) => url.split("/").pop();

  return (
    <div className="page">
      <div className="card">
        <div className="brand">
          <Link2 size={22} />
          <span>Snippy</span>
        </div>
        <h1>Shorten a link</h1>
        <p className="subtitle">
          Paste a long URL, get a short one — with a QR code and click
          analytics included.
        </p>

        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            placeholder="https://example.com/your/very/long/link"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Shortening…" : "Shorten"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}

        {result && (
          <div className="result">
            <div className="result-row">
              <a href={result.shortUrl} target="_blank" rel="noreferrer">
                {result.shortUrl}
              </a>
              <button className="icon-btn" onClick={handleCopy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>

            <div className="result-bottom">
              <img src={result.qrCode} alt="QR code" className="qr" />
              <button
                className="dashboard-link"
                onClick={() =>
                  navigate(`/dashboard/${getCodeFromUrl(result.shortUrl)}`)
                }
              >
                <BarChart3 size={16} />
                View analytics
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
