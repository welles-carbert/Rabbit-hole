import React from "react";

interface AdSlotProps {
  id: string;
}

/**
 * Ad container kept >= 150px away from any interactive button.
 * Hidden by default until an ad network script is wired or `?ads=preview` is active.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ id }) => {
  const isPreview =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("ads") === "preview";

  if (!isPreview) {
    return null;
  }

  return (
    <div
      id={id}
      data-ad-slot={id}
      aria-label="Advertisement"
      className="mt-[168px] mx-auto w-full max-w-[320px] min-h-[50px] border-2 border-dashed border-[#8B6F4E] bg-[#2B1C12] px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider text-[#D4C5A9] flex items-center justify-center"
    >
      Ad Slot · {id}
    </div>
  );
};
