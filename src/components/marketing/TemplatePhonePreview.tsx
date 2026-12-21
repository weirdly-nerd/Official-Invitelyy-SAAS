"use client";

interface Props {
  previewUrl?: string;
  templateName: string;
}

export default function TemplatePhonePreview({ previewUrl, templateName }: Props) {
  return (
    <div className="relative ml-auto mr-0 w-[300px] sm:w-[330px] lg:mr-[-20px]">
      {/* Silent/mute switch — left side */}
      <div className="absolute -left-[2.5px] top-[85px] z-20 h-[16px] w-[2.5px] rounded-l-[1.5px] bg-[#8a7b6e]" />
      {/* Volume buttons — left side */}
      <div className="absolute -left-[2.5px] top-[120px] z-20 h-[38px] w-[2.5px] rounded-l-[1.5px] bg-[#8a7b6e]" />
      <div className="absolute -left-[2.5px] top-[168px] z-20 h-[38px] w-[2.5px] rounded-l-[1.5px] bg-[#8a7b6e]" />

      {/* Power button — right side */}
      <div className="absolute -right-[2.5px] top-[140px] z-20 h-[52px] w-[2.5px] rounded-r-[1.5px] bg-[#8a7b6e]" />

      {/* Outer frame — brownish titanium border */}
      <div className="relative rounded-[48px] bg-gradient-to-b from-[#c4b09a] via-[#a8947e] to-[#8a7b6e] p-[2px] shadow-[0_50px_100px_-30px_rgba(0,0,0,.5),0_20px_40px_-20px_rgba(0,0,0,.3)]">
        {/* Inner frame — thin dark border */}
        <div className="relative rounded-[46px] bg-[#1c1c1e] p-[4px]">
          {/* Dynamic Island */}
          <div className="absolute left-1/2 top-[8px] z-20 h-[22px] w-[80px] -translate-x-1/2 rounded-full bg-[#1c1c1e]" />

          {/* Screen */}
          <div className="relative h-[620px] w-full overflow-hidden rounded-[42px] bg-black sm:h-[670px]">
            {previewUrl ? (
              <iframe
                src={previewUrl}
                title={`${templateName} live preview`}
                className="h-full w-full border-0"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#FAF4EE] to-[#F3DDE4] px-6 text-center">
                <span className="font-marcellus text-lg text-ink">Coming soon</span>
                <p className="font-jost text-[12.5px] text-ink/60">
                  This template&apos;s live preview is being finished and will be ready shortly.
                </p>
              </div>
            )}
          </div>

          {/* Home indicator */}
          <div className="mx-auto mt-[4px] h-[4px] w-[90px] rounded-full bg-[#3a3a3c]" />
        </div>
      </div>
    </div>
  );
}
