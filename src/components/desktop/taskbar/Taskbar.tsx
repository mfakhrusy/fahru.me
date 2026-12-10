import { Flex } from "@chakra-ui/react";
import type { MouseEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { TaskbarAppMenu } from "@/components/desktop/taskbar/TaskbarAppMenu";
import { TaskbarAppMenuButton } from "@/components/desktop/taskbar/TaskbarAppMenuButton";
import { TaskbarAppSimpleClock } from "@/components/desktop/taskbar/TaskbarAppSimpleClock";
import { TaskbarTimeWidget } from "@/components/desktop/taskbar/TaskbarTimeWidget";
import { TaskbarWifiIcon } from "@/components/desktop/taskbar/TaskbarWifiIcon";
import height from "@/lib/height";
import zIndex from "@/lib/zIndex";
import type { RootState } from "@/store";
import { setTaskbarMenu } from "@/store/taskbar";

export function Taskbar() {
  const dispatch = useDispatch();
  const isMenuOpen = useSelector(
    (state: RootState) => state.taskbar.taskbarMenu !== undefined,
  );

  // Clicks on the bar's empty area close any open taskbar popup. Clicks on
  // the buttons themselves (target !== bar) toggle their own popups.
  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && isMenuOpen) {
      dispatch(setTaskbarMenu());
    }
  };

  return (
    <>
      <Flex
        h={height.taskbar}
        w="100%"
        bgColor="debian.500"
        color="white"
        borderBottom="1px solid rgba(0, 0, 0, 0.1)"
        zIndex={zIndex.taskbar}
        pos="relative"
        onClick={handleClick}
      >
        <TaskbarAppMenuButton />
        <TaskbarWifiIcon />
        <TaskbarAppSimpleClock />
      </Flex>
      <TaskbarAppMenu />
      <TaskbarTimeWidget />
    </>
  );
}
