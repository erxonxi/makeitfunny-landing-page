"use client";

import Button from "./Button";
import styles from "./ContactForm.module.css";

const ContactForm = ({
	onSubmit,
}: {
	onSubmit: (formData: FormData) => Promise<void>;
}) => {
	return (
		<form className={styles.form} action={onSubmit}>
			<div className={styles.formGroup}>
				<input
					type="text"
					name="name"
					placeholder="Nombre"
					required
					className={styles.input}
				/>
			</div>

			<div className={styles.formGroup}>
				<input
					type="email"
					name="email"
					placeholder="Email"
					required
					className={styles.input}
				/>
			</div>

			<div className={styles.formGroup}>
				<textarea
					name="message"
					placeholder="Mensaje"
					required
					className={styles.textarea}
				/>
			</div>

			<Button 
				variant="primary" 
				size="large"
				className={styles.submitButton}
			>
				Enviar Mensaje
			</Button>
		</form>
	);
};

export default ContactForm;
