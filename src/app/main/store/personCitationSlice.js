import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { setRecentPersonEntityData, setRecentAddressEntityData, setRecentVehicleUsedEntityData, getCitationData } from './citationSlice';
import { encrypt, decrypt } from 'src/app/security';

export const getPersonHistory = (personId) => async dispatch => {
    try {
        await axios.get(`admin/api/citation/getPersonHistory/${personId}`)
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    if (response.data.length > 0) {
                        dispatch(setPersonHistoryData(response.data));
                        // dispatch(showMessage({
                        //     message: 'View Person History Here.', autoHideDuration: 2000,
                        //     anchorOrigin: {
                        //         vertical: 'center',
                        //         horizontal: 'bottom'
                        //     },
                        //     variant: 'success'
                        // }));
                    }
                    else {
                        dispatch(setPersonHistoryData([]));
                        // dispatch(showMessage({
                        //     message: 'Person history not found.', autoHideDuration: 1000,
                        //     anchorOrigin: {
                        //         vertical: 'center',
                        //         horizontal: 'bottom'
                        //     },
                        //     variant: 'warning'
                        // }));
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
                        message: 'Person history not found.', autoHideDuration: 1000,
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
                    message: 'Error Occurred!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                return dispatch(citationPersonSuccess(false));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const createCitationPerson = (personData, personHistory, OfficeAddress,) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId')
        const body = { personData, personHistory, loggedInUserId, OfficeAddress }
        await axios.post(`admin/api/citation/createCitationPerson`, encrypt(JSON.stringify(body)))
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
                    dispatch(getCitationData(personData.code));
                    return dispatch(citationPersonSuccess(true));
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
                return dispatch(citationPersonSuccess(false));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const removeCitationPerson = (id, citationid, code) => async dispatch => {
    try {
        await axios.delete(`admin/api/citation/deleteCitationPerson/${id}/${citationid}/${code}`)
            .then(async res => {
                if (res.status == 200) {
                    res.data = JSON.parse(decrypt(res.data));
                    dispatch(showMessage({
                        message: res.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }))
                    dispatch(getCitationData(code));
                    return true;
                }
                else {
                    res = JSON.parse(decrypt(res.response.data));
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
                dispatch(showMessage({
                    message: 'Error Occured!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                return dispatch(citationPersonSuccess(false));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const getRecentUsedEntities = (code) => async dispatch => {
    try {
        let userId = localStorage.getItem('userId')
        let data = {
            userId,
            code
        }
        await axios.post(`admin/api/citation/getRecentUsedEntities`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status == 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setRecentPersonEntityData(response.data.userPerson));
                    dispatch(setRecentAddressEntityData(response.data.userAddress));
                    dispatch(setRecentVehicleUsedEntityData(response.data.userVehicle));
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
                    message: 'Error Occured!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                // return dispatch(citationPersonSuccess(false));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const setPersonHistoryData = (data) => dispatch => {
    return dispatch(SetPersonHistoryData(data))
}

export const clearPersonhistory = () => dispatch => {
    return dispatch(personHistoryData([]))
}

const initialState = {
    personSuccess: false,
    citationPersonSuccess: false,
    persondata: [],
    citationPersonData: [],
    personHistoryData: [],
};

const personCitationSlice = createSlice({
    name: 'personCitation',
    initialState,
    reducers: {
        personSuccess: (state, action) => {
            state.personSuccess = action.payload;
        },
        citationPersonSuccess: (state, action) => {
            state.citationPersonSuccess = action.payload;
        },
        GetCitationPersonSuccess: (state, action) => {
            state.citationPersonData = action.payload;
        },
        SetPersonHistoryData: (state, action) => {
            state.personHistoryData = action.payload;
        },
        personHistoryData: (state, action) => {
            state.personHistoryData = action.payload;
        },
    },
    extraReducers: {}
});

export const {
    personSuccess,
    citationPersonSuccess,
    GetCitationPersonSuccess,
    SetPersonHistoryData,
    personHistoryData,
} = personCitationSlice.actions;

export default personCitationSlice.reducer;