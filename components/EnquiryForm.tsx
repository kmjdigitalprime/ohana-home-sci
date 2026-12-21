"use client";

import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";

type Props = {
  landSlug?: string;
  requestDefault?: string;
};

type FormState = "idle" | "loading" | "success" | "error";

export function EnquiryForm({ landSlug, requestDefault }: Props) {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const body = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, landSlug }),
      });
      const result = (await response.json()) as { message?: string };
      setMessage(response.ok
        ? "Votre demande a bien été enregistrée. Si vous avez proposé une visite, le créneau reste à confirmer par l’agence."
        : result.message ?? "Envoi impossible. Vérifiez vos coordonnées et réessayez.");
      setState(response.ok ? "success" : "error");
      if (response.ok) form.reset();
    } catch {
      setMessage("La demande n’a pas pu être envoyée. Vous pouvez nous joindre sur WhatsApp.");
      setState("error");
    }
  }

  return (
    <form className="form enquiry-form" onSubmit={submit} aria-busy={state === "loading"}>
      <div className="row">
        <div className="field">
          <label htmlFor="enquiry-name">Votre nom *</label>
          <input id="enquiry-name" name="name" placeholder="Prénom et nom" autoComplete="name" required minLength={2} maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="enquiry-contact">Téléphone ou e-mail *</label>
          <input id="enquiry-contact" name="contact" placeholder="+237… ou nom@exemple.com" autoComplete="on" required minLength={5} maxLength={120} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="enquiry-request">Votre demande *</label>
        <textarea
          id="enquiry-request"
          name="request"
          rows={4}
          required
          minLength={4}
          maxLength={1000}
          defaultValue={requestDefault ?? (landSlug ? "Je souhaite organiser une visite de ce terrain." : "")}
        />
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="enquiry-zone">Zone recherchée (facultatif)</label>
          <input id="enquiry-zone" name="zone" autoComplete="address-level2" placeholder="Ex. Douala, Yaoundé…" maxLength={100} />
        </div>
        <div className="field">
          <label htmlFor="enquiry-budget">Budget (facultatif)</label>
          <input id="enquiry-budget" name="budget" placeholder="Ex. 5 000 000 FCFA" maxLength={50} inputMode="numeric" />
        </div>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="enquiry-slot">Créneau souhaité</label>
          <input id="enquiry-slot" name="slot" placeholder="Ex. samedi matin" maxLength={100} />
        </div>
        <div className="field">
          <label htmlFor="enquiry-timezone">Votre fuseau horaire</label>
          <input id="enquiry-timezone" name="timezone" placeholder="Ex. Europe/Paris" maxLength={80} />
        </div>
      </div>
      <input
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="form-honeypot"
      />
      <button className="btn form-submit" type="submit" disabled={state === "loading"}>
        <Send aria-hidden="true" />
        {state === "loading" ? "Enregistrement…" : "Envoyer ma demande"}
      </button>
      {state === "success" && <p className="success" role="status">{message}</p>}
      {state === "error" && <p className="error" role="alert">{message}</p>}
      <small className="form-note">Les champs marqués d’un * sont obligatoires. Pour une visite, attendez la confirmation de l’agence avant de vous déplacer.</small>
    </form>
  );
}
