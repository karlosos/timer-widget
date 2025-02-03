import { Timer } from "./ui/timer";
import { useClockValues } from "./hooks/useClockValues";

export function App() {
  const { clock } = useClockValues();

  return (
    <div className="scale-50">
      <Timer
        hours={clock.hours}
        minutes={clock.minutes}
        seconds={clock.seconds}
      />
    </div>
  );
}
