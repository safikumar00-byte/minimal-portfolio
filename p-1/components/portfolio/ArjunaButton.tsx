import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from "react";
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
  const hoverLabelRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number | null>(null);
  const [state, setState] = useState<"default" | "start" | "end">("default");
  const [endOffset, setEndOffset] = useState(-82);

  useEffect(() => {
    const measure = () => {
      const width = hoverLabelRef.current?.getBoundingClientRect().width ?? 130;
      setEndOffset(-(74 + 8 + width) / 2);
    };
    measure();
    void document.fonts?.ready.then(measure);
  }, [label]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const activate = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setState("start");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setState("end");
      return;
    }
    timerRef.current = window.setTimeout(() => setState("end"), 500);
  };

  const deactivate = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setState("default");
  };

  const handlePointerEnter = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "touch") activate();
  };

  const handleFocus = (event: FocusEvent<HTMLAnchorElement>) => {
    if (event.currentTarget.matches(":focus-visible")) activate();
  };

  return (
    <a
      href={href}
      className={`arjuna-button ${className}`}
      aria-label={label}
      data-cursor="Let's talk"
      data-state={state}
      style={
        {
          "--arjuna-end-offset": `${endOffset}px`,
        } as CSSProperties
      }
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={deactivate}
      onPointerCancel={deactivate}
      onFocus={handleFocus}
      onBlur={deactivate}
    >
      <span className="arjuna-button__bg" aria-hidden="true" />
      <span className="arjuna-button__mask" aria-hidden="true">
        <span className="arjuna-button__label">{label}</span>
      </span>
      <span className="arjuna-button__overlay" aria-hidden="true">
        <span className="arjuna-button__circle arjuna-button__avatar">SK</span>
        <span className="arjuna-button__circle arjuna-button__you">YOU</span>
        <span className="arjuna-button__plus">+</span>
        <span ref={hoverLabelRef} className="arjuna-button__hover-label">
          <span>LET&apos;S&nbsp;</span>
          <span>TALK!&nbsp;</span>
        </span>
      </span>
    </a>
  );
}
