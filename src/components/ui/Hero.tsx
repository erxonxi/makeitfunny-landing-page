import Image from "next/image";
import Button from "./Button";
import styles from "./Hero.module.css";

const Hero = () => {
  return (
    <section className={styles.hero}>
      <div className={styles.heroContent}>
        <div className={styles.heroImage}>
          <Image
            src="/images/icon.webp"
            alt="Make It Funny"
            width={180}
            height={180}
            className={styles.icon}
          />
        </div>
        <h1>Make It Funny</h1>
        <h2>El lado divertido del ruido</h2>

        <p className={styles.tagline}>Hagas lo que hagas, hazlo divertido.</p>
        <Button
          href="https://soundcloud.com/makeitfunny"
          target="_blank"
          rel="noopener noreferrer"
          variant="primary"
          size="large"
          className={styles.ctaButton}
        >
          Escucha Ahora
        </Button>
      </div>
    </section>
  );
};

export default Hero;
