import Image from "next/image";
import Button from "./Button";
import styles from "./PreSaveCard.module.css";
import { PreSaveTrack } from "@/interfaces/pre-save-tracks";

interface PreSaveCardProps {
  preSave: PreSaveTrack;
}

const PreSaveCard = ({ preSave }: PreSaveCardProps) => {
  return (
    <div className={styles.preSaveCard}>
      <div className={styles.imageSection}>
        <Image
          src={preSave.image}
          alt={preSave.title}
          width={200}
          height={200}
          className={styles.coverImage}
        />
      </div>

      <div className={styles.contentSection}>
        <h3 className={styles.trackTitle}>{preSave.title}</h3>
        <p className={styles.releaseDate}>
          Fecha de lanzamiento:{" "}
          {preSave.releaseDate.toLocaleDateString("es-ES", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <Button
          href={preSave.url}
          target="_blank"
          rel="noopener noreferrer"
          variant="primary"
          size="medium"
        >
          Hacer Pre-Save
        </Button>
      </div>
    </div>
  );
};

export default PreSaveCard;
