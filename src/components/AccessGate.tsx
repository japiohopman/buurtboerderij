import { useEffect, useState } from "react";

interface AccessGateProps {
  onUnlock: () => void;
}

const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function AccessGate({ onUnlock }: AccessGateProps) {
  const [code, setCode] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    fetch("/api/access/session", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Session check failed");
        return response.json() as Promise<{ authenticated: boolean }>;
      })
      .then((result) => {
        if (!active) return;
        if (result.authenticated) onUnlock();
        setCheckingSession(false);
      })
      .catch(() => {
        if (!active) return;
        setCheckingSession(false);
        setMessage("Geen verbinding. Controleer internet en probeer opnieuw.");
      });

    return () => {
      active = false;
    };
  }, [onUnlock]);

  async function submitCode(value: string) {
    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/access/verify", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: value })
      });
      const result = await response.json() as { authenticated?: boolean; error?: string };

      if (!response.ok || !result.authenticated) {
        setCode("");
        setMessage(result.error || "De code kon niet worden gecontroleerd.");
        return;
      }

      onUnlock();
    } catch {
      setCode("");
      setMessage("Geen verbinding. Controleer internet en probeer opnieuw.");
    } finally {
      setSubmitting(false);
    }
  }

  function addDigit(digit: string) {
    if (submitting || checkingSession || code.length >= 4) return;
    const nextCode = `${code}${digit}`;
    setCode(nextCode);
    setMessage("");
    if (nextCode.length === 4) void submitCode(nextCode);
  }

  function removeDigit() {
    if (submitting) return;
    setCode((current) => current.slice(0, -1));
    setMessage("");
  }

  function retrySession() {
    setCheckingSession(true);
    setMessage("");
    fetch("/api/access/session", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Session check failed");
        return response.json() as Promise<{ authenticated: boolean }>;
      })
      .then((result) => {
        if (result.authenticated) onUnlock();
        setCheckingSession(false);
      })
      .catch(() => {
        setCheckingSession(false);
        setMessage("Nog geen verbinding. Probeer het opnieuw.");
      });
  }

  return (
    <main className="access-gate">
      <img className="access-background" src="/images/welkom.webp" alt="Tekening van de Buurtboerderij" />
      <div className="access-overlay" />
      <section className="access-card" aria-labelledby="access-title">
        <p className="access-eyebrow">WELKOM BIJ DE</p>
        <h1 id="access-title">Buurtboerderij</h1>
        <p className="access-instruction">Voer de 4-cijferige toegangscode in</p>

        <div className="pin-dots" role="status" aria-label={`${code.length} van 4 cijfers ingevuld`}>
          {Array.from({ length: 4 }, (_, index) => (
            <span className={index < code.length ? "pin-dot pin-dot-filled" : "pin-dot"} key={index} />
          ))}
        </div>

        <div className="pin-keypad" aria-label="Toegangscode">
          {digits.map((digit) => (
            <button key={digit} className="pin-key" type="button" disabled={submitting || checkingSession} onClick={() => addDigit(digit)}>
              {digit}
            </button>
          ))}
          <span className="pin-key-spacer" aria-hidden="true" />
          <button className="pin-key" type="button" disabled={submitting || checkingSession} onClick={() => addDigit("0")}>0</button>
          <button className="pin-key pin-delete" type="button" aria-label="Laatste cijfer verwijderen" disabled={submitting || checkingSession || code.length === 0} onClick={removeDigit}>⌫</button>
        </div>

        <p className="access-message" aria-live="polite">
          {checkingSession ? "Welkom… de app wordt gecontroleerd." : submitting ? "Toegang controleren…" : message || "De code bestaat uit vier cijfers."}
        </p>

        {message && !checkingSession && (
          <button className="access-retry" type="button" onClick={retrySession}>Opnieuw verbinden</button>
        )}
      </section>
      <span className="access-footer">BUURTBOERDERIJ · KEUKEN</span>
    </main>
  );
}
