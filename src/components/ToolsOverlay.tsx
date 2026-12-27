import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Icon } from "./Icon";
import "./ToolsOverlay.css";

type ToolId = "calculator" | "pasta" | "rice" | "potatoes" | "units";
type Operator = "+" | "−" | "×" | "÷";
type Position = { x: number; y: number };

const toolItems: {
  id: ToolId;
  title: string;
  description: string;
  symbol: string;
}[] = [
  { id: "calculator", title: "Rekenmachine", description: "Gewoon snel iets uitrekenen.", symbol: "＋" },
  { id: "pasta", title: "Pasta", description: "Hoeveelheid per persoon en totaal.", symbol: "🍝" },
  { id: "rice", title: "Rijst", description: "Hoeveelheid per persoon en totaal.", symbol: "🌾" },
  { id: "potatoes", title: "Aardappelen", description: "Hoeveelheid per persoon en totaal.", symbol: "🥔" },
  { id: "units", title: "Eenheden", description: "Gram, kilo, milliliter en liter omrekenen.", symbol: "↔" }
];

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "Fout";
  return new Intl.NumberFormat("nl-NL", { useGrouping: false, maximumFractionDigits: 3 }).format(value);
}

function calculate(left: number, right: number, operator: Operator): number | null {
  if (operator === "+") return left + right;
  if (operator === "−") return left - right;
  if (operator === "×") return left * right;
  if (operator === "÷") return right === 0 ? null : left / right;
  return null;
}

function clampPosition(position: Position, width: number, height: number): Position {
  const maxX = Math.max(8, window.innerWidth - width - 8);
  const maxY = Math.max(8, window.innerHeight - Math.min(height, window.innerHeight - 16) - 8);
  return {
    x: Math.min(Math.max(8, position.x), maxX),
    y: Math.min(Math.max(8, position.y), maxY)
  };
}

