import { Flex } from "@chakra-ui/react";
import type { BackgroundProps } from "@chakra-ui/react";
import { type PropsWithChildren, useCallback } from "react";
import { useDispatch } from "react-redux";
import { AppDesktopLayoutContent } from "@/components/desktop/apps/layout/AppDesktopLayoutContent";
import height from "@/lib/height";
import zIndex from "@/lib/zIndex";
import {
  SetActiveAppFullScreen,
  setActiveAppFullScreen,
} from "@/store/desktop";

type AppDesktopLayoutFullscreenProps = {
  title: string;
  bgColor?: BackgroundProps["bgColor"];
  onClose: () => void;
  noPadding?: boolean;
};

export function AppDesktopLayoutFullscreen({
  children,
  bgColor,
  title,
  onClose,
  noPadding = false,
}: PropsWithChildren<AppDesktopLayoutFullscreenProps>) {
  const dispatch = useDispatch();

  const setFullScreen = useCallback<(args: boolean) => SetActiveAppFullScreen>(
    (payload) => dispatch(setActiveAppFullScreen(payload)),
    [dispatch],
  );

  return (
    <Flex
      pos="fixed"
      top={height.taskbar}
      bottom="0"
      left="0"
      right="0"
      zIndex={zIndex.fullScreenAppWindow}
    >
      <AppDesktopLayoutContent
        isFullScreen
        title={title}
        bgColor={bgColor}
        noPadding={noPadding}
        onClickClose={onClose}
        onClickFullscreen={setFullScreen}
      >
        {children}
      </AppDesktopLayoutContent>
    </Flex>
  );
}
