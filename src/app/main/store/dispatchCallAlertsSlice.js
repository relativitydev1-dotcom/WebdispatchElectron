import { createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { decrypt, encrypt } from 'src/app/security';

export const changeAlertData = (data) => dispatch => {
    return dispatch(changeAlretData(data));
};

export const pushAlertData = (data) => dispatch => {
    const alertArray = [];
    alertArray.push(data)
    return dispatch(AlertDataPush(alertArray));
};

const initialState = {
    alertData: [],
    CallAlertData: [],
};

export const AcknowledgeAlert = (AlertID) => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchalert/AcknowledgeAlert?AlertID=${AlertID}`).then(async (response) => {
            if (response.status === 200) {
                dispatch(setLoading(false));
                const res = await JSON.parse(decrypt(response.data));
                return dispatch(branchListForUnitsFilterSuccess(res));
            }
            else {
                dispatch(setLoading(false));
                response = JSON.parse(decrypt(response.response.data));
                dispatch(showMessage({
                    message: response.data.message,
                    autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'
                }))
                return dispatch(branchListForUnitsFilterError());
            }
        })
            .catch(error => {
                dispatch(setLoading(false));
                return dispatch(branchListForUnitsFilterError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const EnrouteAlert = (AlertID) => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchalert/AcknowledgeAlert?AlertID=${AlertID}`)
            .then(async (response) => {
                if (response.status === 200) {
                    dispatch(setLoading(false));
                    const res = await JSON.parse(decrypt(response.data));
                    return dispatch(branchListForUnitsFilterSuccess(res));
                }
                else {
                    dispatch(setLoading(false));
                    response = JSON.parse(decrypt(response.response.data));
                    dispatch(showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }))
                    return dispatch(branchListForUnitsFilterError());
                }
            })
            .catch(error => {
                dispatch(setLoading(false));
                return dispatch(branchListForUnitsFilterError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const updateAlertLogs = (data) => async (dispatch) => {
    try {
        const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
        const agencyCode = localStorage.getItem('agencyCode');
        const body = {
            devicetoken: null,
            rpsUserID: currentRPSUserDetails.RPSUserID.toString(),
            object: data?.object || {},
            agencyCode: agencyCode,
            dateTime: new Date(),
            callId: data?.object?.callId || null,
            source: "Mobile_Dispatch_Web",
            success: data?.success,
            messageId: "",
            error: data?.error,
            eventType: data?.eventType,
        }
        debugger;
        await axios.post(`admin/api/alertLogs/updateAlertLogs`, encrypt(JSON.stringify(body)))
            .then(async (res) => {
                debugger;
                if (res.status == 200) {
                    res.data = await JSON.parse(decrypt(res.data));
                }
                else {
                    res = JSON.parse(decrypt(res.response.data));
                }
            }).catch(error => {
                return console.error(error);
            });
    } catch (e) {
        return console.error(e.message);
    }
};



const dispatchCallAlertsSlice = createSlice({
    name: 'dispatchalert',
    initialState,
    reducers: {
        changeAlretData: (state, action) => {
            const index = state.alertData.findIndex(item => item.AlertID === action.payload.AlertID);
            if (index !== -1) {
                state.alertData.splice(index, 1);
            }
            else {
                state.alertData = []
            }
        },
        initialData: (state, action) => {
            state.alertData = action.payload
        },
        CallAlertData: (state, action) => {
            let data = JSON.parse(JSON.stringify(state.CallAlertData))
            let filteredData = data.filter(x => x.callId === action.payload.callId)
            if (filteredData.length === 0) {
                state.CallAlertData.unshift(action.payload)
            }
            else {
                let indexToReplace = data.findIndex(record => record.callId === action.payload.callId);
                // If the record with the specified callId exists, replace it with the new data
                if (indexToReplace !== -1) {
                    data[indexToReplace] = action.payload;
                    state.CallAlertData = data
                }
            }
        },
        AlertDataPush: (state, action) => {
            state.alertData = [...state.alertData, ...action.payload]
        },
        ClearCallAlertData: (state, action) => {
            state.CallAlertData = []
        },
        RemoveCallAlertData: (state, action) => {
            let data = JSON.parse(JSON.stringify(state.CallAlertData))
            if (data) {
                let indexToRemove = data.findIndex(x => x.callId === action.payload)
                if (indexToRemove >= 0) {
                    data.splice(indexToRemove, 1)
                    state.CallAlertData = data
                }
            }
        },
    },
    extraReducers: {}
});

export const {
    changeAlretData,
    initialData,
    AlertDataPush,
    CallAlertData,
    RemoveCallAlertData,
    ClearCallAlertData
} = dispatchCallAlertsSlice.actions;

export default dispatchCallAlertsSlice.reducer;
