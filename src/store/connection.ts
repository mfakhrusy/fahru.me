import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type State = {
  serverReachable: boolean;
};

export type SetServerReachableAction = PayloadAction<boolean>;

const initialState: State = {
  serverReachable: true,
};

const connectionSlice = createSlice({
  name: "connection",
  initialState,
  reducers: {
    setServerReachable: (state, action: SetServerReachableAction) => {
      state.serverReachable = action.payload;
    },
  },
});

export const { setServerReachable } = connectionSlice.actions;

export default connectionSlice.reducer;
