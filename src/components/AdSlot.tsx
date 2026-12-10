import React from "react";

interface AdSlotProps {
  id: string;
}

/**
 * Renders nothing by default and only shows a dashed "Ad" placeholder
 * when the URL has `?ads=preview`. No ad network code.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ id }) => {
  const showPreview =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("ads") === "preview";

  if (!showPreview) {
    return null;
  }

  return (
    <div
      data-ad-slot={id}
      className="my-4 w-full border-2 border-dashed border-[#8B6F4E] bg-[#2B1C12] px-4 py-5 text-center text-xs text-[#D4C5A9]"
    >
      Ad ({id})
    </div>
  );
};
