import Link from "next/link";
import { ReactNode } from "react";
import styles from "./Button.module.css";

interface ButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  size?: "small" | "medium" | "large";
  target?: "_blank" | "_self";
  rel?: string;
  className?: string;
  type?: "button" | "submit" | "reset";
}

const Button = ({
  children,
  href,
  onClick,
  variant = "primary",
  size = "medium",
  target,
  rel,
  className = "",
}: ButtonProps) => {
  const buttonClass = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={buttonClass} target={target} rel={rel}>
        {children}
      </Link>
    );
  }

  return (
    <button className={buttonClass} onClick={onClick}>
      {children}
    </button>
  );
};

export default Button;
