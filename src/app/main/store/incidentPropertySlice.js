import { createSlice } from "@reduxjs/toolkit";
import { showMessage } from "app/store/fuse/messageSlice";
import axios from "axios";
import { setLoading, getIncidentData } from './incidentSlice';
import { decrypt, encrypt } from "../../security/crypto";

export const getPropertyInvolvements = () => async (dispatch) => {
    try {
        await axios
            .get(`incident/api/incidentProperty/getPropertyInvolvements`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    return dispatch(GetPropertyInvolvements(response.data));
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
            .catch((error) => {
                return dispatch(addPropertyError(error));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const getBrands = () => async (dispatch) => {
    try {
        await axios
            .get(`incident/api/incidentProperty/getBrands`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    return dispatch(GetBrands(response.data));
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
            .catch((error) => {
                return dispatch(addPropertyError(error));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const getCategory = () => async (dispatch) => {
    try {
        await axios
            .get(`incident/api/incidentProperty/getCategory`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    return dispatch(GetCategory(response.data));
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
            .catch((error) => {
                return dispatch(addPropertyError(error));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const getCaliber = () => async (dispatch) => {
    try {
        await axios
            .get(`incident/api/incidentProperty/getCaliber`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    return dispatch(GetCalibers(response.data));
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
            .catch((error) => {
                return dispatch(addPropertyError(error));
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};
//For testing purpose
export const deleteFileWithKey = (key) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        await axios.delete(`fileupload/deleteFileWithKey/${key}`, {
            headers: {
                'Content-Type': 'application/json',
            }
        }).then(async response => {
            dispatch(showMessage({
                message: "",
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: "top",
                    horizontal: "right",
                },
                variant: "success",
            }));
        }).catch(error => {
            dispatch(setLoading(false));
            return console.error(error);
        });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const saveProperty = (data, formData, user) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        const hasData = !formData.keys().next().done;
        if (hasData) {
            await axios.post(`fileupload/uploadMultipleFiles/incident/${data.code}/incidentPropertyEvidence`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                }
            }).then(async res => {
                data.evidenceInformation.attachments = res.data;
                await axios
                    .post(`incident/api/incidentProperty/createIncidentProperty`, encrypt(JSON.stringify(data)))
                    .then(async (response) => {
                        if (response.status === 200) {
                            response.data = JSON.parse(decrypt(response.data));
                            dispatch(showMessage({
                                message: response.data.message,
                                autoHideDuration: 2000,
                                anchorOrigin: {
                                    vertical: "top",
                                    horizontal: "right",
                                },
                                variant: "success",
                            }));
                            dispatch(setLoading(false));
                            dispatch(getIncidentData(data.code, user.data.id));
                            return dispatch(addPropertySuccess(true));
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
                    })
                    .catch((error) => {
                        dispatch(setLoading(false));
                        return dispatch(addPropertyError(error));
                    });
            }).catch(error => {
                dispatch(setLoading(false));
                return console.error(error);
            });
        } else {
            await axios
                .post(`incident/api/incidentProperty/createIncidentProperty`, encrypt(JSON.stringify(data)))
                .then(async (response) => {
                    if (response.status === 200) {
                        response.data = JSON.parse(decrypt(response.data));
                        dispatch(showMessage({
                            message: response.data.message,
                            autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: "top",
                                horizontal: "right",
                            },
                            variant: "success",
                        }));
                        dispatch(setLoading(false));
                        dispatch(getIncidentData(data.code, user.data.id));
                        return dispatch(addPropertySuccess(true));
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
                })
                .catch((error) => {
                    dispatch(setLoading(false));
                    return dispatch(addPropertyError(error));
                });
        }
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
};

export const UpdateProperty = (data, formData, user) => async dispatch => {
    const showMessageWithVariant = (message, variant = 'success') =>
        dispatch(showMessage({
            message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'right' },
            variant
        }));

    const updateIncidentProperty = async (updatedData) => {
        try {
            const response = await axios.post(
                `incident/api/incidentProperty/updateIncidentProperty`,
                encrypt(JSON.stringify(updatedData))
            );

            const decrypted = JSON.parse(decrypt(response.data));
            dispatch(setLoading(false));
            dispatch(showMessageWithVariant(decrypted.message));
            dispatch(getIncidentData(data.code, user.data.id));
            dispatch(addPropertySuccess(true));
        } catch (error) {
            dispatch(setLoading(false));
            const msg = error?.response?.data
                ? JSON.parse(decrypt(error.response.data)).message
                : 'Error Occurred!';
            dispatch(showMessageWithVariant(msg, 'error'));
            dispatch(addPropertySuccess(false));
        }
    };

    try {
        dispatch(setLoading(true));
        const hasFormData = !formData.keys().next().done;
        if (hasFormData) {
            try {
                const uploadRes = await axios.post(
                    `fileupload/uploadMultipleFiles/incident/${data.code}/incidentPropertyEvidence`,
                    formData,
                    { headers: { 'Content-Type': 'multipart/form-data' } }
                );

                data.evidenceInformation.attachments = [
                    ...(data.evidenceInformation.attachments || []),
                    ...uploadRes.data
                ];
            } catch (error) {
                dispatch(setLoading(false));
                dispatch(showMessageWithVariant('Error Occurred!', 'error'));
                return dispatch(addPropertySuccess(false));
            }
        }

        await updateIncidentProperty(data);
    } catch (e) {
        dispatch(setLoading(false));
        console.error(e.message);
    }
};

export const removeIncidentProperty = (id, incidentid, code) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId');
        dispatch(setLoading(true));
        await axios.delete(`incident/api/incidentProperty/deleteIncidentProperty/${id}/${incidentid}/${code}`)
            .then(async res => {
                if (res.status === 200) {
                    res.data = JSON.parse(decrypt(res.data));
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: res.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }))
                    dispatch(getIncidentData(code, loggedInUserId));
                    return dispatch(addPropertySuccess(true));
                }
                else {
                    res = JSON.parse(decrypt(res.response.data));
                    dispatch(setLoading(false));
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
                dispatch(setLoading(false));
                dispatch(showMessage({
                    message: 'Error Occured!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
                return dispatch(addPropertySuccess(false));
            });
    }
    catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
}

const initialState = {
    addPropertySuccess: false,
    incidentPropertyData: [],
    propertyInvolvements: [],
    brands: [],
    calibers: [],
    category: [],
};

const incidentPropertySlice = createSlice({
    name: "incidentProperty",
    initialState,
    reducers: {
        addPropertySuccess: (state, action) => {
            state.addPropertySuccess = true;
        },
        addPropertyError: (state, action) => {
            state.addPropertySuccess = false;
            state.error = action.payload;
        },
        GetIncidentPropertySuccess: (state, action) => {
            state.incidentPropertyData = action.payload;
        },
        GetPropertyInvolvements: (state, action) => {
            state.propertyInvolvements = action.payload;
        },
        GetBrands: (state, action) => {
            state.brands = action.payload;
        },
        GetCalibers: (state, action) => {
            state.calibers = action.payload;
        },
        GetCategory: (state, action) => {
            state.category = action.payload;
        },
    },
    extraReducers: {},
});

export const { addPropertySuccess, addPropertyError, GetBrands, GetCalibers,
    GetCategory, GetIncidentPropertySuccess, GetPropertyInvolvements } = incidentPropertySlice.actions;

export default incidentPropertySlice.reducer;