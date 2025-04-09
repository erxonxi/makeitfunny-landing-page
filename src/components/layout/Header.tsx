"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

import styles from "./Header.module.css";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActive = (path: string) => {
    return path === pathname;
  };

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <Link href="/">MAKE IT FUNNY</Link>
        </div>

        <button
          className={`${styles.menuButton} ${isMenuOpen ? styles.open : ""}`}
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`${styles.nav} ${isMenuOpen ? styles.open : ""}`}>
          <ul>
            <li>
              <Link
                href="/"
                className={isActive("/") ? styles.active : ""}
                onClick={handleLinkClick}
              >
                Inicio
              </Link>
            </li>
            <li>
              <Link
                href="/music"
                className={isActive("/music") ? styles.active : ""}
                onClick={handleLinkClick}
              >
                Música
              </Link>
            </li>
            <li>
              <Link
                href="/bio"
                className={isActive("/bio") ? styles.active : ""}
                onClick={handleLinkClick}
              >
                Bio
              </Link>
            </li>
            <li>
              <Link
                href="/events"
                className={isActive("/events") ? styles.active : ""}
                onClick={handleLinkClick}
              >
                Eventos
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className={isActive("/contact") ? styles.active : ""}
                onClick={handleLinkClick}
              >
                Contacto
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
