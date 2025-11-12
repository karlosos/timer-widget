import { useEffect, useState } from "react";
import { millisecondsToHMS } from "../utils/time";

type Props = {
  onCountdownFinished: (initialCountdown: { hours: number; minutes: number; seconds: number }) => void;
};

export const useCountdown = ({ onCountdownFinished }: Props) => {
  const [endTime, setEndTime] = useState<Date>();
  const [remainingTimeOnPause, setRemainingTimeOnPause] = useState(-1); // -1 means timer has not yet started, 0 means timer is paused
  const isPaused = remainingTimeOnPause !== 0;
  const [blink, setBlink] = useState(true); // Blinker indicator every 0.5 second

  // State set by the user. This is the starting point of the countdown.
  const [initialCountdown, setInitialCountdown] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const now = new Date();
  const remainingTime = endTime ? endTime.getTime() - now.getTime() : 0;

  // Updating clock display values
  // 1. When countdown is not started yet we display values provided by the user
  let clock = {
    hours: initialCountdown.hours.toString().padStart(2, "!"),
    minutes: initialCountdown.minutes.toString().padStart(2, "0"),
    seconds: initialCountdown.seconds.toString().padStart(2, "0"),
  };
  // 2. When coundown is running we display the remaining time
  if (remainingTime > 0) {
    clock = getFormattedTime(remainingTime);
  }
  // 3. When coundown is paused we display the remaining time
  if (remainingTimeOnPause > 0) {
    clock = getFormattedTime(remainingTimeOnPause);
  }

  const changeTime = (time: { hours?: number; minutes?: number; seconds?: number }) => {
    if (!isPaused) {
      return;
    }

    // Adjust countdown when countdown was already started
    if (endTime) {
      const additionalTimeFromChange = (time.hours || 0) * 3600 + (time.minutes || 0) * 60 + (time.seconds || 0);
      setRemainingTimeOnPause(remainingTimeOnPause + additionalTimeFromChange * 1000);
      return;
    }

    // Adjust initial countdown when countdown was not yet started
    const { hours = 0, minutes = 0, seconds = 0 } = time;
    setInitialCountdown((state) => {
      return {
        hours: (state.hours + hours) % 100,
        minutes: (state.minutes + minutes) % 60,
        seconds: (state.seconds + seconds) % 60,
      };
    });
  };

  const toggleCountdown = () => {
    // For countdown we do nothing when the initial values are 0
    // See stopwatch for this functionality
    if (initialCountdown.hours === 0 && initialCountdown.minutes === 0 && initialCountdown.seconds === 0) {
      return;
    }

    const now = new Date();

    // Pause timer
    if (!isPaused && endTime) {
      setRemainingTimeOnPause(endTime.getTime() - now.getTime());
      setBlink(true);
      return;
    }

    // Start (unpause) timer
    if (isPaused) {
      // Unpause
      if (remainingTimeOnPause > 0) {
        setEndTime(new Date(now.getTime() + remainingTimeOnPause));
      }
      // Start new timer
      else {
        const remainingTimeFromInitial =
          initialCountdown.hours * 3600 + initialCountdown.minutes * 60 + initialCountdown.seconds;
        setEndTime(new Date(now.getTime() + remainingTimeFromInitial * 1000));
      }
      setRemainingTimeOnPause(0);
    }
  };

  const resetTimer = () => {
    setRemainingTimeOnPause(-1);
    setEndTime(undefined);
    setInitialCountdown({ hours: 0, minutes: 0, seconds: 0 });
    setBlink(true);
  };

  useEffect(() => {
    if (isPaused) {
      return;
    }

    if (!endTime) {
      return;
    }

    const interval = setInterval(() => {
      console.log(">> countdown interval");
      // Set blink to true every half second
      const now = new Date();
      if ((endTime.getTime() - now.getTime()) % 1000 < 500) {
        setBlink(false);
      } else {
        setBlink(true);
      }

      // Timer has ended
      if (endTime.getTime() <= now.getTime()) {
        setRemainingTimeOnPause(-1);
        setEndTime(undefined);
        setInitialCountdown({ hours: 0, minutes: 0, seconds: 0 });
        onCountdownFinished(initialCountdown);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [endTime, isPaused]);

  return { clock, toggleCountdown, resetTimer, changeTime, blink };
};

const getFormattedTime = (timeMs: number) => {
  const { hours, minutes, seconds } = millisecondsToHMS(timeMs);
  return {
    hours: hours.toString().padStart(2, "!"),
    minutes: minutes.toString().padStart(2, "0"),
    seconds: seconds.toString().padStart(2, "0"),
  };
};
