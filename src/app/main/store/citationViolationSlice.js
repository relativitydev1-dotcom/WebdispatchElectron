import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { getCitationData } from './citationSlice';
import { encrypt, decrypt } from 'src/app/security';

export const createCitationViolation = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.post(`admin/api/citation/createCitationViolation`, encrypt(JSON.stringify(data))).then(response => {
            if (response.status == 200) {
                dispatch(setLoading(false));
                response.data = JSON.parse(decrypt(response.data))
                dispatch(
                    showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    })
                );
                dispatch(getCitationData(data.code));
                return dispatch(citationViolationSuccess(true));
            } else {
                response = JSON.parse(decrypt(response.response.data));
                dispatch(setLoading(false));
                dispatch(
                    showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    })
                );
                return dispatch(citationViolationSuccess(false));
            }
        }).catch(error => {
            dispatch(setLoading(false));
            return dispatch(
                showMessage({
                    message: error.message, //text or html
                    autoHideDuration: 2000, //ms
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'
                })
            );
        });
    } catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const updateCitationViolation = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.post(`admin/api/citation/updateCitationViolation`, encrypt(JSON.stringify(data))).then(response => {
            if (response.status == 200) {
                dispatch(setLoading(false));
                response.data = JSON.parse(decrypt(response.data))
                dispatch(
                    showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    })
                );
                dispatch(getCitationData(data.code));
                return dispatch(citationViolationSuccess(true));
            } else {
                response = JSON.parse(decrypt(response.response.data));
                dispatch(setLoading(false));
                dispatch(
                    showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    })
                );
                return dispatch(citationViolationSuccess(false));
            }
        }).catch(error => {
            dispatch(setLoading(false));
            return dispatch(
                showMessage({
                    message: error.message, //text or html
                    autoHideDuration: 2000, //ms
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'
                })
            );
        });
    } catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const removeCitationViolation = (id, citationId, code) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.delete(`admin/api/citation/deleteCitationViolation/${id}/${citationId}/${code}`)
            .then(async response => {
                dispatch(setLoading(false));
                if (response.status == 200) {
                    response.data = JSON.parse(decrypt(response.data))
                    dispatch(showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }))
                    dispatch(getCitationData(code));
                    return dispatch(citationViolationSuccess(true));
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    dispatch(
                        showMessage({
                            message: response.data.message,
                            autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'error'
                        })
                    );
                    return dispatch(citationViolationSuccess(false));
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
                return dispatch(citationViolationSuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
}

const initialState = {
    violationSuccess: false,
    citationViolationSuccess: false,
    vioaltiondata: [],
    citationViolationData: [],
    isloading: false,
};

const violationCitationSlice = createSlice({
    name: 'violationCitation',
    initialState,
    reducers: {

        violationSuccess: (state, action) => {
            state.violationSuccess = action.payload;
        },
        citationViolationSuccess: (state, action) => {
            state.citationViolationSuccess = action.payload;
        },
        GetCitationViolationSuccess: (state, action) => {
            state.citationViolationData = action.payload;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
    },
    extraReducers: {}
});

export const {
    setLoading,
    violationSuccess,
    citationViolationSuccess,
    GetCitationViolationSuccess

} = violationCitationSlice.actions;

export default violationCitationSlice.reducer;