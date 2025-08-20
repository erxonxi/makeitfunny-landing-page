import {
  IconBrandAppleFilled,
  IconBrandSpotifyFilled,
  IconBrandYoutubeFilled,
} from "@tabler/icons-react";
import Link from "next/link";
import Image from "next/image";
import IconButton from "./IconButton";

import styles from "./MusicPlayer.module.css";

interface MusicPlayerProps {
  track: {
    title: string;
    image?: string;
    platforms?: {
      spotify?: string;
      youtube?: string;
      appleMusic?: string;
      beatport?: string;
      soundcloud?: string;
    };
  };
  showMoreLink?: boolean;
}

const MusicPlayer = ({ track, showMoreLink = true }: MusicPlayerProps) => {
  const hasImage = track.image;

  return (
    <div
      className={`${styles.musicPlayer} ${!hasImage ? styles.musicPlayerNoImage : ""}`}
    >
      {/* Contenido principal con imagen y detalles */}
      <div className={styles.mainContent}>
        {/* Imagen del track */}
        {track.image && (
          <div className={styles.imageContainer}>
            <div className={styles.imageWrapper}>
              <Image
                src={track.image}
                alt={track.title}
                width={200}
                height={200}
                className={styles.trackImage}
                priority
                sizes="(max-width: 768px) 180px, 200px"
              />
            </div>
          </div>
        )}

        {/* Información del track */}
        <div className={styles.trackInfo}>
          <h3 className={styles.trackTitle}>{track.title}</h3>

          {track.platforms && (
            <div className={styles.platformsSection}>
              <span className={styles.platformsLabel}>Escuchar en:</span>
              <div className={styles.platformLinks}>
                {track.platforms.spotify && (
                  <IconButton
                    href={track.platforms.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Spotify"
                    icon={<IconBrandSpotifyFilled />}
                  />
                )}
                {track.platforms.youtube && (
                  <IconButton
                    href={track.platforms.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="YouTube"
                    icon={<IconBrandYoutubeFilled />}
                  />
                )}
                {track.platforms.appleMusic && (
                  <IconButton
                    href={track.platforms.appleMusic}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Apple Music"
                    icon={<IconBrandAppleFilled />}
                  />
                )}
                {track.platforms.beatport && (
                  <IconButton
                    href={track.platforms.beatport}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Beatport"
                    icon={
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        role="img"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="currentColor"
                      >
                        <path d="M14.668 24c-3.857 0-6.935-3.039-6.935-6.974a6.98 6.98 0 0 1 1.812-4.714l-4.714 4.714-2.474-2.474 5.319-5.26c.72-.72 1.09-1.656 1.09-2.688V0h3.487v6.604c0 2.026-.72 3.74-2.123 5.143l-.156.156a6.945 6.945 0 0 1 4.694-1.812c3.955 0 6.975 3.136 6.975 6.935A6.943 6.943 0 0 1 14.668 24zm0-10.714c-2.123 0-3.779 1.753-3.779 3.74 0 2.045 1.675 3.78 3.78 3.78a3.804 3.804 0 0 0 3.818-3.78c0-2.065-1.715-3.74-3.819-3.74z" />
                      </svg>
                    }
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Player de SoundCloud */}
      <div className={styles.playerWrapper}>
        {track.platforms?.soundcloud && (
          <iframe
            width="100%"
            height="20"
            scrolling="no"
            frameBorder="no"
            allow="autoplay"
            src={`https://w.soundcloud.com/player/?url=${track.platforms.soundcloud}&color=%23ff5500&inverse=false&auto_play=false&show_user=true`}
          />
        )}
      </div>

      {/* Footer con enlace "Ver más" */}
      {showMoreLink && (
        <div className={styles.footerSection}>
          <Link href="/music" className={styles.linkMore}>
            Ver toda la música &rarr;
          </Link>
        </div>
      )}
    </div>
  );
};

export default MusicPlayer;
