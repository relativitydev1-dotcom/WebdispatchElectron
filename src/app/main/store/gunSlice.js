import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';


export const getGunDetails = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/gunSearch/getgunbysearch`, encrypt(JSON.stringify(data)), {

        })
            .then(response => {

                if (response.status === 200) {
                    return dispatch(gunListSuccess(JSON.parse(decrypt(response.data))))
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
                    return dispatch(gunListSuccess([]));
                }
            }).catch(error => {

                return dispatch(gunListSuccess([]));

            });
    } catch (e) {
        return console.error(e.message);
    }

};

export const clearGunSearchData = () => dispatch => {
    return dispatch(gunSearchListSuccess([]))
}


export const getGunDetailsCopy = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/gunSearch/getgunbysearchCopy`, encrypt(JSON.stringify(data)), {

        })
            .then(response => {

                if (response.status === 200) {
                    return dispatch(gunListSuccessCopy(JSON.parse(decrypt(response.data))))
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
                    return dispatch(gunListSuccessCopy([]))
                }
            }).catch(error => {

                return dispatch(gunListSuccessCopy([]))
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const clearGunSearchDataCopy = () => dispatch => {
    return dispatch(gunSearchListSuccessCopy([]))
}


const initialState = {
    gunsuccess: false,
    gundata: [],

    gunsuccessCopy: false,
    gundataCopy: [],
};


const gunSlice = createSlice({
    name: 'gun',
    initialState,
    reducers: {

        gunListSuccess: (state, action) => {

            state.gunsuccess = true;
            state.gundata = action.payload;
        },
        gunSearchListSuccess: (state, action) => {
            state.gunsuccess = true;
            state.gundata = [];
        },

        gunListSuccessCopy: (state, action) => {

            state.gunsuccessCopy = true;
            state.gundataCopy = action.payload;
        },
        gunSearchListSuccessCopy: (state, action) => {
            state.gunsuccessCopy = true;
            state.gundataCopy = [];
        },

    },
    extraReducers: {}
});

export const {
    gunListSuccess,
    gunSearchListSuccess,

    gunListSuccessCopy,
    gunSearchListSuccessCopy,

} = gunSlice.actions;

export default gunSlice.reducer;
