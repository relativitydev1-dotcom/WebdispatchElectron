import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';

export const getBoatDetails = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/boatSearch/getboatbysearch`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    return dispatch(boatListSuccess(JSON.parse(decrypt(response.data))))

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
                    return dispatch(boatSearchListSuccessCopy([]));

                }
            }).catch(error => {
                //return dispatch(countyExtentsData([]));

            });
    }
    catch (e) {
        return console.error(e.message);
    }

};

export const clearBoatSearchData = () => dispatch => {
    return dispatch(boatSearchListSuccess([]))
}

export const getBoatDetailsCopy = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/boatSearch/getboatbysearchCopy`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    return dispatch(boatListSuccessCopy(JSON.parse(decrypt(response.data))))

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
                    return dispatch(boatSearchListSuccessCopy([]));

                }
            }).catch(error => {
                //return dispatch(countyExtentsData([]));

            });
    }
    catch (e) {
        return console.error(e.message);
    }

};

export const clearBoatSearchDataCopy = () => dispatch => {
    return dispatch(boatSearchListSuccessCopy([]))
}

const initialState = {
    boatsuccess: false,
    boatdata: [],

    boatsuccessCopy: false,
    boatdataCopy: [],

};


const boatSlice = createSlice({
    name: 'boat',
    initialState,
    reducers: {

        boatListSuccess: (state, action) => {
            state.boatsuccess = true;
            state.boatdata = action.payload;
        },
        boatSearchListSuccess: (state, action) => {
            state.boatsuccess = true;
            state.boatdata = [];
        },

        boatListSuccessCopy: (state, action) => {
            state.boatsuccessCopy = true;
            state.boatdataCopy = action.payload;
        },
        boatSearchListSuccessCopy: (state, action) => {
            state.boatsuccessCopy = true;
            state.boatdataCopy = [];
        },

    },
    extraReducers: {}
});

export const {
    boatListSuccess,
    boatSearchListSuccess,
    boatListSuccessCopy,
    boatSearchListSuccessCopy,

} = boatSlice.actions;

export default boatSlice.reducer;
