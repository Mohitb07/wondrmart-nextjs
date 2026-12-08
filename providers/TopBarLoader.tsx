"use client";

import { AppProgressBar as ProgressBar } from "next-nprogress-bar";
import { BRAND_COLORS } from "@/constants/theme";

const TopLoaderProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      {children}
      <ProgressBar
        height="4px"
        color={BRAND_COLORS.brandLight}
        options={{ showSpinner: false }}
        shallowRouting
      />
    </>
  );
};

export default TopLoaderProvider;
