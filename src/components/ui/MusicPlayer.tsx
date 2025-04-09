import Link from "next/link";
import styles from "./MusicPlayer.module.css";

interface MusicPlayerProps {
  track: { title: string; link: string };
  showMoreLink?: boolean;
}

const MusicPlayer = ({ track, showMoreLink = true }: MusicPlayerProps) => {
  return (
    <div className={styles.musicPlayer}>
      <iframe
        width="100%"
        height="166"
        scrolling="no"
        frameBorder="no"
        allow="autoplay"
        src={`https://w.soundcloud.com/player/?url=${track.link}&color=%23ff5500&inverse=false&auto_play=false&show_user=true`}
      />

      {showMoreLink && (
        <Link href="/musica" className={styles.linkMore}>
          Ver toda la música &rarr;
        </Link>
      )}
    </div>
  );
};

export default MusicPlayer;
