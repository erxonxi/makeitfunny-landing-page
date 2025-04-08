import Link from 'next/link';
import styles from './BioCard.module.css';

interface BioCardProps {
  content: string;
  showMoreLink?: boolean;
}

const BioCard = ({ content, showMoreLink = true }: BioCardProps) => {
  return (
    <div className={styles.bioCard}>
      <p>{content}</p>
      
      {showMoreLink && (
        <Link href="/bio" className={styles.linkMore}>
          Leer más sobre mí &rarr;
        </Link>
      )}
    </div>
  );
};

export default BioCard; 