function CalculatorTool() {
  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  function reset() {
    setDisplay("0");
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  }

  function enterDigit(digit: string) {
    if (display === "Fout") reset();
    setDisplay(current => waitingForOperand || current === "0" || current === "Fout"
      ? digit
      : current.length < 16 ? current + digit : current);
    setWaitingForOperand(false);
  }

  function enterDecimal() {
    if (display === "Fout") reset();
    if (waitingForOperand) {
      setDisplay("0,");
      setWaitingForOperand(false);
      return;
    }
    setDisplay(current => current.includes(",") ? current : current + ",");
  }

  function useOperator(nextOperator: Operator) {
    if (display === "Fout") return;
    const inputValue = Number(display.replace(",", "."));
    if (!Number.isFinite(inputValue)) return;
    if (storedValue !== null && operator && !waitingForOperand) {
      const result = calculate(storedValue, inputValue, operator);
      if (result === null) {
        setDisplay("Fout");
        setStoredValue(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }
      setDisplay(formatNumber(result));
      setStoredValue(result);
    } else {
      setStoredValue(inputValue);
    }
    setOperator(nextOperator);
    setWaitingForOperand(true);
  }

  function equals() {
    if (storedValue === null || !operator || display === "Fout" || waitingForOperand) return;
    const inputValue = Number(display.replace(",", "."));
    const result = calculate(storedValue, inputValue, operator);
    if (result === null) {
      setDisplay("Fout");
      setStoredValue(null);
      setOperator(null);
      setWaitingForOperand(true);
      return;
    }
    const expression = `${formatNumber(storedValue)} ${operator} ${formatNumber(inputValue)}`;
    const resultText = formatNumber(result);
    setHistory(items => [`${expression} = ${resultText}`, ...items].slice(0, 6));
    setDisplay(resultText);
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  }

  function deleteLast() {
    if (display === "Fout" || waitingForOperand) {
      setDisplay("0");
      setWaitingForOperand(false);
      return;
    }
    setDisplay(current => current.length <= 1 ? "0" : current.slice(0, -1));
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        enterDigit(event.key);
      } else if (event.key === "." || event.key === ",") {
        event.preventDefault();
        enterDecimal();
      } else if (event.key === "+" || event.key === "-") {
        event.preventDefault();
        useOperator(event.key === "+" ? "+" : "−");
      } else if (event.key === "*") {
        event.preventDefault();
        useOperator("×");
      } else if (event.key === "/") {
        event.preventDefault();
        useOperator("÷");
      } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        equals();
      } else if (event.key === "Backspace") {
        event.preventDefault();
        deleteLast();
      } else if (event.key === "Escape") {
        event.preventDefault();
        reset();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const buttons: { label: string; action: () => void; className?: string }[] = [
    { label: "AC", action: reset, className: "tool-key utility" },
    { label: "⌫", action: deleteLast, className: "tool-key utility" },
    { label: "÷", action: () => useOperator("÷"), className: "tool-key operator" },
    { label: "×", action: () => useOperator("×"), className: "tool-key operator" },
    { label: "7", action: () => enterDigit("7") },
    { label: "8", action: () => enterDigit("8") },
    { label: "9", action: () => enterDigit("9") },
    { label: "−", action: () => useOperator("−"), className: "tool-key operator" },
    { label: "4", action: () => enterDigit("4") },
    { label: "5", action: () => enterDigit("5") },
    { label: "6", action: () => enterDigit("6") },
    { label: "+", action: () => useOperator("+"), className: "tool-key operator" },
    { label: "1", action: () => enterDigit("1") },
    { label: "2", action: () => enterDigit("2") },
    { label: "3", action: () => enterDigit("3") },
    { label: "=", action: equals, className: "tool-key equals" },
    { label: "0", action: () => enterDigit("0"), className: "tool-key tool-key-zero" },
    { label: ",", action: enterDecimal }
  ];

  return (
    <div className="tool-content calculator-tool">
      <div className="tool-calculator-display" aria-live="polite">
        <small>{storedValue !== null && operator ? `${formatNumber(storedValue)} ${operator}` : "Rekenmachine"}</small>
        <output>{display}</output>
      </div>
      <div className="tool-calculator-grid">
        {buttons.map(button => (
          <button type="button" key={button.label} className={button.className ?? "tool-key"}
            onClick={button.action} aria-label={button.label === "⌫" ? "Laatste cijfer verwijderen" : button.label}>
            {button.label}
          </button>
        ))}
      </div>
      <section className="tool-history">
        <strong>Recent berekend</strong>
        {history.length === 0 ? <p>Nog geen berekeningen.</p> : history.map((item, index) => <p key={index}>{item}</p>)}
      </section>
    </div>
  );
}

function QuantityTool({ product }: { product: "Pasta" | "Rijst" | "Aardappelen" }) {
  const [people, setPeople] = useState("1");
  const [gramsPerPerson, setGramsPerPerson] = useState("");
  const peopleValue = Math.max(0, Number(people) || 0);
  const gramsValue = Math.max(0, Number(gramsPerPerson) || 0);
  const total = peopleValue * gramsValue;

  return (
    <div className="tool-content">
      <p className="tool-intro">Bereken hoeveel {product.toLocaleLowerCase("nl-NL")} je nodig hebt. Vul de norm in die bij dit gerecht past.</p>
      <label className="tool-field">
        <span>Aantal personen</span>
        <input type="number" min="0" step="1" inputMode="numeric" value={people}
          onChange={event => setPeople(event.target.value)} />
      </label>
      <label className="tool-field">
        <span>Gram {product.toLocaleLowerCase("nl-NL")} per persoon</span>
        <input type="number" min="0" step="1" inputMode="decimal" placeholder="Vul norm in"
          value={gramsPerPerson} onChange={event => setGramsPerPerson(event.target.value)} />
      </label>
      <div className="tool-result">
        <span>Totaal {product.toLocaleLowerCase("nl-NL")}</span>
        {gramsPerPerson.trim() === "" || people.trim() === ""
          ? <strong>Vul de norm en het aantal personen in</strong>
          : <strong>{formatNumber(total)} g <small>({formatNumber(total / 1000)} kg)</small></strong>}
        <p>De norm is aanpasbaar. Er wordt geen vaste portiegrootte aangenomen en deze berekening wijzigt geen menu of bestelling.</p>
      </div>
    </div>
  );
}

function UnitsTool() {
  const [conversion, setConversion] = useState("g-kg");
  const [amount, setAmount] = useState("1000");
  const input = Math.max(0, Number(amount) || 0);
  const options = [
    { id: "g-kg", label: "Gram → kilo", from: "g", to: "kg", factor: 0.001 },
    { id: "kg-g", label: "Kilo → gram", from: "kg", to: "g", factor: 1000 },
    { id: "ml-l", label: "Milliliter → liter", from: "ml", to: "l", factor: 0.001 },
    { id: "l-ml", label: "Liter → milliliter", from: "l", to: "ml", factor: 1000 }
  ];
  const selected = options.find(option => option.id === conversion) ?? options[0];

  return (
    <div className="tool-content">
      <p className="tool-intro">Snelle metrische omzettingen voor de keuken.</p>
      <label className="tool-field">
        <span>Omrekening</span>
        <select value={conversion} onChange={event => setConversion(event.target.value)}>
          {options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
      </label>
      <label className="tool-field">
        <span>Hoeveelheid ({selected.from})</span>
        <input type="number" min="0" step="any" inputMode="decimal" value={amount}
          onChange={event => setAmount(event.target.value)} />
      </label>
      <div className="tool-result">
        <span>Uitkomst</span>
        <strong>{formatNumber(input * selected.factor)} {selected.to}</strong>
      </div>
      <p className="tool-note">Cups naar gram voegen we toe met een ingrediëntspecifieke conversietabel; een cup bloem weegt niet hetzelfde als een cup rijst.</p>
    </div>
  );
}

export function ToolsOverlay({ onClose }: { onClose: () => void }) {
  const [selectedTool, setSelectedTool] = useState<ToolId | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);
  const [position, setPosition] = useState<Position>(() => {
    if (typeof window === "undefined") return { x: 24, y: 96 };
    return clampPosition({ x: window.innerWidth - 390, y: 100 }, 370, 600);
  });

  useEffect(() => {
    const media = window.matchMedia("(max-width: 899px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (selectedTool) setSelectedTool(null);
      else onClose();
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedTool, onClose]);

  useEffect(() => {
    function keepInView() {
      const rect = elementRef.current?.getBoundingClientRect();
      if (rect && !isMobile) setPosition(current => clampPosition(current, rect.width, rect.height));
    }
    window.addEventListener("resize", keepInView);
    return () => window.removeEventListener("resize", keepInView);
  }, [isMobile]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (isMobile || !selectedTool || (event.target as HTMLElement).closest("button")) return;
    const rect = elementRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const rect = elementRef.current?.getBoundingClientRect();
    if (!drag || drag.pointerId !== event.pointerId || !rect || isMobile) return;
    setPosition(clampPosition({
      x: event.clientX - drag.offsetX,
      y: event.clientY - drag.offsetY
    }, rect.width, rect.height));
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }

  const selected = toolItems.find(item => item.id === selectedTool);

  return (
    <>
      <button type="button" className={selectedTool ? "tools-overlay-dismiss is-hidden-desktop" : "tools-overlay-dismiss"} aria-label="Tools sluiten" onClick={onClose} />
      <section ref={elementRef}
        className={`tools-experience-panel ${selectedTool ? "is-tool" : "is-launcher"} ${isMobile ? "is-mobile" : "is-desktop"}`}
        style={isMobile || !selectedTool ? undefined : { left: position.x, top: position.y }}
        role="dialog" aria-modal={isMobile} aria-label={selected ? selected.title : "Keukenhulpmiddelen"}>
        <header className={`tools-experience-header ${selectedTool ? "is-draggable" : ""}`}
          onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag}>
          {selectedTool ? (
            <>
              <button type="button" className="tools-back-button" onClick={() => setSelectedTool(null)}>
                <Icon name="arrow-left" size={18} /><span>Tools</span>
              </button>
              <strong>{selected?.title}</strong>
              <button type="button" className="tools-close-button" aria-label="Tools sluiten" onClick={onClose}>
                <Icon name="close" size={19} />
              </button>
            </>
          ) : (
            <>
              <div><small>KEUKENHULPMIDDELEN</small><strong>Tools</strong></div>
              <button type="button" className="tools-close-button" aria-label="Tools sluiten" onClick={onClose}>
                <Icon name="close" size={19} />
              </button>
            </>
          )}
        </header>
        {selectedTool ? (
          <div className="tools-experience-body">
            {selectedTool === "calculator" && <CalculatorTool />}
            {selectedTool === "pasta" && <QuantityTool product="Pasta" />}
            {selectedTool === "rice" && <QuantityTool product="Rijst" />}
            {selectedTool === "potatoes" && <QuantityTool product="Aardappelen" />}
            {selectedTool === "units" && <UnitsTool />}
          </div>
        ) : (
          <div className="tools-experience-body">
            <p className="tools-grid-intro">Kies een hulpmiddel. Je huidige pagina blijft gewoon openstaan.</p>
            <div className="tools-grid">
              {toolItems.map(item => (
                <button type="button" key={item.id} className="tools-tile" onClick={() => setSelectedTool(item.id)}>
                  <span className="tools-tile-symbol" aria-hidden="true">{item.symbol}</span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
