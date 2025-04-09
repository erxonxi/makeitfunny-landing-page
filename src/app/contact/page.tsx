import Section from "@/components/ui/Section";
import ContactForm from "@/components/ui/ContactForm";

export default function Contact() {
  return (
    <>
      <Section id="contact" title="Contacto">
        <div style={{ marginBottom: "var(--spacing-lg)" }}>
          <p style={{ fontSize: "1.2rem", color: "#888" }}>
            ¿Tienes alguna pregunta o propuesta? ¡Escríbeme!
          </p>
        </div>
        <ContactForm />
      </Section>
    </>
  );
}
