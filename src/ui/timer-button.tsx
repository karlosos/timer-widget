import clsx from "clsx";
import styles from "./timer-button.module.css";

type TimerButtonProps = {
  label: string;
  onClick?: () => void;
  className?: string;
  wide?: boolean;
};

export const TimerButton = ({ label, onClick, wide = false }: TimerButtonProps) => {
  return (
    <button className={styles.pushable} onClick={onClick}>
      <span className={styles.shadow}></span>
      <span className={clsx(styles.edge, wide && styles.edgeWide)}></span>
      <span className={clsx(styles.front, wide && styles.frontWide)}>{label}</span>
    </button>
  );
};
