import Link from "next/link";
import styles from "./Footer.module.css";
import {
	IconBrandInstagram,
	IconBrandSoundcloud,
	IconBrandYoutube,
} from "@tabler/icons-react";

const Footer = () => {
	return (
		<footer className={styles.footer}>
			<div className={styles.container}>
				<div className={styles.footerContent}>
					<div className={styles.socialSection}>
						<h3 className={styles.sectionTitle}>Sígueme en redes sociales</h3>
						<div className={styles.socialLinks}>
							<Link
								href="https://soundcloud.com/makeitfunny"
								target="_blank"
								rel="noopener noreferrer"
								title="SoundCloud"
							>
								<IconBrandSoundcloud />
							</Link>
							<Link
								href="https://www.instagram.com/make.it.funny_"
								target="_blank"
								rel="noopener noreferrer"
								title="Instagram"
							>
								<IconBrandInstagram />
							</Link>
							<Link
								href="https://www.youtube.com/@makeitfunnyy"
								target="_blank"
								rel="noopener noreferrer"
								title="YouTube"
							>
								<IconBrandYoutube />
							</Link>
						</div>
					</div>
				</div>
				<div className={styles.copyright}>
					<p>
						&copy; {new Date().getFullYear()} Make It Funny. Todos los derechos
						reservados.
					</p>
				</div>
			</div>
		</footer>
	);
};

export default Footer;
