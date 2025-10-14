import { TimerButton } from "./timer-button";
import grainImg from "../../assets/images/grain-slow.png";
import { CircleMinus, CircleX } from "lucide-react";

export const Timer = ({
  hours,
  minutes,
  seconds,
  on1hClicked,
  on5mClicked,
  on1mClicked,
  on5sClicked,
  onCustomClicked,
  onStartClicked,
  onStartLongClicked,
  onResetClicked,
  onWindowCloseClicked,
}: {
  hours: string;
  minutes: string;
  seconds: string;
  on1hClicked: () => void;
  on5mClicked: () => void;
  on1mClicked: () => void;
  on5sClicked: () => void;
  onCustomClicked: () => void;
  onResetClicked: () => void;
  onStartClicked: () => void;
  onStartLongClicked: () => void;
  onWindowCloseClicked: () => void;
}) => {
  return (
    <div className="w-[521px] h-[580px] rounded-[80px] bg-[#D9D9D9] p-[36px] border border-gray-400 relative no-drag">
      <div className="absolute top-2 w-[449px] flex justify-center">
        <div className="draggable text-center text-neutral-500 text-[14px]">| | | | | | | | | | | | | | | | | | | | | | | |</div>
      </div>
      <div className="absolute top-1.5 right-28" onClick={onWindowCloseClicked}>
        <CircleMinus className="text-neutral-500 hover:text-yellow-500"/>
      </div>
      <div className="absolute top-1.5 right-20" onClick={onWindowCloseClicked}>
        <CircleX className="text-neutral-500 hover:text-red-700"/>
      </div>
      {/* Grain - for plastic only */}
      <div
        className="absolute inset-0 opacity-[4%] pointer-events-none overflow-hidden rounded-[80px]"
        style={{
          backgroundImage: `url(${grainImg})`,
          backgroundPosition: "0 0",
          backgroundRepeat: "repeat",
          backgroundSize: "auto",
        }}
      />
      {/* Timer display */}
      <div className="relative w-[449px] h-[246px] rounded-[62px] bg-[#94AD80] border-2 border-[#4a5741]/25 shadow-[inset_0_4px_10px_rgba(100,120,80,0.7)] flex items-center justify-center">
        {/* Background LCD */}
        <div className="absolute flex items-baseline font-dseg7-classic font z-10 text-black/5">
          <Lcd hours={"88"} minutes={"88"} seconds={"88"} />
        </div>
        {/* Foreground LCD */}
        <div className="flex items-baseline font-dseg7-classic z-50 font-bold">
          <Lcd hours={hours} minutes={minutes} seconds={seconds} />
        </div>
      </div>
      {/* Buttons */}
      <div className="mt-[43px] space-y-[26px]">
        <div className="flex justify-between">
          <TimerButton label="1 H" onClick={on1hClicked} />
          <TimerButton label="5 M" onClick={on5mClicked} />
          <TimerButton label="1 M" onClick={on1mClicked} />
          <TimerButton label="5 S" onClick={on5sClicked} />
        </div>
        <div className="flex justify-between">
          <TimerButton label="CUSTOM" className="text-xl" onClick={onCustomClicked} />
          <TimerButton label="RESET" onClick={onResetClicked} className="text-xl" />
          <TimerButton label="ST/SP" onClick={onStartClicked} onLongClick={onStartLongClicked} wide />
        </div>
      </div>
    </div>
  );
};

const Lcd = ({ hours, minutes, seconds }: { hours: string; minutes: string; seconds: string }) => {
  return (
    <>
      <div className="text-8xl">{hours}</div>
      <div className=" text-3xl self-stretch flex items-center -ml-1 -mr-1">:</div>
      <div className="text-8xl">{minutes}</div>
      <div className="text-5xl">{seconds}</div>
    </>
  );
};

export const Blinker = ({ isOn, isUp }: { isOn: boolean; isUp: boolean }) => {
  const arrow = isUp ? "▲" : "▼";

  return (
    <>
      <div className="absolute top-35 left-100 text-xs z-10 opacity-5">{arrow}</div>
      <div className="absolute top-35 left-100 text-xs z-20">{isOn ? arrow : " "}</div>
    </>
  );
};
