import { createSlice } from "@reduxjs/toolkit";
import { showMessage } from "app/store/fuse/messageSlice";
import axios from "axios";
import { setLoading, getIncidentData } from './incidentSlice';
import { decrypt, encrypt } from "../../security/crypto";

export const saveSecurity = (data, loggedInUserId) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        await axios
            .post(`incident/api/incidentSecurity/createIncidentSecurity`, encrypt(JSON.stringify(data)))
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setLoading(false));
                    if (response.data.code == "Success") {
                        dispatch(
                            showMessage({
                                message: response.data.message,
                                autoHideDuration: 2000,
                                anchorOrigin: {
                                    vertical: "top",
                                    horizontal: "right",
                                },
                                variant: "success",
                            })
                        );
                        dispatch(getIncidentData(data.code, loggedInUserId));
                        return dispatch(addSecuritySuccess(true));
                    } else {
                        dispatch(
                            showMessage({
                                message: response.data.message,
                                autoHideDuration: 5000,
                                anchorOrigin: {
                                    vertical: "top",
                                    horizontal: "right",
                                },
                                variant: "warning",
                            })
                        );
                    }
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }))
                }
            })
            .catch((error) => {
                dispatch(setLoading(false));
                return dispatch(addSecurityError(error));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const removeIncidentNotes = (id, incidentid, code) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId');
        dispatch(setLoading(true));
        await axios.delete(`incident/api/incidentSecurity/deleteIncidentSecurity/${id}/${incidentid}/${code}`)
            .then(async res => {
                if (res.status === 200) {
                    res.data = JSON.parse(decrypt(res.data));
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: res.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }))
                    dispatch(getIncidentData(code, loggedInUserId));
                    return dispatch(addSecuritySuccess(true));
                }
                else {
                    res = JSON.parse(decrypt(res.response.data));
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: res.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'

                    }))
                }
            }).catch(error => {
                dispatch(setLoading(false));
                dispatch(showMessage({
                    message: 'Error Occured!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                return dispatch(addSecuritySuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const insertSecurityLogs = (data) => async (dispatch) => {
    await axios.post(`incident/api/incidentSecurity/createIncidentSecurityLogs`,
        encrypt(JSON.stringify(data)))
        .then(response => {
            if (response.status === 200) {
            }
        });
};

const initialState = {
    addSecuritySuccess: false,
    incidentSecurityData: [],
};

const incidentSecuritySlice = createSlice({
    name: "incidentSecurity",
    initialState,
    reducers: {
        addSecuritySuccess: (state, action) => {
            state.addSecuritySuccess = true;
        },
        addSecurityError: (state, action) => {
            state.addSecuritySuccess = false;
            state.error = action.payload;
        },
        GetIncidentNotesSuccess: (state, action) => {
            state.incidentSecurityData = action.payload;
        },
    },
    extraReducers: {},
});

export const { addSecuritySuccess, addSecurityError, GetIncidentNotesSuccess } = incidentSecuritySlice.actions;

export default incidentSecuritySlice.reducer;