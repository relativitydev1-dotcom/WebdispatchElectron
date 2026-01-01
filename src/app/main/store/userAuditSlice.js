import { createSlice } from '@reduxjs/toolkit';
import axios from "axios";
import { decrypt, encrypt } from '../../security/crypto';
import Cookies from 'js-cookie';

const initialState = {};

const userAuditSlice = createSlice({
    name: 'userAudit',
    initialState,
    reducers: {},
    extraReducers: {}
});

export default userAuditSlice.reducer;

// Actions
// eslint-disable-next-line
export const { } = userAuditSlice.actions;


// To add new User Audit
export const newUserAudit = (data) => async dispatch => {
    try {
        if (data.user.data.id !== undefined && data.user.data.defaultAgency !== undefined) {
            var userAudit = {
                appName: "Mobile Dispatch",
                activity: data.activity,
                createdBy: data.user.data.fullName + " (" + data.user.data.email + ")",
                userId: data.user.data.id,
                code: data.user.data.defaultAgency
            }
            await axios.post(`admin/api/userAudit/userAuditAdd`, encrypt(JSON.stringify(userAudit)), {
            }).then(response => {
                response = JSON.parse(decrypt(response.response.data));
            }).catch(error => {
            });
        }
    } catch (e) {
        return console.error(e.message);
    }
}
