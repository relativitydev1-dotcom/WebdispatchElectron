import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';
import { dispatchLoader, dispatchLoaderFalse, getDispatchCallDetails } from './dispatchCallSlice';
import { isEmptyOrNull } from '../utils/utils';

export const getVehicleDetails = (searchText) => async dispatch => {
    try {
        await axios.post(`admin/api/vehicleSearch/vehicleDetails`, encrypt(JSON.stringify(searchText)), {

        })
            .then(response => {
                dispatch(vehicleListSuccess1(JSON.parse(decrypt(response.data))));
                if (response.status === 200) {
                    dispatch(showMessage({
                        message: 'Vehicle details found.', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                }
                else {
                    dispatch(showMessage({
                        message: 'Vehicle details not found.', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }));
                }

            })
            .catch(error => {
                dispatch(vehicleListError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const getVehicleSearchDetails = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/vehicleSearch/getvehiclebysearch`, encrypt(JSON.stringify(data)), {

        })
            .then(response => {
                if (response.status === 200) {
                    return dispatch(vehicleListSuccess(JSON.parse(decrypt(response.data))))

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
                    return dispatch(vehicleSearchListSuccess([]));

                }
            }).catch(error => {
                return dispatch(vehicleSearchListSuccess([]))
            });
    } catch (e) {
        return console.error(e.message);
    }

};

export const clearVehicleSearchData = () => dispatch => {
    return dispatch(vehicleSearchListSuccess([]))
}

export const getVehicleSearchDetailsCopy = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/vehicleSearch/getvehiclebysearchCopy`, encrypt(JSON.stringify(data)), {

        })
            .then(response => {
                if (response.status === 200) {
                    return dispatch(vehicleListSuccessCopy(JSON.parse(decrypt(response.data))))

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
                    return dispatch(vehicleSearchListSuccessCopy([]));

                }
            }).catch(error => {
                return dispatch(vehicleSearchListSuccessCopy([]))
            });
    } catch (e) {
        return console.error(e.message);
    }

};

export const clearVehicleSearchDataCopy = () => dispatch => {
    return dispatch(vehicleSearchListSuccessCopy([]))
}

export const GetVehicleMakeList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchvehicle/GetVehicleMakeList`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessVehicleMakeList(response));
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
                    return dispatch(ErrorVehicleMakeList());
                }
            })
            .catch(error => {
                return dispatch(ErrorVehicleMakeList());
            });
    } catch (e) {
        dispatch(ErrorVehicleMakeList());
        return console.error(e.message);
    }
};

export const GetVehicleTagTypeList = () => async dispatch => {
    try {

        return axios.get(`dispatch/api/dispatchvehicle/GetVehicleTagTypeList`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessVehicleTagTypeList(response));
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
                    return dispatch(ErrorVehicleTagTypeList());
                }
            })
            .catch(error => {
                return dispatch(ErrorVehicleTagTypeList());
            });
    } catch (e) {
        dispatch(ErrorVehicleTagTypeList());
        return console.error(e.message);
    }
};

export const getMongoVehicleTagStateList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getVehicleTagState`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessMongoVehicleTagStateList(response));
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
                    return dispatch(ErrorMongoVehicleTagStateList());
                }
            })  
            .catch(error => {
                return dispatch(ErrorMongoVehicleTagStateList());
            });
    } catch (e) {
        dispatch(ErrorMongoVehicleTagStateList());
        return console.error(e.message);
    }
};

export const getMongoVehicleTagYearList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getVehicleTagYear`,
            {

            })  
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessMongoVehicleTagYearList(response));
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
                    return dispatch(ErrorMongoVehicleTagYearList());    
                }
            })  
            .catch(error => {
                return dispatch(ErrorMongoVehicleTagYearList());
            });
    } catch (e) {
        dispatch(ErrorMongoVehicleTagYearList());
        return console.error(e.message);
    }   
};

export const getMongoVehicleTagTypeList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getVehicleTagType`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessMongoVehicleTagTypeList(response));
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
                    return dispatch(ErrorMongoVehicleTagTypeList());
                }   
            })  
            .catch(error => {
                return dispatch(ErrorMongoVehicleTagTypeList());
            });
    } catch (e) {
        dispatch(ErrorMongoVehicleTagTypeList());
        return console.error(e.message);
    }   
};

