type TimerButtonProps = {
  label: string;
  onClick?: () => void;
  className?: string;
  wide?: boolean;
};

export const TimerButton = ({
  label,
  onClick,
  className = "",
  wide = false,
}: TimerButtonProps) => {
  const widthClass = wide ? "w-[211px]" : "w-[93px]";
  const baseClass =
    "h-[93px] bg-[#C3C3C3] rounded-full flex items-center justify-center text-neutral-700 hover:cursor-pointer select-none";

  const sizeClass = wide ? "text-2xl text-neutral-50 bg-[#F15918] hover:bg-[#F15918]/90" : "text-2xl";

  return (
    <div
      className={`${baseClass} ${widthClass} ${sizeClass} ${className}`}
      onClick={onClick}
    >
      {label}
    </div>
  );
};
