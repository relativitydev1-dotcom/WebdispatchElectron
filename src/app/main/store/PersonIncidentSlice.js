import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { setRecentPersonEntityData, setRecentAddressEntityData, setRecentVehicleUsedEntityData, IncidentAuditHistory, getIncidentData, setLoading } from './incidentSlice';
import { encrypt, decrypt } from '../../security/crypto';

export const getPersonHistory = (personId) => async dispatch => {
    try {
        await axios.post(`incident/api/incidentPerson/getPersonHistory`, encrypt(JSON.stringify(personId)))
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    if (response.data.length > 0) {
                        dispatch(setPersonHistoryData(response.data));
                        dispatch(showMessage({
                            message: 'View Person History Here.', autoHideDuration: 1000,
                            anchorOrigin: {
                                vertical: 'center',
                                horizontal: 'bottom'
                            },
                            variant: 'success'
                        }));
                    }
                    else {
                        dispatch(setPersonHistoryData([]));
                    }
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
                return dispatch(incidentPersonSuccess(false));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const getPersonInvolmentTagHistory = (personId, incidnetId, code) => async dispatch => {
    try {
        await axios.get(`incident/api/incidentPerson/getPersonInvolmentTagHistory/${personId}/${incidnetId}/${code}`)
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    if (response.data.length > 0) {
                        dispatch(setInvolmentTagsPersonHistoryData(response.data));
                        dispatch(showMessage({
                            message: 'Person Involvement Tags History Here.', autoHideDuration: 1000,
                            anchorOrigin: {
                                vertical: 'center',
                                horizontal: 'bottom'
                            },
                            variant: 'success'
                        }));
                    }
                    else {
                        dispatch(clearInvolmentTagsPersonHistoryData([]));
                    }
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
                return dispatch(incidentPersonSuccess(false));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const createIncidentPerson = (
    formData,
    personData,
    user,
    personHistory,
    OfficeAddress,
    editFlag,
    InvolvementTagsFlagData,
    incidentHistoryData,
    NewPersonData
) => async dispatch => {
    dispatch(setLoading(true));
    const loggedInUserId = localStorage.getItem('userId');
    
    try {
        const body = {
            personData,
            personHistory,
            loggedInUserId,
            OfficeAddress,
            editFlag,
            InvolvementTagsFlagData
        };
        if (formData && [...formData.entries()].length > 0) {
            const uploadRes = await axios.post(
                `fileupload/uploadIncidentPersonSMTFile/incident/${personData.code}/incidentPersonSMT`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );

            if (uploadRes.status === 400) {
                return dispatch(showMessage({
                    message: uploadRes?.message || 'Something went wrong',
                    autoHideDuration: 4000,
                    anchorOrigin: { vertical: 'top', horizontal: 'right' },
                    variant: 'error'
                }));
            }
            const SMTs = body.personData.SMTs;
            const uploadedFiles = uploadRes.data;

            const mergedSMTData = SMTs.map(smt => {
                const matchedUpload = uploadedFiles.find(file => file.fileId === smt.fileId);

                if (matchedUpload) {
                    return {
                        ...smt,
                        photo: {
                            fileName: matchedUpload.fileName,
                            fileUrl: matchedUpload.fileUrl,
                            fileKey: matchedUpload.fileKey,
                            mimeType: matchedUpload.mimeType,
                            fileId: matchedUpload.fileId,
                        }
                    };
                }

                // No match: return the original SMT object unchanged
                return smt;
            });


            body.personData.SMTs = mergedSMTData;
        }
        const encryptedBody = encrypt(JSON.stringify(body));
        const response = await axios.post(`incident/api/incidentPerson/createIncidentPerson`, encryptedBody);

        if (response.status !== 200) {
            const decryptedError = JSON.parse(decrypt(response.response?.data || '{}'));
            dispatch(showMessage({
                message: decryptedError?.data?.message || 'Something went wrong',
                autoHideDuration: 2000,
                anchorOrigin: { vertical: 'top', horizontal: 'right' },
                variant: 'warning'
            }));
            return;
        }

        const data = JSON.parse(decrypt(response.data));
        dispatch(showMessage({
            message: data.message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'right' },
            variant: 'success'
        }));

        dispatch(getIncidentData(personData.code, loggedInUserId));
        dispatch(getRecentUsedEntities(personData.code));

        const incidentHistory = {
            incidentId: personData.incidentId,
            changeFrom: editFlag ? "Person Edit" : "Person Add",
            changedBy: user.data.fullName,
            email: user.data.email,
            userId: user.data.id,
            code: personData.code,
            action: editFlag ? "edit" : "add"
        };

        if (editFlag) {
            incidentHistory.incidentFieldChanged = Object.keys(incidentHistoryData || {});
            incidentHistory.incidentOldValue = Object.values(incidentHistoryData || {}).map(c => c.oldValue);
            incidentHistory.incidentCurrentValue = Object.values(incidentHistoryData || {}).map(c => c.newValue);
        } else {
            incidentHistory.incidentFieldChanged = Object.keys(NewPersonData);
            incidentHistory.incidentOldValue = [];
            incidentHistory.incidentCurrentValue = Object.values(NewPersonData);
        }

        dispatch(IncidentAuditHistory(incidentHistory));
        dispatch(incidentPersonSuccess(true));

    } catch (error) {
        dispatch(showMessage({
            message: 'Error Occurred!',
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'right' },
            variant: 'error'
        }));
        dispatch(incidentPersonSuccess(false));
        console.error(error.message);
    } finally {
        dispatch(setLoading(false));
    }
};


export const removeIncidentPerson = (id, incidentId, code) => async dispatch => {
    try {
        const loggedInUserId = localStorage.getItem('userId');
        dispatch(setLoading(true));
        await axios.delete(`incident/api/incidentPerson/deleteIncidentPerson/${id}/${incidentId}/${code}`)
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
                    return true;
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
                return dispatch(incidentPersonSuccess(false));
            });
    } catch (e) {
        dispatch(setLoading(false));
        return console.error(e.message);
    }
}

