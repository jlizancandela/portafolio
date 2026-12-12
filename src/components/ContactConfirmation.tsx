import type { Ref } from "preact";

interface ContactConfirmationProps {
  dialogRef: Ref<HTMLDialogElement>;
  onClose: () => void;
}

export default function ContactConfirmation({ dialogRef, onClose }: ContactConfirmationProps) {
  return (
    <dialog
      ref={dialogRef}
      class="contact-confirmation"
      aria-labelledby="contact-confirmation-title"
      aria-describedby="contact-confirmation-message"
      onClose={onClose}
    >
      <h2 id="contact-confirmation-title">¡Gracias por escribirme!</h2>
      <p id="contact-confirmation-message">
        He recibido tu mensaje. Te responderé al correo que dejaste en el formulario.
      </p>
      <p class="contact-confirmation-signature">— Jorge</p>
      <form method="dialog">
        <button type="submit" class="btn-primary">Cerrar</button>
      </form>
    </dialog>
  );
}
