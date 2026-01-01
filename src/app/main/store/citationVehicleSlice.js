import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { getCitationData } from './citationSlice';
import { encrypt, decrypt } from 'src/app/security';

export const deleteCitationVehicle = (id, citationId, code) => async dispatch => {
    try {
        await axios.delete(`admin/api/citation/deleteCitationVehicle/${id}/${citationId}/${code}`)
            .then(response => {
                if (response.status == 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(showMessage({
                        message: response.data.message, autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                    dispatch(getCitationData(code));
                    return dispatch(citationVehicleSuccess(true));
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
            }).catch(error => {
                dispatch(showMessage({
                    message: 'Error Occurred!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                return dispatch(citationVehicleSuccess(false));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const CreateCitationVehicle = (vehicleData, vehicleHistory) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId');
        const data = {
            vehicleData,
            loggedInUserId,
            vehicleHistory,
        }
        await axios.post(`admin/api/citation/createCitationVehicle`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status == 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(showMessage({
                        message: response.data.message, autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                    dispatch(getCitationData(vehicleData.code));
                    return dispatch(citationVehicleSuccess(true));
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
            }).catch(error => {
                dispatch(showMessage({
                    message: 'Error Occured!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                return dispatch(citationVehicleSuccess(false));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const getVehicleHistory = (vehicleID) => async dispatch => {
    try {
        await axios.get(`admin/api/citation/getVehicleHistory/${vehicleID}`)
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
                else if (response.response.status === 500) {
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
            })
            .catch(error => {
                dispatch(showMessage({
                    message: 'Error Occurred!', autoHideDuration: 1000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
            });
    } catch (error) {
        dispatch(showMessage({
            message: 'Error Occurred!', autoHideDuration: 1000,
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
            },
            variant: 'error'
        }));
    }
};

export const clearVehicleHistoryData = () => dispatch => {
    return dispatch(ClearVehicleHistoryData([]))
}

const initialState = {
    vehicleSuccess: false,
    citationVehicleSuccess: false,
    SetVehicleHistoryData: []
};

const vehicleCitationSlice = createSlice({
    name: 'vehicleCitation',
    initialState,
    reducers: {
        vehicleSuccess: (state, action) => {
            state.vehicleSuccess = action.payload;
        },
        citationVehicleSuccess: (state, action) => {
            state.citationVehicleSuccess = action.payload;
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
    citationVehicleSuccess,
    setVehicleHistoryData,
    ClearVehicleHistoryData
} = vehicleCitationSlice.actions;

export default vehicleCitationSlice.reducer;