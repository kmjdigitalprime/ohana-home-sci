"use client";

import { whatsappMessage } from "@/lib/contact";
import { Send } from "lucide-react";
import { useState, type FormEvent } from "react";

type Props = {
  landSlug?: string;
  requestDefault?: string;
  choices?: { slug: string; name: string }[];
};

type FormState = "idle" | "loading" | "success" | "error";

export function EnquiryForm({ landSlug, requestDefault, choices }: Props) {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  const [choice, setChoice] = useState("");
  const selected = choices?.find(item => item.slug === choice);
  const visit = selected
    ? "Je souhaite organiser une visite du terrain " + selected.name + "."
    : "Je souhaite choisir un terrain et préparer une visite.";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const body = Object.fromEntries(formData.entries());
    if (choices) {
      body.request = [visit, String(body.request ?? "").trim()].filter(Boolean).join("\n");
      delete body.land;
    }

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, landSlug: landSlug ?? selected?.slug }),
      });
      const result = (await response.json()) as { message?: string };
      setMessage(response.ok
        ? "Votre demande a bien été enregistrée. Si vous avez proposé une visite, le créneau reste à confirmer par l’agence."
        : result.message ?? "Envoi impossible. Vérifiez vos coordonnées et réessayez.");
      setState(response.ok ? "success" : "error");
      if (response.ok) { form.reset(); setChoice(""); }
    } catch {
      setMessage("La demande n’a pas pu être envoyée. Vous pouvez nous joindre sur WhatsApp.");
      setState("error");
    }
  }

  return (
    <form className="form enquiry-form" method="post" onSubmit={submit} aria-busy={state === "loading"}>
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
      {choices && <div className="row">
        <div className="field">
          <label htmlFor="enquiry-land">Terrain souhaité</label>
          <select name="land" id="enquiry-land" value={choice} onChange={event => setChoice(event.target.value)}>
            <option value="">À choisir avec un conseiller</option>
            {choices.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="enquiry-visit-slot">Créneau souhaité *</label>
          <input id="enquiry-visit-slot" name="slot" required minLength={2} maxLength={100} placeholder="Ex. samedi matin" />
        </div>
      </div>}
      <div className="field">
        <label htmlFor="enquiry-request">{choices ? "Message (facultatif)" : "Votre demande *"}</label>
        <textarea
          id="enquiry-request"
          name="request"
          rows={choices ? 2 : 4}
          required={!choices}
          minLength={choices ? undefined : 4}
          maxLength={choices ? 850 : 1000}
          defaultValue={requestDefault ?? (landSlug ? "Je souhaite organiser une visite de ce terrain." : "")}
        />
      </div>
      {!choices && <>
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
      </>}
      <input
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="form-honeypot"
      />
      <button className="btn form-submit" type="submit" disabled={state === "loading"}>
        <Send aria-hidden="true" />
        {state === "loading" ? "Enregistrement…" : choices ? "Demander ma visite" : "Envoyer ma demande"}
      </button>
      {choices && <a className="visit-chat" href={whatsappMessage("Bonjour OHANA HOME SCI, " + visit + " Quels créneaux proposez-vous ?")}>Discuter sur WhatsApp</a>}
      {state === "success" && <p className="success" role="status">{message}</p>}
      {state === "error" && <p className="error" role="alert">{message}</p>}
      <small className="form-note">Les champs marqués d’un * sont obligatoires. Pour une visite, attendez la confirmation de l’agence avant de vous déplacer.</small>
    </form>
  );
}
