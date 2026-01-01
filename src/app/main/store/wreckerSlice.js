import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';

export const getWreckerList = (searchText) => async dispatch => {
    try {
        await axios.post(`wrecker/wreckerList`, encrypt(JSON.stringify(searchText)))
            .then(response => {
                dispatch(wreckerListSuccess(JSON.parse(decrypt(response.data))));
                if (response.status === 200) {
                    dispatch(showMessage({
                        message: 'Wrecker details found.', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                }
                else {
                    dispatch(showMessage({
                        message: 'Wrecker details not found.', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }));
                }

            })
            .catch(error => {
                dispatch(wreckerListError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};



const initialState = {
    wreckersuccess: false,
    wreckerdata: [],
    wreckererror: {
        username: null,
        password: null
    }
};


const wreckerSlice = createSlice({
    name: 'wrecker',
    initialState,
    reducers: {
        wreckerListSuccess: (state, action) => {
            state.wreckersuccess = true;
            state.wreckerdata = action.payload;
        },
        wreckerListError: (state, action) => {
            state.wreckersuccess = false;
            state.wreckerdata = [];
        }
    },
    extraReducers: {}
});

export const {
    wreckerListSuccess,
    wreckerListError
} = wreckerSlice.actions;

export default wreckerSlice.reducer;
