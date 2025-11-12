import { Blinker, Timer } from "./ui/timer";
import { useStopwatch } from "./hooks/useStopwatch";
import { useClockValues } from "./hooks/useClock";
import { useCountdown } from "./hooks/useCountdown";
import { useState } from "react";

import alarmSfx from "../assets/sounds/alarm.ogg";
import useSound from "use-sound";
import { Circles } from "./ui/circles";
import { useSessions } from "./hooks/useSessions";

type Modes = "stopwatch" | "countdown" | "clock";

export function App() {
  const [mode, setMode] = useState<Modes>("stopwatch");
  const [playAlarm] = useSound(alarmSfx);

  const { todaySessions, addSession } = useSessions();

  // TODO: consider moving playBeep to useCountdown hook
  //       where there will implemented more effects
  //       to handle countdown finished, like
  //       changing blinking, etc.
  const handleCountdownFinished = (initialCountdown: { hours: number; minutes: number; seconds: number }) => {
    setMode("stopwatch");
    playAlarm();
    const MINIMUM_MINUTES_FOR_SESSION = 15;
    if (initialCountdown.minutes > MINIMUM_MINUTES_FOR_SESSION || initialCountdown.hours > 1) {
      addSession(initialCountdown);
    }
  };

  const {
    clock: stopwatchClock,
    toggleStopwatch,
    resetTimer: resetStopwatch,
    blink: blinkerStopwatch,
  } = useStopwatch();
  const { clock: clockClock } = useClockValues();
  const {
    clock: countdownClock,
    toggleCountdown,
    resetTimer: resetCountdown,
    changeTime,
    blink: blinkerCountdown,
  } = useCountdown({ onCountdownFinished: handleCountdownFinished });
  const isCountdownEmpty =
    countdownClock.hours === "!0" && countdownClock.minutes === "00" && countdownClock.seconds === "00";

  let clock = clockClock;
  if (mode === "countdown") {
    clock = countdownClock;
  }
  if (mode === "stopwatch") {
    clock = stopwatchClock;
  }

  const handleReset = () => {
    if (mode === "countdown") {
      resetCountdown();
      setMode("stopwatch");
    }
    if (mode === "stopwatch") {
      resetStopwatch();
    }
  };

  const handleStartStop = () => {
    if (mode === "countdown") {
      if (clock.hours == "00" && clock.minutes == "00" && clock.seconds == "00") {
        setMode("stopwatch");
        toggleStopwatch();
      } else {
        toggleCountdown();
      }
    }
    if (mode === "stopwatch") {
      toggleStopwatch();
    }
  };

  const handleChangeTime = ({
    hours = 0,
    minutes = 0,
    seconds = 0,
  }: {
    hours?: number;
    minutes?: number;
    seconds?: number;
  }) => {
    if (mode === "countdown") {
      changeTime({ hours, minutes, seconds });
    }

    if (mode === "stopwatch") {
      if (clock.hours == "!0" && clock.minutes == "00" && clock.seconds == "00") {
        setMode("countdown");
        changeTime({ hours, minutes, seconds });
      }
    }
  };

  return (
    <div className="w-[313px] h-[348px] overflow-hidden">
      <div className="scale-[60%] relative  origin-top-left select-none">
        <Timer
          hours={clock.hours}
          minutes={clock.minutes}
          seconds={clock.seconds}
          onStartClicked={handleStartStop}
          onResetClicked={handleReset}
          onCustomClicked={() => {
            if (mode === "clock") {
              setMode("countdown");
            }
            if (mode === "stopwatch") {
              setMode("clock");
            }
            if (mode === "countdown") {
              setMode("clock");
            }
          }}
          on1hClicked={() => handleChangeTime({ hours: 1 })}
          on5mClicked={() => handleChangeTime({ minutes: 5 })}
          on1mClicked={() => handleChangeTime({ minutes: 1 })}
          on5sClicked={() => handleChangeTime({ seconds: 5 })}
          onStartLongClicked={() => {
            setMode((prev) => (prev === "clock" ? (isCountdownEmpty ? "stopwatch" : "countdown") : "clock"));
          }}
          onWindowCloseClicked={() => undefined}
        />
        <Blinker
          isOn={mode === "clock" ? false : mode === "countdown" ? blinkerCountdown : blinkerStopwatch}
          isUp={mode === "stopwatch"}
        />
        <Circles finished={todaySessions.length} />
      </div>
    </div>
  );
}
