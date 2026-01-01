import { createSlice } from '@reduxjs/toolkit';

const stateSlice = createSlice({
  name: 'notificationSocketPanel/state',
  initialState: false,
  reducers: {
    toggleNotificationSocketPanel: (state, action) => !state,
    openNotificationSocketPanel: (state, action) => true,
    closeNotificationSocketPanel: (state, action) => false,
  },
});

export const { toggleNotificationSocketPanel, openNotificationSocketPanel, closeNotificationSocketPanel } =
  stateSlice.actions;

export const selectNotificationSocketPanelState = ({ notificationSocketPanel }) => notificationSocketPanel.state;

export default stateSlice.reducer;
