import { Metadata } from "next";

import Section from "@/components/ui/Section";
import ContactForm from "@/components/ui/ContactForm";
import { ContactsService } from "@/services/contacts.service";

export const metadata: Metadata = {
	title: "Make It Funny | Contacto",
	description: "Contacta con Make It Funny para cualquier pregunta o propuesta",
};

export default function Contact() {
	async function onSubmit(formData: FormData) {
		"use server";

		const name = formData.get("name");
		const email = formData.get("email");
		const message = formData.get("message");

		await ContactsService.createContact({
			name: name as string,
			email: email as string,
			message: message as string,
		});
	}

	return (
		<>
			<Section id="contact" title="Contacto">
				<div style={{ marginBottom: "var(--spacing-lg)" }}>
					<p style={{ fontSize: "1.2rem", color: "#888" }}>
						¿Tienes alguna pregunta o propuesta? ¡Escríbeme!
					</p>
				</div>

				<ContactForm onSubmit={onSubmit} />
			</Section>
		</>
	);
}
