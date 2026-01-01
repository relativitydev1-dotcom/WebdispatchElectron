import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { getIncidentData, setLoading } from './incidentSlice';
import { encrypt, decrypt } from '../../security/crypto';

const initialState = {
    success: false,
    error: { contact: {} },
    uploadFileObj: null,
    savedFileObj: [],
    savedFileView: [],
    incidentFiles: [],
    deleteSuccess: false,
    incidentsFiles: [],
};

const fileUploadSlice = createSlice({
    name: 'incidentFileUpload',
    initialState,
    reducers: {
        setSAVEDFILEOBJLIST: (state, action) => void (state.savedFileObj = action.payload),
        setSAVEDFILEOBJ: (state, action) => void (state.savedFileView = action.payload),
        setUPLOADFILEOBJ: (state, action) => void (state.uploadFileObj = action.payload),
        Clearuploadfile: (state) => void (state.uploadFileObj = null),
        setUPLOADSUCCESS: (state, action) => void (state.success = action.payload),
        getIncidentFileSuccess: (state, action) => void (state.incidentFiles = action.payload),
        setDeleteSucess: (state, action) => void (state.deleteSuccess = action.payload),
        getIncidentFilesSuccess: (state, action) => void (state.incidentsFiles = action.payload),
    },
});

export default fileUploadSlice.reducer;

export const {
    setUPLOADFILEOBJ,
    setSAVEDFILEOBJLIST,
    setSAVEDFILEOBJ,
    setUPLOADSUCCESS,
    getIncidentFileSuccess,
    setDeleteSucess,
    getIncidentFilesSuccess,
    Clearuploadfile,
} = fileUploadSlice.actions;

const showMessageWithVariant = (dispatch, message, variant = 'success') => {
    dispatch(
        showMessage({
            message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'right' },
            variant,
        })
    );
};

export const updateFile = (data, user) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        const res = await axios.post(
            'incident/api/incidentFile/updateIncidentFile',
            encrypt(JSON.stringify(data))
        );

        dispatch(setLoading(false));
        if (res.status === 200) {
            const responseData = JSON.parse(decrypt(res.data));
            showMessageWithVariant(dispatch, responseData.message);
            dispatch(getIncidentData(data.code, user.data.id));
            dispatch(getIncidentFilesSuccess(true));
        } else {
            const responseData = JSON.parse(decrypt(res.response.data));
            showMessageWithVariant(dispatch, responseData.message, 'warning');
        }
    } catch (e) {
        dispatch(setLoading(false));
        showMessageWithVariant(dispatch, 'Error Occurred!', 'error');
        dispatch(getIncidentFilesSuccess(false));
        console.error(e.message);
    }
};

export const deleteFileFromAws = (incidentId, fileKey, code, fileId) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        const fileDeleteResponse = await axios.post('fileupload/deleteFileWithKey', { key: fileKey });

        if (fileDeleteResponse.status === 200) {
            const deleteRes = await axios.post(
                'incident/api/incidentFile/deleteIncidentFile',
                encrypt(JSON.stringify({ incidentId, code, fileKey, fileId }))
            );

            dispatch(setLoading(false));

            if (deleteRes.status === 200) {
                const resData = JSON.parse(decrypt(deleteRes.data));
                showMessageWithVariant(dispatch, resData.message);
                const userId = localStorage.getItem('userId');
                dispatch(getIncidentData(code, userId));
            } else {
                showMessageWithVariant(dispatch, 'File delete failed', 'warning');
            }
        } else {
            showMessageWithVariant(dispatch, 'File delete failed', 'error');
        }
    } catch (e) {
        dispatch(setLoading(false));
        dispatch(setDeleteSucess(false));
        showMessageWithVariant(dispatch, 'File delete failed', 'error');
        console.error(e.message);
    }
};

export const uploadFileObjList = (formData, user, incidentId, item) => async (dispatch) => {
    try {
        dispatch(setLoading(true));

        const uploadRes = await axios.post(
            `fileupload/uploadMultipleFiles/incident/${item.code}/incidentFile`,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        );

        if (uploadRes.status === 400) {
            dispatch(setLoading(false));
            return showMessageWithVariant(dispatch, uploadRes, 'error');
        }

        const attachments = uploadRes.data;

        const createRes = await axios.post(
            'incident/api/incidentFile/createIncidentFile',
            encrypt(JSON.stringify({ incidentId, attachments, description: item.description, code: item.code }))
        );

        dispatch(setLoading(false));

        if (createRes.status === 200) {
            const decrypted = JSON.parse(decrypt(createRes.data));
            showMessageWithVariant(dispatch, decrypted.message);
            dispatch(getIncidentData(item.code, user.data.id));
            dispatch(setUPLOADSUCCESS(true));
        } else {
            const decrypted = JSON.parse(decrypt(createRes.response.data));
            showMessageWithVariant(dispatch, decrypted.message, 'warning');
        }
    } catch (err) {
        dispatch(setLoading(false));
        showMessageWithVariant(dispatch, 'Files upload failed.', 'warning');
    }
};

export const getSavedFileObjList = () => async (dispatch) => {
    try {
        const response = await axios.get('fileupload/listObjects', {
            headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${localStorage.getItem('jwt_access_token')}`,
            },
        });
        dispatch(setSAVEDFILEOBJLIST(response.data.Contents));
    } catch (e) {
        console.error(e.message);
    }
};

export const getSavedFileObj = (key) => async (dispatch) => {
    try {
        if (!key || key.length === 0) {
            return dispatch(setSAVEDFILEOBJ([]));
        }

        const response = await axios.get(`fileupload/getObject?fileKey=${key}`, {
            headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${localStorage.getItem('jwt_access_token')}`,
            },
        });
        dispatch(setSAVEDFILEOBJ(response.data));
    } catch (e) {
        console.error(e.message);
    }
};

export const uploadFileObject = (fileData) => (dispatch) => {
    dispatch(setUPLOADFILEOBJ(fileData));
};

export const clearuploadfileobject = () => (dispatch) => {
    dispatch(Clearuploadfile());
};