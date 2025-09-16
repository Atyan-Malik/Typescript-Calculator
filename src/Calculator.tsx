import { useState, useEffect } from "react";
import "./Calculator.css";

export default function Calculator() {
  const [expr, setExpr] = useState<string>("");
  const [result, setResult] = useState<string>("");

  const allowed = /^[0-9+\-*/().%\s]+$/;

  const evaluateExpression = (input: string): string => {
    const cleaned = input.replace(/×/g, "*").replace(/÷/g, "/").trim();
    if (!cleaned) return "";
    if (!allowed.test(cleaned)) return "Error";

    const withPercent = cleaned.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    try {
      const val = Function(`"use strict"; return (${withPercent})`)();
      if (typeof val === "number" && isFinite(val)) {
        return String(Number(val.toPrecision(12)).toString());
      }
      return "Error";
    } catch {
      return "Error";
    }
  };

  const append = (token: string) => {
    if (expr === "" && /[+*/]/.test(token)) return;
    setExpr((s) => s + token);
  };

  const handleClear = () => {
    setExpr("");
    setResult("");
  };

  const handleBackspace = () => {
    setExpr((s) => s.slice(0, -1));
  };

  const handleEqual = () => {
    const res = evaluateExpression(expr);
    setResult(res === "Error" ? "Error" : res);
  };

  useEffect(() => {
    if (expr === "") {
      setResult("");
      return;
    }
    const res = evaluateExpression(expr);
    setResult(res === "Error" ? "" : res);
  }, [expr]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (/^[0-9]$/.test(e.key)) append(e.key);
      else if ("+-*/.".includes(e.key)) append(e.key);
      else if (e.key === "Enter" || e.key === "=") handleEqual();
      else if (e.key === "Backspace") handleBackspace();
      else if (e.key.toLowerCase() === "c") handleClear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expr]);

  const btn = (
    label: string,
    onClick?: () => void,
    wide = false,
    extraClass = ""
  ) => (
    <button
      onClick={onClick}
      className={`btn ${wide ? "wide" : ""} ${extraClass}`}
      aria-label={`button-${label}`}
    >
      {label}
    </button>
  );

  return (
    <div className="calculator">
      <h2>Calculator</h2>

      <div className="calculator-display">
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          placeholder="0"
          aria-label="expression-input"
        />
        <small>{result !== "" ? `= ${result}` : ""}</small>
      </div>

      <div className="calculator-buttons">
        {btn("C", handleClear, false, "special")}
        {btn("( )", () => append("("))}
        {btn("%", () => append("%"))}
        {btn("←", handleBackspace, false, "special")}

        {btn("7", () => append("7"))}
        {btn("8", () => append("8"))}
        {btn("9", () => append("9"))}
        {btn("÷", () => append("/"), false, "operator")}

        {btn("4", () => append("4"))}
        {btn("5", () => append("5"))}
        {btn("6", () => append("6"))}
        {btn("×", () => append("*"), false, "operator")}

        {btn("1", () => append("1"))}
        {btn("2", () => append("2"))}
        {btn("3", () => append("3"))}
        {btn("-", () => append("-"), false, "operator")}

        {btn("0", () => append("0"), true)}
        {btn(".", () => append("."))}
        {btn("+", () => append("+"), false, "operator")}

        {btn("=", handleEqual, true, "equals")}
      </div>
    </div>
  );
}
