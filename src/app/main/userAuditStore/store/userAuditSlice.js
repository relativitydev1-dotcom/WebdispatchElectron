import { createSlice } from '@reduxjs/toolkit';
import axios from "axios";
import { encrypt } from 'app/security/crypto';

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
        if (data.user.data.id !== "") {

            var userAudit = {
                appName: "911 Call",
                activity: data.activity,
                createdBy: data.user.data.fullName + " (" + data.user.data.email + ")",
                userId: data.user.data.id,
                code: data.user.data.defaultAgency
            }
            await axios.post(process.env.REACT_APP_ADMIN_API.concat('userAudit/userAuditAdd'), encrypt(JSON.stringify(userAudit)))
                .then(response => {

                }).catch(error => {

                });
        }

    } catch (e) {
        return console.error(e.message);
    }
}
