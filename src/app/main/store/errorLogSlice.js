import { createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { decrypt, encrypt } from '../../security/crypto';

export const InsertErrorLog = (data) => async dispatch => {
    try {
        await axios.post(`dispatch/api/error/InserErrorLog`, encrypt(JSON.stringify(data)), {

        })
            .then(response => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                }
            });
    } catch (e) {
        return console.error(e.message);
    }
};

const initialState = {
    success: false,
};


const errorLogSlice = createSlice({
    name: 'errorlog',
    initialState,
    reducers: {
        errorSuccess: (state, action) => {
            state.success = true;
        },

    },
    extraReducers: {}
});

export const {
    errorInsertSuccess,

} = errorLogSlice.actions;


export default errorLogSlice.reducer;