export const getMongoVehicleStyleList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getVehicleStyle`,
            {       

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessMongoVehicleStyleList(response));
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
                    return dispatch(ErrorMongoVehicleStyleList());
                }       
            })  
            .catch(error => {
                return dispatch(ErrorMongoVehicleStyleList());
            });
    } catch (e) {
        dispatch(ErrorMongoVehicleStyleList());
        return console.error(e.message);
    }   
};

export const getMongoVehicleMakeList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getNCICVehicleMake`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessMongoVehicleMakeList(response));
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
                    return dispatch(ErrorMongoVehicleMakeList());
                }
            })
            .catch(error => {
                return dispatch(ErrorMongoVehicleMakeList());
            });
    } catch (e) {
        dispatch(ErrorMongoVehicleMakeList());
        return console.error(e.message);
    }
};

export const getMongoVehicleModelList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getNCICVehicleModel`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessMongoVehicleModelList(response));
                }
            })
            .catch(error => {
                return dispatch(ErrorMongoVehicleModelList());
            });
    } catch (e) {
        dispatch(ErrorMongoVehicleModelList());
        return console.error(e.message);
    }
};

export const getMongoVehicleColorList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getVehicleColor`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessMongoVehicleColorList(response));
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
                    return dispatch(ErrorMongoVehicleColorList());
                }
            })
            .catch(error => {
                return dispatch(ErrorMongoVehicleColorList());
            });
    } catch (e) {
        dispatch(ErrorMongoVehicleColorList());
        return console.error(e.message);
    }
}

export const GetVehicleColorList = () => async dispatch => {
    try {

        return axios.get(`dispatch/api/dispatchvehicle/GetVehicleColorList`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessVehicleColorList(response));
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
                    return dispatch(ErrorVehicleColorList());
                }
            })
            .catch(error => {
                return dispatch(ErrorVehicleColorList());
            });
    } catch (e) {
        dispatch(ErrorVehicleColorList());
        return console.error(e.message);
    }
};

export const GetVehicleStyleList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchvehicle/GetVehicleStyleList`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessVehicleStyleList(response));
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
                    return dispatch(ErrorVehicleStyleList());
                }
            })
            .catch(error => {
                return dispatch(ErrorVehicleStyleList());
            });
    } catch (e) {
        dispatch(ErrorVehicleStyleList());
        return console.error(e.message);
    }
};

export const GetVehicleModelsAllList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchvehicle/GetVehicleModelsAllList`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(SuccessVehicleModelsAllList(response));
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
                    return dispatch(ErrorVehicleModelsAllList());
                }
            })
            .catch(error => {
                return dispatch(ErrorVehicleModelsAllList());
            });
    } catch (e) {
        dispatch(ErrorVehicleModelsAllList());
        return console.error(e.message);
    }
};

export const GetTagStateList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchvehicle/GetTagStateList`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(TagStateList(response));
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    return dispatch(showMessage({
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
                return
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const GetVehicleYearsList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchvehicle/GetVehicleYearsList`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(VehicleYearsList(response));
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    return dispatch(showMessage({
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
                return;
            });
    } catch (e) {
        return console.error(e.message);
    }
};

// export const getVehicleOptionsListFromMongo = () => async dispatch => {
//     try {
//         return axios.get(`admin/api/masters/getVehicleOptionsListFromMongo`,
//             {

