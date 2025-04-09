import Link from "next/link";
import styles from "./Footer.module.css";

const Footer = () => {
	return (
		<footer className={styles.footer}>
			<div className={styles.container}>
				<div className={styles.socialLinks}>
					<Link
						href="https://soundcloud.com/makeitfunny"
						target="_blank"
						rel="noopener noreferrer"
						title="SoundCloud"
					>
						SC
					</Link>
					<Link
						href="https://www.instagram.com/make.it.funny_"
						target="_blank"
						rel="noopener noreferrer"
						title="Instagram"
					>
						IG
					</Link>
					<Link
						href="https://www.youtube.com/@makeitfunnyy"
						target="_blank"
						rel="noopener noreferrer"
						title="YouTube"
					>
						YT
					</Link>
				</div>
				<p>
					&copy; {new Date().getFullYear()} Make It Funny. Todos los derechos
					reservados.
				</p>
			</div>
		</footer>
	);
};

export default Footer;
