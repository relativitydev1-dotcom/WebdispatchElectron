import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from 'src/app/security';
import { getRecentUsedEntities } from './personCitationSlice';

export const getCitationData = (code, isNewCitation = false) => async dispatch => {
    dispatch(setLoading(true));
    try {
        await axios.get(`admin/api/citation/getCitations/${code}`)
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data))
                    dispatch(setLoading(false));
                    dispatch(getRecentUsedEntities(code));
                    return dispatch(GetCitationSuccess({ data: response.data, isNewCitation }));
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
                    dispatch(setLoading(false));
                }
            })
            .catch(error => {
                dispatch(setLoading(false));
                dispatch(GetCitationSuccess(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const updateCitation = data => async dispatch => {
    try {
        await axios
            .post(`admin/api/citation/updateCitation`, encrypt(JSON.stringify(data)))
            .then(response => {
                response.data = JSON.parse(decrypt(response.data));
                if (response.status === 200) {
                    dispatch(
                        showMessage({
                            message: response.data.message,
                            autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success'
                        })
                    );
                    dispatch(getCitationData(data.code));
                    return;
                } else {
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
                    dispatch(getCitationData(data.code));
                    return;
                }
            })
            .catch(error => {
                return dispatch(
                    showMessage({
                        message: error.message, //text or html
                        autoHideDuration: 2000, //ms
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    })
                );
            });
    } catch (e) {
    }
};

export const removeCitation = (id, code) => async dispatch => {
    try {
        await axios
            .delete(`admin/api/citation/deletecitation/${id}/${code}`)
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(
                        showMessage({
                            message: response.data.message, autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success'
                        })
                    );
                    dispatch(getCitationData(code));
                    return;
                } else {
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
                    dispatch(getCitationData(code));
                    return;
                }
            })
            .catch(error => {
                return dispatch(
                    showMessage({
                        message: error.message, //text or html
                        autoHideDuration: 2000, //ms
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    })
                );
            });
    } catch (e) {
    }
};

export const createCitation = data => async dispatch => {
    try {
        await axios.post(`admin/api/citation/createCitation`, encrypt(JSON.stringify(data))).then(response => {
            if (response.status == 200) {
                response.data = JSON.parse(decrypt(response.data));
                dispatch(
                    showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    })
                );
                // Add a flag to indicate this is a new citation
                dispatch(getCitationData(data.code, true));
                return;
            } else {
                response = JSON.parse(decrypt(response.response.data));
                dispatch(
                    showMessage({
                        message: response.data.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    })
                );
                return;
            }
        }).catch(error => {
            return dispatch(
                showMessage({
                    message: error.message, //text or html
                    autoHideDuration: 2000, //ms
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'
                })
            );
        });
    } catch (e) {
    }
};

export const getRecentSelectedCitationEntityData = (id, flag) => async dispatch => {
    let data = {
        id,
        flag
    }
    return dispatch(setRecentSelectedPersonEntityData(data));
};

export const getDispatchCitationDetails = () => async dispatch => {
    dispatch(dispatchSelectedCitationLoader());
    setTimeout(() => {
        return dispatch(dispatchCitationDetailsSuccess());
    }, 800)
};

export const clearCitationDetails = () => async dispatch => {
    dispatch(setSelectedCitationCall([]));
};

const initialState = {
    citationData: [],
    currentIncident: [],
    selectedCitationCall: [],
    prevCitationCall: [],
    selectedCitationLoader: false,
    dispatchSelectedCitationLoader: false,
    loader: false,
    refreshLoader: false,
    isloading: false,
    driverAddressdata: [],
    AutoSearchData: [],
    SetRecentPersonEntityData: [],
    SetRecentAddressEntityData: [],
    SetRecentVehicleEntityData: [],
    SetRecentSelectedPersonEntityData: [],
    SetRecentSelectedAddressEntityData: [],
    SetRecentSelectedVehicleEntityData: []
};

const citation = createSlice({
    name: 'citation',
    initialState,
    reducers: {
        GetCitationSuccess: (state, action) => {
            const { data, isNewCitation } = action.payload;

            // Always update the main citation data
            state.citationData = data;

            // If this is a new citation or first load
            if (isNewCitation || !state.selectedCitationCall || !state.selectedCitationCall._id) {
                state.selectedCitationCall = data[0];
                state.prevCitationCall = data[0];
                return;
            }

            // For updates to existing incidents
            const currentSelection = state.selectedCitationCall._id;
            const updatedIncident = data?.find(citation => citation._id === currentSelection);

            if (updatedIncident) {
                state.selectedCitationCall = updatedIncident;
                state.prevCitationCall = updatedIncident;
            } else {
                // Delete case - current selection not found, select next available record
                if (data.length > 0) {
                    // Just select the first record when the current selection is deleted
                    state.selectedCitationCall = data[0];
                    state.prevCitationCall = data[0];
                } else {
                    // If no records left, clear selection
                    state.selectedCitationCall = [];
                    state.prevCitationCall = [];
                }
            }
        },
        setSelectedCitationCall: (state, action) => {
            state.selectedCitationCall = action.payload;
        },
        //Edited By Dhirubhai to add loader on incident
        dispatchSelectedCitationLoader: (state, action) => {
            state.selectedCitationLoader = true;
        },
        dispatchCitationDetailsSuccess: (state, action) => {
            state.currentIncident = action.payload;
            state.selectedCitationLoader = false;
        },
        dispatchCitationDetailsError: (state, action) => {
            state.selectedCitationLoader = false;
            state.error = action.payload;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        setRecentPersonEntityData: (state, action) => {
            state.SetRecentPersonEntityData = action.payload;
        },
        setRecentAddressEntityData: (state, action) => {
            state.SetRecentAddressEntityData = action.payload;
        },
        setRecentVehicleUsedEntityData: (state, action) => {
            state.SetRecentVehicleEntityData = action.payload;
        },
        //Added to resolve snackbar issue....
        ClearRecentData: (state, action) => {
            state.SetRecentSelectedVehicleEntityData = action.payload
            state.SetRecentSelectedPersonEntityData = action.payload
        },
        setRecentSelectedPersonEntityData: (state, action) => {
            var flag = action.payload.flag
            switch (flag) {
                case "Person":
                    state.SetRecentSelectedPersonEntityData = state.SetRecentPersonEntityData.filter(x => x.data.entity.personId == action.payload.id);
                    break;
                case "Address":
                    state.SetRecentSelectedAddressEntityData = state.SetRecentAddressEntityData.filter(x => x.data.entity.uniqueId == action.payload.id);
                    break;
                case "Vehicle":
                    state.SetRecentSelectedVehicleEntityData = state.SetRecentVehicleEntityData.filter(x => x.data.entity.vehicleId == action.payload.id);
                    break;
                default:
                    break;
            }
        },
    },
    extraReducers: {}
});

export const {
    GetCitationSuccess, setSelectedCitationCall, dispatchSelectedCitationLoader,
    dispatchCitationDetailsSuccess, dispatchCitationDetailsError, dispatchRefreshLoader, dispatchRefreshIncidentsSuccess,
    setLoading, addressEditListSuccess,
    setRecentPersonEntityData, setRecentAddressEntityData,
    setRecentSelectedPersonEntityData, setRecentVehicleUsedEntityData, ClearRecentData
} = citation.actions;

export default citation.reducer;