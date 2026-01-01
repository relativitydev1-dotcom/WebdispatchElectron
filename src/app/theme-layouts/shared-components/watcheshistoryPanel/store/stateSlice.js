import { createSlice } from '@reduxjs/toolkit';

const stateSlice = createSlice({
    name: 'watchHistoryPanel/state',
    initialState: false,
    reducers: {
        toggleWatchHistoryPanel: (state, action) => !state,
        openWatchHistoryPanel: (state, action) => true,
        closeWatchHistoryPanel: (state, action) => false,
    },
});

export const { toggleWatchHistoryPanel, openWatchHistoryPanel, closeWatchHistoryPanel } =
    stateSlice.actions;

export const selectWatchHistoryPanelState = ({ watchHistoryPanel }) => watchHistoryPanel.state;

export default stateSlice.reducer;