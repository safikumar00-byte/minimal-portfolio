import type { CSSProperties } from "react";
import "./ArjunaButton.css";

type ArjunaButtonProps = {
  href: string;
  label?: string;
  className?: string;
  external?: boolean;
};

export default function ArjunaButton({
  href,
  label = "BOOK A CALL",
  className = "",
  external = false,
}: ArjunaButtonProps) {
  return (
    <a
      href={href}
      className={`arjuna-button ${className}`}
      aria-label={label}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      style={{ "--arjuna-label": `"${label}"` } as CSSProperties}
    >
      <span className="arjuna-button__bg" aria-hidden="true" />
      <span className="arjuna-button__mask" aria-hidden="true">
        <span className="arjuna-button__label">{label}</span>
      </span>
      <span className="arjuna-button__overlay" aria-hidden="true">
        <span className="arjuna-button__circle arjuna-button__avatar">SK</span>
        <span className="arjuna-button__circle arjuna-button__you">YOU</span>
        <span className="arjuna-button__plus">+</span>
        <span className="arjuna-button__hover-label">
          <span>LET&apos;S&nbsp;</span>
          <span>TALK!&nbsp;</span>
        </span>
      </span>
    </a>
  );
}