export const getRecentUsedEntities = (code) => async dispatch => {
    try {
        let userId = localStorage.getItem('userId');
        let data = {
            userId,
            code
        }
        await axios.post(`incident/api/incidentPerson/getRecentUsedEntities`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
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
                    message: 'Error Occurred!', autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const setPersonHistoryData = (data) => dispatch => {
    return dispatch(SetPersonHistoryData(data))
}

export const clearPersonhistory = () => dispatch => {
    return dispatch(personHistoryData([]))
}
export const clearPersonInvolmentTagsHistory = () => dispatch => {
    return dispatch(clearInvolmentTagsPersonHistoryData([]))
}

export const getDrivingLicense = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/mugshot/getVehilceDeviceLicense`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setPersonDataFromLicense(response.data));
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    dispatch(personDrivingLicenseDataFalied());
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
                    message: error.message, autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'error'
                }));
            });
    } catch (e) {
        dispatch(showMessage({
            message: e.message, autoHideDuration: 2000,
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
            },
            variant: 'error'
        }));
        return console.error(e.message);
    }

};

const initialState = {
    personSuccess: false,
    incidentPersonSuccess: false,
    persondata: [],
    incidentPersonData: [],
    personHistoryData: [],
    involementTagsHistory: [],
    PersonDataFromLicense: [],
    PersonDrivingLicenseDataSuccess: false,
    isloading: false,
    validate: false,
    unableToValidate: true
};

const personIncidentSlice = createSlice({
    name: 'personIncident',
    initialState,
    reducers: {
        personSuccess: (state, action) => {
            state.personSuccess = action.payload;
        },
        incidentPersonSuccess: (state, action) => {
            state.incidentPersonSuccess = action.payload;
        },
        GetIncidentPersonSuccess: (state, action) => {
            state.incidentPersonData = action.payload;
        },
        SetPersonHistoryData: (state, action) => {
            state.personHistoryData = action.payload;
        },
        personHistoryData: (state, action) => {
            state.personHistoryData = action.payload;
        },
        setInvolmentTagsPersonHistoryData: (state, action) => {
            state.involementTagsHistory = action.payload;
        },
        clearInvolmentTagsPersonHistoryData: (state, action) => {
            state.involementTagsHistory = action.payload;
        },
        setPersonDataFromLicense: (state, action) => {
            state.PersonDataFromLicense = action.payload;
            state.PersonDrivingLicenseDataSuccess = true;
        },
        personDrivingLicenseDataFalied: (state, action) => {
            state.PersonDrivingLicenseDataSuccess = false;
        },
        clearDrivinglicenseData: (state, action) => {
            state.PersonDataFromLicense = [];
            state.PersonDrivingLicenseDataSuccess = false;
        },
        setAddressValidated: (state, action) => {
            state.validate = action.payload.validate;
            state.unableToValidate = action.payload.unableToValidate;
        },

    },
    extraReducers: {}
});

export const {
    personSuccess,
    incidentPersonSuccess,
    GetIncidentPersonSuccess,
    SetPersonHistoryData,
    personHistoryData,
    setInvolmentTagsPersonHistoryData,
    clearInvolmentTagsPersonHistoryData,
    setPersonDataFromLicense,
    personDrivingLicenseDataFalied,
    clearDrivinglicenseData,
    setAddressValidated
} = personIncidentSlice.actions;

export default personIncidentSlice.reducer;