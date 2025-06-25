import { TimerButton } from "./timer-button";

export const Timer = ({
  hours,
  minutes,
  seconds,
  onStartClicked,
  onResetClicked,
  on5mClicked,
}: {
  hours: string;
  minutes: string;
  seconds: string;
  on5mClicked: () => void;
  onResetClicked: () => void;
  onStartClicked: () => void;
}) => {
  return (
    <div className="w-[521px] h-[580px] rounded-[80px] bg-[#D9D9D9] shadow-2xl p-[36px]">
      {/* Timer display */}
      <div className="relative w-[449px] h-[246px] rounded-[62px] bg-[#94AD80] shadow-[inset_0_4px_10px_rgba(100,120,80,0.7)] flex items-center justify-center">
        {/* Background LCD */}
        <div className="absolute flex items-baseline font-dseg7-classic font-bold z-10 text-black/10">
          {/* Big time */}
          <div className="text-8xl w-[154px] text-right">88</div>
          <div className=" text-8xl self-stretch flex items-center -ml-1 -mr-1">:</div>
          <div className="text-8xl w-[154px]">88</div>
          {/* Small time */}
          <div className="text-3xl">88</div>
        </div>
        {/* Foreground LCD */}
        <div className="flex items-baseline font-dseg7-classic font-bold z-50">
          {/* Big time */}
          <div className="text-8xl w-[154px] text-right">{hours}</div>
          <div className=" text-8xl self-stretch flex items-center -ml-1 -mr-1">:</div>
          <div className="text-8xl w-[154px]">{minutes}</div>
          {/* Small time */}
          <div className="text-3xl">{seconds}</div>
        </div>
      </div>
      {/* Buttons */}
      <div className="mt-[43px] space-y-[26px]">
        <div className="flex justify-between">
          <TimerButton label="1 H" />
          <TimerButton label="5 M" onClick={on5mClicked} />
          <TimerButton label="1 M" />
          <TimerButton label="5 S" />
        </div>
        <div className="flex justify-between">
          <TimerButton label="CUSTOM" className="text-xl" />
          <TimerButton label="RESET" onClick={onResetClicked} className="text-xl" />
          <TimerButton label="ST/SP" onClick={onStartClicked} wide />
        </div>
      </div>
    </div>
  );
};
