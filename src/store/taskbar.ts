import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type TaskbarMenu = "AppMenu" | "TimeWidget" | "WifiIcon";

export type TaskbarState = {
  taskbarMenu?: TaskbarMenu;
};

/** Omit the payload (`setTaskbarMenu()`) to close any open taskbar menu. */
export type SetTaskbarMenuAction = PayloadAction<TaskbarMenu | undefined>;

const initialState: TaskbarState = {
  taskbarMenu: undefined,
};

const taskbarSlice = createSlice({
  name: "taskbar",
  initialState,
  reducers: {
    setTaskbarMenu: (state, action: SetTaskbarMenuAction) => {
      state.taskbarMenu = action.payload;
    },
  },
});

export const { setTaskbarMenu } = taskbarSlice.actions;

export default taskbarSlice.reducer;
