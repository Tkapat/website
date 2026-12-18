import Image from "next/image";

export default function Photobox() {
  return (
    <div className="flex h-[12rem] w-[12rem] items-center justify-center overflow-hidden rounded-[50%] border-[1px] border-white/30 p-2">
      <Image
        src="/tirtha.svg"
        alt="Portrait placeholder"
        width={176}
        height={176}
        className="h-[11rem] w-[11rem] rounded-[50%] object-cover"
      />
    </div>
  );
}
