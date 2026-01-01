import { createSlice } from '@reduxjs/toolkit';

const stateSlice = createSlice({
  name: 'callInformation/state',
  initialState: false,
  reducers: {
    toggleCallInfoNotificationPanel: (state, action) => !state,
    openCallInfoNotificationPanel: (state, action) => true,
    closeCallInfoNotificationPanel: (state, action) => false,
  },
});

export const { toggleCallInfoNotificationPanel, openCallInfoNotificationPanel, closeCallInfoNotificationPanel } =
  stateSlice.actions;

export const selectCallNotificationPanelState = ({ callInformation }) => callInformation.state;

export default stateSlice.reducer;
