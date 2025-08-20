import Link from "next/link";
import { ReactNode } from "react";
import styles from "./IconButton.module.css";

interface IconButtonProps {
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
  title?: string;
  target?: "_blank" | "_self";
  rel?: string;
  className?: string;
}

const IconButton = ({
  icon,
  href,
  onClick,
  title,
  target,
  rel,
  className = "",
}: IconButtonProps) => {
  const buttonClass = `${styles.iconButton} ${className}`;

  if (href) {
    return (
      <Link
        href={href}
        className={buttonClass}
        target={target}
        rel={rel}
        title={title}
      >
        {icon}
      </Link>
    );
  }

  return (
    <button className={buttonClass} onClick={onClick} title={title}>
      {icon}
    </button>
  );
};

export default IconButton;
