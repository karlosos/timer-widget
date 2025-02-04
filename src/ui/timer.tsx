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
      <div className="w-[449px] h-[246px] rounded-[62px] bg-[#94AD80] shadow-[inset_0_4px_10px_rgba(100,120,80,0.7)] flex items-center justify-center">
        <div className="flex items-baseline font-mono font-bold">
          {/* Big time */}
          <div className="text-9xl w-[154px] text-right">{hours}</div>
          <div className=" text-3xl self-stretch flex items-center -ml-1 -mr-1">:</div>
          <div className="text-9xl w-[154px]">{minutes}</div>
          {/* Small time */}
          <div className="text-3xl">{seconds}</div>
        </div>
      </div>
      {/* Buttons */}
      <div className="mt-[43px] space-y-[26px]">
        <div className="flex justify-between">
          <div className="h-[93px] w-[93px] bg-[#C3C3C3] rounded-full flex items-center justify-center text-2xl text-neutral-700">
            1 H
          </div>
          <div
            className="h-[93px] w-[93px] bg-[#C3C3C3] rounded-full flex items-center justify-center text-2xl text-neutral-700"
            onClick={on5mClicked}
          >
            5 M
          </div>
          <div className="h-[93px] w-[93px] bg-[#C3C3C3] rounded-full flex items-center justify-center text-2xl text-neutral-700">
            1 M
          </div>
          <div className="h-[93px] w-[93px] bg-[#C3C3C3] rounded-full flex items-center justify-center text-2xl text-neutral-700">
            5 S
          </div>
        </div>
        <div className="flex justify-between">
          <div className="h-[93px] w-[93px] bg-[#C3C3C3] rounded-full flex items-center justify-center text-xl text-neutral-700">
            CUSTOM
          </div>
          <div
            className="h-[93px] w-[93px] bg-[#C3C3C3] rounded-full flex items-center justify-center text-xl text-neutral-700"
            onClick={onResetClicked}
          >
            RESET
          </div>
          <div
            className="h-[93px] w-[211px] bg-[#F15918] rounded-full flex items-center justify-center text-2xl text-neutral-50 hover:bg-[#F15918]/90 hover:cursor-pointer select-none"
            onClick={onStartClicked}
          >
            ST/SP
          </div>
        </div>
      </div>
    </div>
  );
};
