import type { JSX } from "preact";
import { useRef, useState } from "preact/hooks";
import ContactConfirmation from "./ContactConfirmation";
import "../styles/contact-form.css";

export default function ContactForm() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const inFlight = useRef(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: JSX.TargetedSubmitEvent<HTMLFormElement>) {
    const dialog = dialogRef.current;
    if (typeof dialog?.showModal !== "function") return;

    event.preventDefault();
    if (inFlight.current) return;

    const form = event.currentTarget;
    inFlight.current = true;
    setSending(true);
    setError("");

    const body = new URLSearchParams();
    new FormData(form).forEach((value, name) => body.append(name, String(value)));

    try {
      const response = await fetch("/", { method: "POST", body });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch {
      setError("No se pudo enviar el mensaje. Inténtalo de nuevo.");
      return;
    } finally {
      inFlight.current = false;
      setSending(false);
    }

    form.reset();
    dialog.showModal();
  }

  return (
    <>
      <form
        class="contact-form"
        action="/gracias/"
        method="POST"
        data-netlify="true"
        netlify-honeypot="bot-field"
        name="contact"
        onSubmit={handleSubmit}
      >
        <p class="hidden">
          <label>Don’t fill this out: <input name="bot-field" type="text" /></label>
        </p>
        <input type="hidden" name="form-name" value="contact" />
        <input type="hidden" name="subject" value="contacto de portafolio" />
        <div class="contact-fields-row">
          <div class="contact-field">
            <label class="contact-label" for="name">Nombre Completo *</label>
            <input class="contact-input" type="text" name="name" id="name" placeholder="Tu nombre" required autocomplete="name" />
          </div>
          <div class="contact-field">
            <label class="contact-label" for="email">Correo Electrónico *</label>
            <input class="contact-input" type="email" name="email" id="email" placeholder="tu@email.com" required autocomplete="email" />
          </div>
        </div>
        <div class="contact-field">
          <label class="contact-label" for="message">Mensaje Detallado *</label>
          <textarea class="contact-input contact-textarea" name="message" id="message" placeholder="¿En qué puedo ayudarte?" required rows={5} />
        </div>
        <button ref={submitRef} type="submit" class="contact-submit" aria-disabled={sending || undefined}>
          <span>{sending ? "Enviando…" : "Enviar Mensaje"}</span>
          <span class="material-symbols-outlined" aria-hidden="true">rocket_launch</span>
        </button>
        <p class="contact-error" role="alert">{error}</p>
        <div class="contact-meta"><span>Privacidad garantizada</span></div>
      </form>
      <ContactConfirmation dialogRef={dialogRef} onClose={() => submitRef.current?.focus()} />
    </>
  );
}
