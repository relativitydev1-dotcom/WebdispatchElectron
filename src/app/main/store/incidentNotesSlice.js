import { createSlice } from "@reduxjs/toolkit";
import { showMessage } from "app/store/fuse/messageSlice";
import axios from "axios";
import { setLoading, getIncidentData } from './incidentSlice';
import { decrypt, encrypt } from "../../security/crypto";

export const saveNote = (data, user) => async (dispatch) => {
  try {
    dispatch(setLoading(true));
    await axios
      .post(`incident/api/incidentNotes/createIncidentNotes`, encrypt(JSON.stringify(data)))
      .then(async (response) => {
        if (response.status === 200) {
          response.data = JSON.parse(decrypt(response.data));
          dispatch(setLoading(false));
          dispatch(
            showMessage({
              message: response.data.message,
              autoHideDuration: 2000,
              anchorOrigin: {
                vertical: "top",
                horizontal: "right",
              },
              variant: "success",
            })
          );
          data.noteDateTime = response.data.data.noteDateTime;
          dispatch(getIncidentData(data.code, user.data.id));
          return dispatch(addNoteSuccess(true));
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
        return dispatch(addNoteError(error));
      });
  }
  catch (e) {
    dispatch(setLoading(false));
    return console.error(e.message);
  }
};

export const UpdateNote = (data, user) => async dispatch => {
  try {
    dispatch(setLoading(true));
    await axios.post(`incident/api/incidentNotes/updateIncidentNotes`, encrypt(JSON.stringify(data)))
      .then(response => {
        if (response.status === 200) {
          response.data = JSON.parse(decrypt(response.data));
          dispatch(setLoading(false));
          dispatch(showMessage({
            message: response.data.message, autoHideDuration: 2000,
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'right'
            },
            variant: 'success'
          }));
          dispatch(getIncidentData(data.code, user.data.id));
          return dispatch(addNoteSuccess(true));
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
        return dispatch(addNoteSuccess(false));
      });
  }
  catch (e) {
    dispatch(setLoading(false));
    return console.error(e.message);
  }
};

export const removeIncidentNotes = (noteId, incidentid, code) => async dispatch => {
  try {
    const loggedInUserId = localStorage.getItem('userId')
    dispatch(setLoading(true));
    await axios.delete(`incident/api/incidentNotes/deleteIncidentNotes/${noteId}/${incidentid}/${code}`)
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
          dispatch(setLoading(false));
          res = JSON.parse(decrypt(res.response.data));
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
        return dispatch(addNoteSuccess(false));
      });
  }
  catch (e) {
    dispatch(setLoading(false));
    return console.error(e.message);
  }
}

const initialState = {
  addNoteSuccess: false,
  incidentNotesData: [],
};

const incidentNotesSlice = createSlice({
  name: "incidentNotes",
  initialState,
  reducers: {
    addNoteSuccess: (state, action) => {
      state.addNoteSuccess = true;
    },
    addNoteError: (state, action) => {
      state.addNoteSuccess = false;
      state.error = action.payload;
    },
    GetIncidentNotesSuccess: (state, action) => {
      state.incidentNotesData = action.payload;
    },
  },
  extraReducers: {},
});

export const { addNoteSuccess, addNoteError, GetIncidentNotesSuccess } = incidentNotesSlice.actions;

export default incidentNotesSlice.reducer;