import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { App } from "@/lib/apps/apps";

export type ModalState = "noModal" | "shutdownModal" | "rebootModal";

type State = {
  activeDesktopApp: App;
  focusedDesktopApp: App;
  modal: ModalState;
  isActiveAppFullScreen: boolean;
  currentTime: string; // ISO String
};

export type SetActiveDesktopAppAction = PayloadAction<App>;
export type SetFocusedDesktopAppAction = PayloadAction<App>;
export type SetModalAction = PayloadAction<ModalState>;
export type SetActiveAppFullScreen = PayloadAction<boolean>;
export type SetCurrentTime = PayloadAction<string>;

const initialState: State = {
  activeDesktopApp: "DesktopMainView",
  focusedDesktopApp: "DesktopMainView",
  modal: "noModal",
  isActiveAppFullScreen: false,
  currentTime: new Date().toISOString(),
};

const desktopSlice = createSlice({
  name: "desktop",
  initialState,
  reducers: {
    setActiveDesktopApp: (state, action: SetActiveDesktopAppAction) => {
      state.activeDesktopApp = action.payload;
    },
    setFocusedDesktopApp: (state, action: SetFocusedDesktopAppAction) => {
      state.focusedDesktopApp = action.payload;
    },
    setModal: (state, action: SetModalAction) => {
      state.modal = action.payload;
    },
    setActiveAppFullScreen: (state, action: SetActiveAppFullScreen) => {
      state.isActiveAppFullScreen = action.payload;
    },
    setCurrentTime: (state, action: SetCurrentTime) => {
      state.currentTime = action.payload;
    },
  },
});

export const {
  setActiveDesktopApp,
  setFocusedDesktopApp,
  setModal,
  setActiveAppFullScreen,
  setCurrentTime,
} = desktopSlice.actions;

export default desktopSlice.reducer;
