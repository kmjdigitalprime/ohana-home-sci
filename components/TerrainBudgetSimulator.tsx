"use client";

import { useState } from "react";
import { ArrowUpRight, Calculator, ChevronDown, MessageCircle } from "lucide-react";
import { whatsappMessage } from "@/lib/contact";
import type { Land } from "@/lib/data";
import styles from "./TerrainBudgetSimulator.module.css";

type Mode = "budget" | "surface";
const INPUT_LIMITS: Record<Mode, number> = {
  budget: 100_000_000_000,
  surface: 100_000_000,
};

const money = (value: number) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value);

type EstimateLand = Pick<Land, "name" | "slug" | "pricePerSqm">;

export function TerrainBudgetSimulator({ lands, expanded = false }: { lands: EstimateLand[]; expanded?: boolean }) {
  const [mode, setMode] = useState<Mode>("budget");
  const [selectedSlug, setSelectedSlug] = useState("");
  const [amounts, setAmounts] = useState({ budget: "5000000", surface: "500" });
  const options = lands.filter((land): land is EstimateLand & { pricePerSqm: number } =>
    land.pricePerSqm !== null && Number.isSafeInteger(land.pricePerSqm) && land.pricePerSqm > 0,
  );
  const selectedLand = options.find((land) => land.slug === selectedSlug) ?? options[0];
  if (!selectedLand) return null;

  const input = amounts[mode];
  const setInput = (value: string) => setAmounts({ ...amounts, [mode]: value });
  const numericInput = Number(input);
  const price = selectedLand.pricePerSqm;
  const estimatedArea = Math.floor(numericInput / price);
  const estimatedBudget = numericInput * price;
  const error = !Number.isSafeInteger(numericInput) || numericInput < 1 || numericInput > INPUT_LIMITS[mode]
    ? `Indiquez un nombre entier de 1 à ${money(INPUT_LIMITS[mode])} ${mode === "budget" ? "FCFA" : "m²"}.`
    : mode === "budget" && estimatedArea < 1
      ? "Ce montant est inférieur au prix indicatif d’un mètre carré."
      : mode === "surface" && !Number.isSafeInteger(estimatedBudget)
        ? "Cette superficie dépasse la capacité de calcul."
        : "";
  const inputIsValid = !error;
  const message =
    mode === "budget"
      ? `Bonjour OHANA HOME SCI, je souhaite vérifier une estimation pour ${selectedLand.name}. Mon budget indicatif est de ${money(numericInput)} FCFA, soit environ ${money(estimatedArea)} m² au prix affiché. Merci de me confirmer les informations et disponibilités.`
      : `Bonjour OHANA HOME SCI, je souhaite vérifier une estimation pour ${selectedLand.name}. Je vise environ ${money(numericInput)} m², soit un budget indicatif de ${money(estimatedBudget)} FCFA au prix affiché. Merci de me confirmer les informations et disponibilités.`;

  return (
    <details className={styles.simulator} id="simulateur" open={expanded || undefined}>
      <summary className={styles.intro}>
        <span className={styles.icon} aria-hidden="true"><Calculator /></span>
        <span>Estimer mon budget ou ma superficie</span>
        <ChevronDown aria-hidden="true" />
      </summary>

      <div className={styles.controls}>
        <div className={styles.modeGroup} role="group" aria-label="Type d’estimation">
          <button type="button" aria-pressed={mode === "budget"} onClick={() => setMode("budget")}>
            {expanded ? "J’ai un budget" : "Par budget"}
          </button>
          <button type="button" aria-pressed={mode === "surface"} onClick={() => setMode("surface")}>
            {expanded ? "Je vise une surface" : "Par superficie"}
          </button>
        </div>

        <label className={styles.landField}>
          <span>Terrain à estimer</span>
          <select value={selectedLand.slug} onChange={(event) => setSelectedSlug(event.target.value)}>
            {options.map((land) => (
              <option key={land.slug} value={land.slug}>
                {land.name} · {money(land.pricePerSqm)} FCFA/m²
              </option>
            ))}
          </select>
        </label>

        <label className={styles.amountField}>
          <span>{mode === "budget" ? "Budget envisagé (FCFA)" : "Superficie envisagée (m²)"}</span>
          <input
            type="number"
            min="1"
            max={INPUT_LIMITS[mode]}
            step="1"
            inputMode="numeric"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            aria-describedby={error ? "estimate-error terrain-simulator-disclaimer" : "terrain-simulator-disclaimer"}
            aria-invalid={!inputIsValid}
          />
        </label>

        {mode === "budget" && (
          <div className={styles.presets} aria-label="Budgets rapides">
            {[2000000, 5000000, 10000000, 20000000].map((amount) => (
              <button key={amount} type="button" aria-pressed={numericInput === amount} onClick={() => setInput(String(amount))}>
                {money(amount)} F
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.result} aria-live="polite" aria-atomic="true">
        <div>
          <span>{mode === "budget" ? "Superficie théorique" : "Budget indicatif"}</span>
          <strong key={mode + input + selectedLand.slug}>
            {!inputIsValid
              ? "—"
              : mode === "budget"
              ? `${money(estimatedArea)} m²`
              : `${money(estimatedBudget)} FCFA`}
          </strong>
          <small>{selectedLand.name} · {money(price)} FCFA/m²</small>
          {inputIsValid && <small>{mode === "budget" ? "Budget ÷ prix au m², arrondi au m² inférieur" : "Superficie × prix au m²"}</small>}
        </div>
        {inputIsValid ? (
          <a
            className={styles.contact}
            href={whatsappMessage(message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle aria-hidden="true" />
            Vérifier mon estimation sur WhatsApp
            <ArrowUpRight aria-hidden="true" />
          </a>
        ) : (
          <span className={styles.contactDisabled} id="estimate-error">
            {error}
          </span>
        )}
      </div>

      <p className={styles.disclaimer} id="terrain-simulator-disclaimer">
        Estimation hors frais, au seul prix indicatif affiché au m². La superficie disponible et le coût final restent à confirmer avec l’agence.
      </p>
    </details>
  );
}
