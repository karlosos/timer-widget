import clsx from "clsx";
import styles from "./timer-button.module.css";
import useSound from "use-sound";

// import beepSfx from "../../assets/sounds/beep.ogg";
import pushDownSfx from "../../assets/sounds/push-down.ogg";
import releaseSfx from "../../assets/sounds/release.ogg";
import { useRef } from "react";

type TimerButtonProps = {
  label: string;
  onClick?: () => void;
  onLongClick?: () => void;
  className?: string;
  wide?: boolean;
};

export const TimerButton = ({ label, onClick, onLongClick, wide = false }: TimerButtonProps) => {
  const [playPushDown] = useSound(pushDownSfx);
  const [playRelease] = useSound(releaseSfx);
  // const [playBeep] = useSound(beepSfx);

  const { handleClick, handleMouseDown, handleMouseUp } = useShortAndLongButtonHandlers({ onClick, onLongClick });

  return (
    <button
      className={styles.pushable}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onMouseDownCapture={() => {
        playPushDown();
      }}
      onMouseUpCapture={() => playRelease()}
    >
      <span className={styles.shadow}></span>
      <span className={clsx(styles.edge, wide && styles.edgeWide)}></span>
      <span className={clsx(styles.front, wide && styles.frontWide)}>{label}</span>
    </button>
  );
};

/**
 * Handles short and long clicks for a button.
 * Long click needs 2 seconds of holding the button without releasing it.
 * Short click is an regular click. Mouse down and then mouse release.
 */
const useShortAndLongButtonHandlers = ({
  onClick,
  onLongClick,
}: {
  onClick?: () => void;
  onLongClick?: () => void;
}) => {
  const LONG_CLICK_DURATION = 2000;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);

  const handleClick = () => {
    if (!longPressTriggered.current) {
      if (onClick) onClick();
    }
    longPressTriggered.current = false;
  };

  const handleMouseDown = () => {
    timerRef.current = setTimeout(() => {
      if (onLongClick) onLongClick();
      longPressTriggered.current = true;
    }, LONG_CLICK_DURATION);
  };

  const handleMouseUp = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
  };

  return { handleClick, handleMouseDown, handleMouseUp };
};