//             })
//             .then(async (response) => {
//                 if (response.status === 200) {
//                     response = JSON.parse(decrypt(response.data));
//                     return dispatch(SuccessVehicleOptionsListFromMongo(response));
//                 }
//                 else {
//                     response = JSON.parse(decrypt(response.response.data));
//                     return dispatch(showMessage({
//                         message: response.data.message,
//                         autoHideDuration: 2000,
//                     }));
//                 }
//             })
//             .catch(error => {
//                 return dispatch(ErrorVehicleOptionsListFromMongo());
//             });
//     } catch (e) {
//         return console.error(e.message);
//     }
// };

export const getVehicleOptionsListFromDB = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchvehicle/getVehicleOptionsListFromDB`,
            {

            })
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(VehicleYearsList(response.data.vehicleYearsList));
                    dispatch(TagStateList(response.data.vehicleTagStateList));
                    dispatch(SuccessVehicleModelsAllList(response.data.vehicleModelList));
                    dispatch(SuccessVehicleMakeList(response.data.vehicleMakeList));
                    dispatch(SuccessVehicleStyleList(response.data.vehicleStyleList));
                    dispatch(SuccessVehicleColorList(response.data.vehicleColorList));
                    dispatch(SuccessVehicleTagTypeList(response.data.vehicleTagTypeList));
                    return;
                }
                else {
                    // response = JSON.parse(decrypt(response.response.data));
                    // dispatch(showMessage({
                    //     message: response.data.message,
                    //     autoHideDuration: 2000,
                    //     anchorOrigin: {
                    //         vertical: 'top',
                    //         horizontal: 'right'
                    //     },
                    //     variant: 'warning'

                    // }))
                    return dispatch(ErrorVehicleMakeList());
                }
            })
            .catch(error => {
                return dispatch(ErrorVehicleMakeList());
            });
    } catch (e) {
        dispatch(ErrorVehicleMakeList());
        return console.error(e.message);
    }
};

export const AddVehicleInvolved = (data) => async dispatch => {
    try {
        dispatch(dispatchLoader())
        const callID = data.CallID
        await axios.post(`dispatch/api/dispatchvehicle/AddVehicleInvolved`, encrypt(JSON.stringify(data)))
            .then(response => {
                dispatch(dispatchLoaderFalse())
                if (response.status === 200) {
                    dispatch(showMessage({
                        message: "Associated Vehicle Added Successfully.",
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'

                    }))
                    response.data = JSON.parse(decrypt(response.data))
                    dispatch(getDispatchCallDetails(callID, true))
                    return dispatch(SuccessVehicleInvolved())
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    dispatch(showMessage({
                        message: response.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'

                    }))
                    return dispatch(ErrorVehicleInvolved([]));

                }
            }).catch(error => {
                dispatch(setLoading(false))
                return dispatch(showMessage({
                    message: error.message,
                    autoHideDuration: 2000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'

                }))
            });
    } catch (e) {
        dispatch(dispatchLoaderFalse())
        dispatch(setLoading(false))
        return dispatch(showMessage({
            message: error.message,
            autoHideDuration: 2000,
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
            },
            variant: 'warning'

        }))
    }
};

export const GetVehicleSearch = (TagNumber, vin) => async dispatch => {
    try {
        dispatch(setLoading(true))
        await axios.post(`dispatch/api/dispatchvehicle/VehicleSearch`, encrypt(JSON.stringify({
            "TagNumber": TagNumber.toUpperCase(),
            "vin": vin
        })), {

        })
            .then(response => {
                dispatch(setLoading(false))
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data))
                    if (response.data.vehicleResultList.length !== 0)
                        return dispatch(setvehicleSearchData(response.data.vehicleResultList))
                    else
                        return dispatch(showMessage({
                            message: "data not found",
                            autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'center'
                            },
                            variant: 'warning'
                        }))
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    return dispatch(showMessage({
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
                dispatch(setLoading(false))
                return;
            });
    } catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const GetVehicleByID = (VehicleID) => async dispatch => {
    try {
        dispatch(setLoading(true))
        return axios.get(`dispatch/api/dispatchvehicle/GetVehicleByID/${VehicleID}`)
            .then(async (response) => {
                dispatch(setLoading(false))
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(setVehicleDetails(response));
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    return dispatch(showMessage({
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
                dispatch(setLoading(false))
                return;
            });
    } catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const SetTrafficStopAssociatedVehicle = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        if (!isEmptyOrNull(data)) {
            dispatch(setTrafficStopAssociatedVehicle(data));
            return dispatch(setLoading(false));
        };
    } catch (error) {
        console.log('error', error);
    }
};

const initialState = {
    vehiclesuccess: false,
    vehicledata: [],

    vehiclesuccess1: false,
    vehicledata1: [],

    vehiclesuccessCopy: false,
    vehicledataCopy: [],

    vehicleerror: {
        username: null,
        password: null
    },

    MongoVehicleTagStateList: [],
    MongoVehicleTagYearList: [],
    MongoVehicleTagTypeList: [],
    MongoVehicleMakeList: [],
    MongoVehicleModelList: [],
    MongoVehicleStyleList: [],
    MongoVehicleColorList: [],
    
    
    ////////////19-1-24
    VehicleMakeList: [],
    VehicleTagTypeList: [],
    VehicleColorList: [],
    VehicleStyleList: [],
    VehicleModelsAllList: [],
    veicleehicleInvolvedSuccess: null,

    VehicleYearsList: [],
    TagStateList: [],
    isloading: false,

    vehicleSearchData: [],
    vehicleDetails: null,
    TrafficStopAssociatedVehicle: [],
};


const vehicleSlice = createSlice({
    name: 'vehicle',
    initialState,
    reducers: {
        vehicleListSuccess: (state, action) => {
            state.vehiclesuccess = true;
            state.vehicledata = action.payload;
        },
        vehicleListSuccess1: (state, action) => {
            state.vehiclesuccess1 = true;
            state.vehicledata1 = action.payload;
        },
        vehicleListError: (state, action) => {
            state.vehiclesuccess = false;
            state.vehicledata = [];
        },
        vehicleSearchListSuccess: (state, action) => {
            state.vehiclesuccess = true;
            state.vehicledata = [];
        },
        vehicleListSuccessCopy: (state, action) => {
            state.vehiclesuccessCopy = true;
            state.vehicledataCopy = action.payload;
        },
        vehicleSearchListSuccessCopy: (state, action) => {
            state.vehiclesuccessCopy = true;
            state.vehicledataCopy = [];
        },
        SuccessMongoVehicleTagStateList: (state, action) => {
            state.MongoVehicleTagStateList = action.payload;
        },
        ErrorMongoVehicleTagStateList: (state, action) => {
            state.MongoVehicleTagStateList = [];
        },
        SuccessMongoVehicleTagYearList: (state, action) => {
            state.MongoVehicleTagYearList = action.payload;
        },
        ErrorMongoVehicleTagYearList: (state, action) => {
            state.MongoVehicleTagYearList = [];
        },
        SuccessMongoVehicleTagTypeList: (state, action) => {
            state.MongoVehicleTagTypeList = action.payload;
        },
        ErrorMongoVehicleTagTypeList: (state, action) => {
            state.MongoVehicleTagTypeList = [];
        },
        SuccessMongoVehicleStyleList: (state, action) => {
            state.MongoVehicleStyleList = action.payload;
        },
        ErrorMongoVehicleStyleList: (state, action) => {
            state.MongoVehicleStyleList = [];
        },
        SuccessMongoVehicleMakeList: (state, action) => {
            state.MongoVehicleMakeList = action.payload;
        },
        ErrorMongoVehicleMakeList: (state, action) => {
            state.MongoVehicleMakeList = [];
        },
        SuccessMongoVehicleModelList: (state, action) => {
            state.MongoVehicleModelList = action.payload;
        },
        ErrorMongoVehicleModelList: (state, action) => {
            state.MongoVehicleModelList = [];
        },
        SuccessVehicleMakeList: (state, action) => {
            state.VehicleMakeList = action.payload;
        },
        ErrorVehicleMakeList: (state, action) => {
            state.VehicleMakeList = [];
        },
        SuccessVehicleTagTypeList: (state, action) => {
            state.VehicleTagTypeList = action.payload;
        },
        ErrorVehicleTagTypeList: (state, action) => {
            state.VehicleTagTypeList = [];
        },
        SuccessVehicleColorList: (state, action) => {
            state.VehicleColorList = action.payload;
        },
        SuccessMongoVehicleColorList: (state, action) => {
            state.MongoVehicleColorList = action.payload;
        },
        ErrorVehicleColorList: (state, action) => {
            state.VehicleColorList = [];
        },
        ErrorMongoVehicleColorList: (state, action) => {
            state.MongoVehicleColorList = [];
        },
        SuccessVehicleStyleList: (state, action) => {
            state.VehicleStyleList = action.payload;
        },
        ErrorVehicleStyleList: (state, action) => {
            state.VehicleStyleList = [];
        },
        SuccessVehicleModelsAllList: (state, action) => {
            state.VehicleModelsAllList = action.payload;
        },
        ErrorVehicleModelsAllList: (state, action) => {
            state.VehicleModelsAllList = [];
        },
        SuccessVehicleInvolved: (state, action) => {
            state.veicleehicleInvolvedSuccess = true;
        },
        ErrorVehicleInvolved: (state, action) => {
            state.veicleehicleInvolvedSuccess = false;
        },
        TagStateList: (state, action) => {
            state.TagStateList = action.payload;
        },
        VehicleYearsList: (state, action) => {
            state.VehicleYearsList = action.payload;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        setvehicleSearchData: (state, action) => {
            state.vehicleSearchData = action.payload;
        },
        clearSearchData: (state, action) => {
            state.vehicleSearchData = [];
        },
        setVehicleDetails: (state, action) => {
            state.vehicleDetails = action.payload
        },
        clearVehicleDetails: (state, action) => {
            state.vehicleDetails = null;
        },
        setTrafficStopAssociatedVehicle: (state, action) => {
            state.TrafficStopAssociatedVehicle = [action.payload];
        },
    },
    extraReducers: {}
});

export const {
    vehicleListSuccess,
    vehicleListSuccess1,
    vehicleListError,
    vehicleSearchListSuccess,
    vehicleListSuccessCopy,
    vehicleSearchListSuccessCopy,
    SuccessMongoVehicleTagStateList,
    ErrorMongoVehicleTagStateList,
    SuccessMongoVehicleTagYearList,
    ErrorMongoVehicleTagYearList,
    SuccessMongoVehicleTagTypeList,
    ErrorMongoVehicleTagTypeList,
    SuccessMongoVehicleStyleList,
    ErrorMongoVehicleStyleList,
    SuccessMongoVehicleMakeList,
    ErrorMongoVehicleMakeList,
    SuccessMongoVehicleModelList,
    ErrorMongoVehicleModelList,
    SuccessVehicleMakeList,
    ErrorVehicleMakeList,
    SuccessVehicleTagTypeList,
    ErrorVehicleTagTypeList,
    SuccessMongoVehicleColorList,
    ErrorMongoVehicleColorList,
    SuccessVehicleColorList,
    ErrorVehicleColorList,
    ErrorVehicleStyleList,
    SuccessVehicleStyleList,
    SuccessVehicleModelsAllList,
    ErrorVehicleModelsAllList,
    ErrorVehicleInvolved,
    SuccessVehicleInvolved,
    TagStateList,
    VehicleYearsList,
    setLoading,
    setvehicleSearchData,
    clearSearchData,
    setVehicleDetails,
    clearVehicleDetails,
    setTrafficStopAssociatedVehicle
} = vehicleSlice.actions;

export default vehicleSlice.reducer;
