import clsx from "clsx";
import styles from "./timer-button.module.css";
import useSound from "use-sound";

// import beepSfx from "../../assets/sounds/beep.ogg";
import pushDownSfx from "../../assets/sounds/push-down.ogg";
import releaseSfx from "../../assets/sounds/release.ogg";

type TimerButtonProps = {
  label: string;
  onClick?: () => void;
  className?: string;
  wide?: boolean;
};

export const TimerButton = ({ label, onClick, wide = false }: TimerButtonProps) => {
  const [playPushDown] = useSound(pushDownSfx);
  const [playRelease] = useSound(releaseSfx);
  // const [playBeep] = useSound(beepSfx);

  return (
    <button
      className={styles.pushable}
      onClick={onClick}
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
