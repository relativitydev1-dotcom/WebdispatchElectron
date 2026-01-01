import { createSlice } from "@reduxjs/toolkit";
import { showMessage } from "app/store/fuse/messageSlice";
import axios from "axios";
import { setLoading, getIncidentData } from './incidentSlice';
import { decrypt, encrypt } from "../../security/crypto";

export const saveCommunication = (data, user) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        await axios
            .post(`incident/api/incidentCommunication/createIncidentCommunicationLogs`, encrypt(JSON.stringify(data)))
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setLoading(false));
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
                    dispatch(getIncidentData(data.code, user.data.id));
                    return dispatch(addCommunicationSuccess(true));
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
                return dispatch(addCommunicationError(error));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const UpdateCommunication = (data, user) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.post(`incident/api/incidentCommunication/updateIncidentCommunicationLogs`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: response.data.message, autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                    dispatch(getIncidentData(data.code, user.data.id));
                    return dispatch(addCommunicationSuccess(true));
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
                return dispatch(addCommunicationSuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const removeIncidentCommunication = (id, incidentid, code) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId')
        dispatch(setLoading(true));
        await axios.delete(`incident/api/incidentCommunication/deleteIncidentCommunicationLogs/${id}/${incidentid}/${code}`)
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
                    return dispatch(addCommunicationSuccess(true));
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
                return dispatch(addCommunicationSuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
}

const initialState = {
    addCommunicationSuccess: false,
    incidentCommunicationData: [],
};

const incidentCommunicationSlice = createSlice({
    name: "incidentCommuincation",
    initialState,
    reducers: {
        addCommunicationSuccess: (state, action) => {
            state.addCommunicationSuccess = true;
        },
        addCommunicationError: (state, action) => {
            state.addCommunicationSuccess = false;
            state.error = action.payload;
        },
        GetIncidentCommunicationSuccess: (state, action) => {
            state.incidentCommunicationData = action.payload;
        },
    },
    extraReducers: {},
});

export const { addCommunicationSuccess, addCommunicationError, GetIncidentCommunicationSuccess } = incidentCommunicationSlice.actions;

export default incidentCommunicationSlice.reducer;