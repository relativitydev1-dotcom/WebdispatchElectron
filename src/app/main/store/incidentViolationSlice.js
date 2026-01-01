import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { getIncidentData } from './incidentSlice';
import { encrypt, decrypt } from '../../security/crypto';

export const createViolation = (data, user) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.post(`incident/api/incidentViolation/createIncidentViolation`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    dispatch(setLoading(false));
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(showMessage({
                        message: response.data.message, autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                    dispatch(getIncidentData(data.code, user.data.id));
                    return dispatch(incidentViolationSuccess(true));
                }
                else {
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
                    dispatch(setLoading(false));
                }
            }).catch(error => {
                dispatch(showMessage({
                    message: 'Error Occurred!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                dispatch(setLoading(false));
                return dispatch(incidentViolationSuccess(false));
            });
    } catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const updateViolation = (data, user) => async dispatch => {
    dispatch(setLoading(true));
    await axios.post(`incident/api/incidentViolation/updateIncidentViolation`, encrypt(JSON.stringify(data)))
        .then(response => {
            if (response.status === 200) {
                response.data = JSON.parse(decrypt(response.data));
                dispatch(showMessage({
                    message: response.data.message, autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'success'
                }));
                dispatch(getIncidentData(data.code, user.data.id));
                dispatch(setLoading(false));
                return dispatch(incidentViolationSuccess(true));
            }
            else {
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
                dispatch(setLoading(false));
                return dispatch(incidentViolationSuccess(false));
            }
        }).catch(error => {
            dispatch(showMessage({
                message: 'Error Occured!', autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'error'
            }));
            dispatch(setLoading(false));
            return dispatch(incidentViolationSuccess(false));
        });
};

export const removeIncidentViolation = (id, incidentid, code) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId');
        dispatch(setLoading(true));
        await axios.delete(`incident/api/incidentViolation/deleteIncidentViolation/${id}/${incidentid}/${code}`)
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
                    return dispatch(incidentViolationSuccess(true));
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
                    dispatch(setLoading(false));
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
                return dispatch(incidentViolationSuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const getWeaponTypes = () => async (dispatch) => {
    try {
        await axios
            .get(`admin/api/masters/getWeaponTypes`)
            .then((response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setWeaponTypes(response.data));
                    return;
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
            }).catch((error) => {
                response = JSON.parse(decrypt(response.response.data));
                return dispatch(showMessage({
                    message: response.data.message, //text or html
                    autoHideDuration: 2000, //ms
                    anchorOrigin: {
                        vertical: "top",
                        horizontal: "right",
                    },
                    variant: "warning",
                }));
            });
    }
    catch (error) {
        return dispatch(showMessage({
            message: error.message,
            autoHideDuration: 2000,
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
            },
            variant: 'warning'

        }))
    }
};

export const getCriminalActivities = () => async (dispatch) => {
    try {
        await axios
            .get(`admin/api/masters/getCriminalActivities`)
            .then((response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setCriminalActivities(response.data));
                    return;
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
            }).catch((error) => {
                response = JSON.parse(decrypt(response.response.data));
                return dispatch(showMessage({
                    message: response.data.message, //text or html
                    autoHideDuration: 2000, //ms
                    anchorOrigin: {
                        vertical: "top",
                        horizontal: "right",
                    },
                    variant: "warning",
                }));
            });
    }
    catch (error) {
        return dispatch(showMessage({
            message: error.message,
            autoHideDuration: 2000,
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
            },
            variant: 'warning'

        }))
    }
};

export const getBiasMotivations = () => async (dispatch) => {
    try {
        await axios
            .get(`admin/api/masters/getBiasMotivations`)
            .then((response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setBiasMotivations(response.data));
                    return;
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
            }).catch((error) => {
                response = JSON.parse(decrypt(response.response.data));
                return dispatch(showMessage({
                    message: response.data.message, //text or html
                    autoHideDuration: 2000, //ms
                    anchorOrigin: {
                        vertical: "top",
                        horizontal: "right",
                    },
                    variant: "warning",
                }));
            });
    }
    catch (error) {
        return dispatch(showMessage({
            message: error.message,
            autoHideDuration: 2000,
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
            },
            variant: 'warning'

        }))
    }
};

const initialState = {
    violationSuccess: false,
    incidentViolationSuccess: false,
    vioaltiondata: [],
    incidentViolationData: [],
    isloading: false,
    weaponTypes: [],
    criminalActivities: [],
    biasMotivations: [],
};

const violationIncidentSlice = createSlice({
    name: 'violationIncident',
    initialState,
    reducers: {
        violationSuccess: (state, action) => {
            state.violationSuccess = action.payload;
        },
        incidentViolationSuccess: (state, action) => {
            state.incidentViolationSuccess = action.payload;
        },
        GetIncidentViolationSuccess: (state, action) => {
            state.incidentViolationData = action.payload;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        setWeaponTypes: (state, action) => {
            state.weaponTypes = action.payload;
        },
        setCriminalActivities: (state, action) => {
            state.criminalActivities = action.payload;
        },
        setBiasMotivations: (state, action) => {
            state.biasMotivations = action.payload;
        },
    },
    extraReducers: {}
});

export const {
    violationSuccess,
    incidentViolationSuccess,
    GetIncidentViolationSuccess,
    setLoading,
    setWeaponTypes,
    setCriminalActivities,
    setBiasMotivations,
} = violationIncidentSlice.actions;

export default violationIncidentSlice.reducer;