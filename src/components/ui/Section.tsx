import { ReactNode } from "react";
import styles from "./Section.module.css";

interface SectionProps {
  id?: string;
  title: string;
  children: ReactNode;
  className?: string;
  altBg?: boolean;
}

const Section = ({
  id,
  title,
  children,
  className = "",
  altBg = false,
}: SectionProps) => {
  return (
    <section
      id={id}
      className={`${styles.section} ${altBg ? styles.altBg : ""} ${className}`}
    >
      <div className={styles.container}>
        <h2 className={styles.title}>{title}</h2>
        {children}
      </div>
    </section>
  );
};

export default Section;
