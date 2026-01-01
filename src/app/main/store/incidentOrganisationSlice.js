import { createSlice } from "@reduxjs/toolkit";
import { showMessage } from "app/store/fuse/messageSlice";
import axios from "axios";
import { setLoading, getIncidentData } from './incidentSlice';
import { decrypt, encrypt } from "../../security/crypto";

export const saveOrganisation = (data, user) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        await axios
            .post(`incident/api/incidentOrganisation/createIncidentOrganisation`, encrypt(JSON.stringify(data)))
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
                    return dispatch(addOrganisationSuccess(true));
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
                return dispatch(addOrganisationError(error));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const UpdateOrganisation = (data, user) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.post(`incident/api/incidentOrganisation/updateIncidentOrganisation`, encrypt(JSON.stringify(data)))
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
                    return dispatch(addOrganisationSuccess(true));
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
                return dispatch(addOrganisationSuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const removeIncidentOrganisation = (id, incidentid, code) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId');
        dispatch(setLoading(true));
        await axios.delete(`incident/api/incidentOrganisation/deleteIncidentOrganisation/${id}/${incidentid}/${code}`)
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
                    return dispatch(addOrganisationSuccess(true));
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
                return dispatch(addOrganisationSuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
}

export const saveMasterOrganization = (data) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        const response = await axios.post("incident/api/incidentOrganisation/createMasterOrganization", encrypt(JSON.stringify(data)));

        if (response.status === 200) {
            response.data = JSON.parse(decrypt(response.data));
            dispatch(showMessage({
                message: response.data.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'success'
            }))
            dispatch(setLoading(false));
        } else {
            response = JSON.parse(decrypt(response.response.data));
            dispatch(showMessage({
                message: response.data.message, autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'error'
            }));
            dispatch(setLoading(false));
        }
    } catch (error) {
        dispatch(setLoading(false));
        return console.error(error.message);
    }
}

export const updateMasterOrganization = (data) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        const response = await axios.post("incident/api/incidentOrganisation/updateMasterOrganization", encrypt(JSON.stringify(data)));

        if (response.status === 200) {
            response.data = JSON.parse(decrypt(response.data));
            dispatch(showMessage({
                message: response.data.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'success'
            }))
            dispatch(setLoading(false));
        } else {
            response = JSON.parse(decrypt(response.response.data));
            dispatch(showMessage({
                message: response.data.message, autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'error'
            }));
            dispatch(setLoading(false));
        }
    } catch (error) {
        dispatch(setLoading(false));
        return console.error(error.message);
    }
}

const initialState = {
    addOrganisationSuccess: false,
    incidentOrganisationData: [],
};

const incidentOrganisationSlice = createSlice({
    name: "incidentOrganisation",
    initialState,
    reducers: {
        addOrganisationSuccess: (state, action) => {
            state.addOrganisationSuccess = true;
        },
        addOrganisationError: (state, action) => {
            state.addOrganisationSuccess = false;
            state.error = action.payload;
        },
        GetIncidentOrganisationSuccess: (state, action) => {
            state.incidentOrganisationData = action.payload;
        },
    },
    extraReducers: {},
});

export const { addOrganisationSuccess, addOrganisationError, GetIncidentOrganisationSuccess } = incidentOrganisationSlice.actions;

export default incidentOrganisationSlice.reducer;