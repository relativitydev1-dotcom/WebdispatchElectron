import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { IncidentAuditHistory, getIncidentData, setLoading } from './incidentSlice';
import { encrypt, decrypt } from '../../security/crypto';
import { getRecentUsedEntities } from './PersonIncidentSlice';

export const deleteIncidentVehicle = (id, incidentid, code) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId');
        dispatch(setLoading(true));
        await axios.delete(`incident/api/incidentVehicle/deleteIncidentVehicle/${id}/${incidentid}/${code}`)
            .then(response => {
                if (response.status == 200) {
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
                    dispatch(getIncidentData(code, loggedInUserId));
                    return dispatch(incidentVehicleSuccess(true));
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
                return dispatch(incidentVehicleSuccess(false));
            });
    } catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const CreateIncidentVehicle = (vehicleData, user, incidentId, vehicleHistory, editFlag, incidentHistoryData = {}, NewData) => async dispatch => {
    try {
        dispatch(setLoading(true));
        const data = {
            vehicleData,
            loggedInUserId: user.data.id,
            vehicleHistory,
            editFlag
        }
        await axios.post(`incident/api/incidentVehicle/CreateIncidentVehicle`, encrypt(JSON.stringify(data)))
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
                    dispatch(setLoading(false));
                    dispatch(getIncidentData(vehicleData.code, user.data.id));
                    if (editFlag == false) {
                        dispatch(getRecentUsedEntities(vehicleData.code))
                        let incidentHistory = {
                            incidentId: incidentId,
                            changeFrom: "Vehicle Add",
                            changedBy: user.data.fullName,
                            email: user.data.email,
                            userId: user.data.id,
                            incidentFieldChanged: Object.keys(NewData),
                            incidentOldValue: [],
                            incidentCurrentValue: Object.values(NewData),
                            code: vehicleData.code,
                            action: "add"
                        };
                        dispatch(IncidentAuditHistory(incidentHistory));
                        return dispatch(incidentVehicleSuccess(true));
                    }
                    else {
                        dispatch(getRecentUsedEntities(vehicleData.code));
                        let incidentHistory = {
                            incidentId: incidentId,
                            changeFrom: "Vehicle Edit",
                            changedBy: user.data.fullName,
                            email: user.data.email,
                            userId: user.data.id,
                            incidentFieldChanged: Object.keys(incidentHistoryData).length !== 0 ? Object.keys(incidentHistoryData) : [],
                            incidentOldValue: Object.keys(incidentHistoryData).length !== 0 ? Object.values(incidentHistoryData).map(change => change.oldValue) : [],
                            incidentCurrentValue: Object.keys(incidentHistoryData).length !== 0 ? Object.values(incidentHistoryData).map(change => change.newValue) : [],
                            code: vehicleData.code,
                            action: "edit"
                        };
                        dispatch(IncidentAuditHistory(incidentHistory));
                        return dispatch(incidentVehicleSuccess(true));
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
            }).catch(error => {
                dispatch(setLoading(false));
                dispatch(showMessage({
                    message: 'Error Occurred!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                return dispatch(incidentVehicleSuccess(false));
            });
    } catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const getVehicleHistory = (vehicleID) => async dispatch => {
    try {
        await axios.get(`incident/api/incidentVehicle/getVehicleHistory/${vehicleID}`)
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data))
                    if (response.data.length > 0) {
                        dispatch(setVehicleHistoryData(response.data));
                        dispatch(showMessage({
                            message: 'View Vehicle History Here.', autoHideDuration: 1000,
                            anchorOrigin: {
                                vertical: 'center',
                                horizontal: 'bottom'
                            },
                            variant: 'success'
                        }));
                    }
                    else {
                        dispatch(showMessage({
                            message: 'Vehicle history not found.', autoHideDuration: 1000,
                            anchorOrigin: {
                                vertical: 'center',
                                horizontal: 'bottom'
                            },
                            variant: 'warning'
                        }));
                    }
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
                }

            })
            .catch(error => {
                dispatch(showMessage({
                    message: 'Error Occured!', autoHideDuration: 1000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const clearVehicleHistoryData = () => dispatch => {
    return dispatch(ClearVehicleHistoryData([]))
}

const initialState = {
    vehicleSuccess: false,
    incidentVehicleSuccess: false,
    vehicledata: [],
    incidentVehicleData: [],
    SetVehicleHistoryData: [],
    isloading: false,

};

const vehicleIncidentSlice = createSlice({
    name: 'vehicleIncident',
    initialState,
    reducers: {

        vehicleSuccess: (state, action) => {
            state.vehicleSuccess = action.payload;
        },
        incidentVehicleSuccess: (state, action) => {
            state.incidentVehicleSuccess = action.payload;
        },
        GetIncidentVehicleSuccess: (state, action) => {
            state.incidentVehicleData = action.payload;
        },
        setVehicleHistoryData: (state, action) => {
            state.SetVehicleHistoryData = action.payload;
        },
        ClearVehicleHistoryData: (state, action) => {
            state.SetVehicleHistoryData = action.payload;
        },

    },
    extraReducers: {}
});

export const {
    vehicleSuccess,
    incidentVehicleSuccess,
    GetIncidentVehicleSuccess,
    setVehicleHistoryData,
    ClearVehicleHistoryData,
} = vehicleIncidentSlice.actions;

export default vehicleIncidentSlice.reducer;