import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';
import { addSearchLog, dispatchLoader, dispatchLoaderFalse, dispatchSelectedCallLoader, getDispatchCallDetails } from './dispatchCallSlice';
import { isEmptyOrNull } from '../utils/utils';
import { logoutUser } from 'src/app/auth/store/userSlice';

export const getPersonDetails = (searchText) => async dispatch => {
    try {
        await axios.post(`admin/api/personMaster/personDetails`, encrypt(JSON.stringify(searchText)))
            .then(response => {
                dispatch(personListSuccess(JSON.parse(decrypt(response.data))));
                if (response.status === 200) {
                    dispatch(showMessage({
                        message: 'Person details found.', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                }
                else {
                    dispatch(showMessage({
                        message: 'Person details not found.', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }));
                }

            })
            .catch(error => {
                dispatch(personListError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const getPersonMasterDetails = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/personMaster/getpersonbysearch`, encrypt(JSON.stringify(data)), {

        })
            .then(response => {
                if (response.status === 200) {
                    return dispatch(personListSuccess(JSON.parse(decrypt(response.data))))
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
                    return dispatch(personListSuccess([]));

                }
            }).catch(error => {
                return dispatch(personListError([]));

            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const clearPersonSearchData = () => dispatch => {
    return dispatch(personListError([]))
};

export const getPersonMasterDetailsCopy = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/personMaster/getpersonbysearchCopy`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    return dispatch(personListSuccessCopy(JSON.parse(decrypt(response.data))))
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
                    return dispatch(personListSuccessCopy([]));
                }
            }).catch(error => {
                return dispatch(personListError([]));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const clearPersonSearchDataCopy = () => dispatch => {
    return dispatch(personListError([]))
};

export const setGlobalPersonDetails = (data) => dispatch => {
    return dispatch(SetGlobalPersonDetails(data))
};

export const loginNcic = (data) => async (dispatch) => {
    try {
        await axios.post(`dispatch/api/ncic/login`, encrypt(JSON.stringify(data)))
            .then(async (res) => {
                if (res.status == 200) {
                    res.data = await JSON.parse(decrypt(res.data));
                    localStorage.setItem("ncicSessionID", res.data.sessionID)
                    dispatch(setNcicLoginSuccess(true))
                }
                else {
                    res = JSON.parse(decrypt(res.response.data));
                    dispatch(setNcicLoginSuccess(false))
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
                dispatch(setNcicLoginSuccess(false))
                return console.error(error);
            });
    }
    catch (e) {
        dispatch(setNcicLoginSuccess(false))
        return console.error(e.message);
    }
};

export const NcicLogOff = (data) => async (dispatch) => {
    try {
        dispatch(dispatchLoader())
        await axios.post(`dispatch/api/ncic/ncicLogoff`, encrypt(JSON.stringify(data)))
            .then(async (res) => {
                if (res.status == 200) {
                    dispatch(dispatchLoaderFalse())
                    localStorage.removeItem("ncicSessionID")
                    dispatch(showMessage({
                        message: "ncic logoff successfully",
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }))
                    dispatch(logoutUser());
                    dispatch(setNcicLoginSuccess(false))
                }
                else {
                    dispatch(dispatchLoaderFalse())
                    dispatch(logoutUser());
                    //res = JSON.parse(decrypt(res.response.data));
                    dispatch(setNcicLoginSuccess(false))
                    // dispatch(showMessage({
                    //     message: "",
                    //     autoHideDuration: 2000,
                    //     anchorOrigin: {
                    //         vertical: 'top',
                    //         horizontal: 'right'
                    //     },
                    //     variant: 'warning'
                    // }))
                }
            }).catch(error => {
                dispatch(dispatchLoaderFalse())
                dispatch(logoutUser());
                dispatch(setNcicLoginSuccess(false))
                return console.error(error);
            });
    }
    catch (e) {
        dispatch(dispatchLoaderFalse())
        dispatch(logoutUser());
        dispatch(setNcicLoginSuccess(false))
        return console.error(e.message);
    }
};

export const CheckNcicSession = (defaultAgency, ncicUserName, ncicPassword) => async dispatch => {
    try {
        const sessionid = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");
        if (sessionid !== null) {
            await axios.get(`dispatch/api/ncic/CheckSession/${sessionid}`, {
                headers: {
                    'Content-Type': 'application/json',
                }
            })
                .then(response => {
                    if (response.status === 200) {
                        response.data = JSON.parse(decrypt(response.data));
                        if (response.data.SessionExpired === true) {
                            dispatch(setNcicLoginSuccess(true))
                        }
                        else {
                            const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
                            dispatch(loginNcic({
                                "sessionID": "",
                                "CSN_UserID": ncicUserName,
                                "Password": ncicPassword,
                                "DAC": "JBPA",
                                "ORI": "AR01601A1",
                                "Source": "Postman",
                                AgencyCode: defaultAgency,
                                rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
                                RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
                            }));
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
                        dispatch(setNcicLoginSuccess(false))
                    }
                })
                .catch(error => {
                    dispatch(setNcicLoginSuccess(false))
                });
        } else {
            const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
            dispatch(loginNcic({
                "sessionID": "",
                "CSN_UserID": ncicUserName,
                "Password": ncicPassword,
                "DAC": "JBPA",
                "ORI": "AR01601A1",
                "Source": "Postman",
                //"AgencyCode": "AgencyTest",
                AgencyCode: defaultAgency,
                rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
                RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
            }));
        }

    } catch (e) {
        dispatch(setNcicLoginSuccess(false))
        return console.error(e.message);
    }
};

export const PersonSearchByName = (data, searchLog) => async (dispatch) => {
    const ncicSessionId = localStorage.getItem("ncicSessionID")
    if (ncicSessionId !== null && data !== null) {
        data.SessionID = ncicSessionId
        data.searchString = data.FirstName + ' ' + data.MiddleName + ' ' + data.LastName + ', ' + data.Sex + ', ' + data.DOB;
        data.Source = process.env.REACT_APP_SOURCE;
        try {
            await axios.post(`dispatch/api/ncic/PersonSearchByName`, encrypt(JSON.stringify(data)))
                .then(async (res) => {
                    if (res.status == 200) {
                        res.data = await JSON.parse(decrypt(res.data));
                        // here we need write the setPersonData method.
                        data.MessageID = res.data.MessageID;
                        dispatch(setNCICPersonSearchSucees(false))
                        dispatch(setNcicPersonTimer(true));
                        dispatch(showMessage({
                            message: `PersonSearchByName submitted. MessageID: ${res.data.MessageID}`, autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success',
                        }));
                        searchLog.MessageID = res.data.MessageID;
                        searchLog.SearchParameters = data.searchString;
                        // dispatch(addSearchLog(searchLog));
                    }
                    else {
                        dispatch(setNCICPersonSearchSucees(false))
                        res = JSON.parse(decrypt(res.response.data));
                        dispatch(showMessage({
                            message: "PersonSearchByName failed",
                            autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'warning'
                        }))
                    }
                }).catch(error => {
                    dispatch(setNCICPersonSearchSucees(false))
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
        }
        catch (e) {
            dispatch(setNCICPersonSearchSucees(false))
            return dispatch(showMessage({
                message: e.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning'
            }))
        }
    }
};

export const PersonSearchByDL = (data, searchLog) => async (dispatch) => {
    const ncicSessionId = localStorage.getItem("ncicSessionID")
    if (ncicSessionId !== null && data !== null) {
        data.SessionID = ncicSessionId
        data.searchString = data.DL + ', ' + data.DLState
        data.Source = process.env.REACT_APP_SOURCE;
        try {
            await axios.post(`dispatch/api/ncic/PersonSearchByDL`, encrypt(JSON.stringify(data)))
                .then(async (res) => {
                    if (res.status == 200) {
                        res.data = await JSON.parse(decrypt(res.data));
                        data.MessageID = res.data.MessageID
                        dispatch(setNCICPersonSearchSucees(false))
                        dispatch(setNcicPersonTimer(true));
                        dispatch(showMessage({
                            message: `PersonSearchByDL submitted. MessageID: ${res.data.MessageID}`, autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success',
                        }));
                        searchLog.MessageID = res.data.MessageID;
                        searchLog.SearchParameters = data.searchString;
                        // dispatch(addSearchLog(searchLog));
                    }
                    else {
                        res = JSON.parse(decrypt(res.response.data));
                        dispatch(setNCICPersonSearchSucees(false))
                    }
                }).catch(error => {
                    dispatch(setNCICPersonSearchSucees(false))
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
        }
        catch (e) {
            dispatch(setNCICPersonSearchSucees(false))
            return dispatch(showMessage({
                message: e.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning'
            }))
        }
    }
};

export const VehicleSearchLicense = (data, searchLog) => async (dispatch) => {
    const ncicSessionId = localStorage.getItem("ncicSessionID")
    if (ncicSessionId !== null && data !== null) {
        data.SessionID = ncicSessionId
        data.searchString = data.LicenseState + ', ' + data.LicenseNum;
        data.Source = process.env.REACT_APP_SOURCE;
        try {
            await axios.post(`dispatch/api/ncic/VehicleSearchByLicense`, encrypt(JSON.stringify(data)))
                .then(async (res) => {
                    if (res.status == 200) {
                        res.data = await JSON.parse(decrypt(res.data));
                        data.MessageID = res.data.MessageID
                        dispatch(setNcicncicvehiclSucees(false));
                        dispatch(setNcicVehicleTimer(true));
                        dispatch(showMessage({
                            message: `VehicleSearchByLicense submitted. MessageID: ${res.data.MessageID}`, autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success',
                        }));
                        searchLog.MessageID = res.data.MessageID;
                        searchLog.SearchParameters = data.searchString;
                        // dispatch(addSearchLog(searchLog));
                    }
                    else {
                        dispatch(setNcicncicvehiclSucees(false))
                        res = JSON.parse(decrypt(res.response.data));
                        return dispatch(showMessage({
                            message: "VehicleSearchByLicense Failed",
                            autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'warning'

                        }))

                    }
                }).catch(error => {
                    dispatch(setNcicncicvehiclSucees(false))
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
        }
        catch (e) {
            dispatch(setNcicncicvehiclSucees(false))
            return dispatch(showMessage({
                message: e.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning'

            }))
        }
    }
};

export const VehicleSearchByVin = (data, searchLog) => async (dispatch) => {
    const ncicSessionId = localStorage.getItem("ncicSessionID")
    if (ncicSessionId !== null && data !== null) {
        data.SessionID = ncicSessionId
        data.searchString = data.VIN;
        data.Source = process.env.REACT_APP_SOURCE;
        try {
            await axios.post(`dispatch/api/ncic/VehicleSearchByVin`, encrypt(JSON.stringify(data)))
                .then(async (res) => {
                    if (res.status == 200) {
                        res.data = await JSON.parse(decrypt(res.data));
                        data.MessageID = res.data.MessageID
                        dispatch(setNcicncicvehiclSucees(false));
                        dispatch(setNcicVehicleTimer(true));
                        dispatch(showMessage({
                            message: `VehicleSearchByVin submitted. MessageID: ${res.data.MessageID}`, autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success',
                        }));
                        searchLog.MessageID = res.data.MessageID;
                        searchLog.SearchParameters = data.searchString;
                        // dispatch(addSearchLog(searchLog));
                    }
                    else {
                        dispatch(setNcicncicvehiclSucees(false))
                        return dispatch(showMessage({
                            message: "VehicleSearchByVin Failed",
                            autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'warning'

                        }))

                    }
                }).catch(error => {
                    dispatch(setNcicncicvehiclSucees(false))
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
        }
        catch (e) {
            dispatch(setNcicncicvehiclSucees(false))
            return dispatch(showMessage({
                message: e.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning'

            }))
        }
    }
};

export const queryGunSearch = (data, searchLog) => async (dispatch) => {
    const ncicSessionId = localStorage.getItem("ncicSessionID")
    if (ncicSessionId !== null && data !== null) {
        data.SessionID = ncicSessionId
        data.searchString = data.Make + ', ' + data.Model + ', ' + data.Caliber + ', ' + data.SerialNumber
        data.Source = process.env.REACT_APP_SOURCE;
        try {
            await axios.post(`dispatch/api/ncic/QueryGunSearch`, encrypt(JSON.stringify(data)))
                .then(async (res) => {
                    if (res.status == 200) {
                        res.data = await JSON.parse(decrypt(res.data));
                        data.MessageID = res.data.MessageID
                        dispatch(setNCICGunSearchSucees(false))
                        dispatch(showMessage({
                            message: `QueryGunSearch submitted. MessageID: ${res.data.MessageID}`, autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success',
                        }));
                        searchLog.MessageID = res.data.MessageID;
                        searchLog.SearchParameters = data.searchString;
                        // dispatch(addSearchLog(searchLog));
                    }
                    else {
                        dispatch(setNCICGunSearchSucees(false))
                        dispatch(showMessage({
                            message: "QueryGunSearch Failed", autoHideDuration: 1500,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'warning',
                        }));


                    }
                }).catch(error => {
                    dispatch(setNCICGunSearchSucees(false))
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
        }
        catch (e) {
            dispatch(setNCICGunSearchSucees(false))
            return dispatch(showMessage({
                message: e.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning'

            }))
        }
    }
};

export const queryArticleSearch = (data, searchLog) => async (dispatch) => {
    const ncicSessionID = localStorage.getItem("ncicSessionID");
    if (ncicSessionID !== null && data !== null) {
        data.SessionID = ncicSessionID
        data.searchString = data.articleType + ', ' + data.ownerAppiledNumber + ', ' + data.serialNumber
        data.Source = process.env.REACT_APP_SOURCE;
        try {
            await axios.post(`dispatch/api/ncic/QueryArticleSearch`, encrypt(JSON.stringify(data)))
                .then(async (res) => {
                    if (res.status == 200) {
                        res.data = await JSON.parse(decrypt(res.data));
                        data.MessageID = res.data.MessageID
                        dispatch(setNCICArticleSearchSucees(false))
                        dispatch(showMessage({
                            message: `QueryArticleSearch submitted. MessageID: ${res.data.MessageID}`, autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success',
                        }));
                        searchLog.MessageID = res.data.MessageID;
                        searchLog.SearchParameters = data.searchString;
                        // dispatch(addSearchLog(searchLog));
                    }
                    else {
                        dispatch(setNCICArticleSearchSucees(false))

                    }
                }).catch(error => {
                    dispatch(setNCICArticleSearchSucees(false))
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
        }
        catch (e) {
            dispatch(setNCICArticleSearchSucees(false))
            return dispatch(showMessage({
                message: e.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning'

            }))
        }
    }
};

export const queryBoatSearch = (data, searchLog) => async (dispatch) => {
    const ncicSessionID = localStorage.getItem("ncicSessionID");
    if (ncicSessionID !== null && data !== null) {
        data.SessionID = ncicSessionID
        data.searchString = data.registrationNumber + ', ' + data.boatHullNumber + ', ' + data.boatDecalNumber
        data.Source = process.env.REACT_APP_SOURCE;
        try {
            await axios.post(`dispatch/api/ncic/QueryBoatSearch`, encrypt(JSON.stringify(data)))
                .then(async (res) => {
                    if (res.status == 200) {
                        res.data = await JSON.parse(decrypt(res.data));
                        data.MessageID = res.data.MessageID
                        dispatch(setNCICBoatSearchSucees(false))
                        dispatch(showMessage({
                            message: `QueryBoatSearch submitted. MessageID: ${res.data.MessageID}`, autoHideDuration: 3000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success',
                        }));
                        searchLog.MessageID = res.data.MessageID;
                        searchLog.SearchParameters = data.searchString;
                        // dispatch(addSearchLog(searchLog));
                    }
                    else {
                        dispatch(setNCICBoatSearchSucees(false))
                    }
                }).catch(error => {
                    dispatch(setNCICBoatSearchSucees(false))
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
        }
        catch (e) {
            dispatch(setNCICBoatSearchSucees(false))
            return dispatch(showMessage({
                message: e.message,
                autoHideDuration: 2000,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning'

            }))
        }
    }
};

export const addNcicHistory = (data) => async (dispatch) => {
    try {
        await axios.post(`admin/api/ncic/addNcicHistory`, encrypt(JSON.stringify(data)))
            .then(async (res) => {
                if (res.status == 200) {
                    res.data = await JSON.parse(decrypt(res.data));
                    // dispatch(
                    //     showMessage({
                    //         message: res.data.message,
                    //         autoHideDuration: 2000,
                    //         anchorOrigin: {
                    //             vertical: "top",
                    //             horizontal: "right",
                    //         },
                    //         variant: "success",
                    //     })
                    // );
                }
                else {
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
                return console.error(error);
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const GetArrestCodeList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchperson/ArrestCodeList`, {

        }).then(async (response) => {
            if (response.status === 200) {
                response = JSON.parse(decrypt(response.data));
                return dispatch(setArrestMaster(response));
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

export const GetIndividualCodeList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchperson/IndividualCodeList`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(setIndividualsMaster(response));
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

export const GetAddressCodeList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchperson/AddressCodeList`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(setAddressMaster(response));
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

export const GetAssociatedPersonCodeList = () => async dispatch => {
    try {
        return axios.get(`dispatch/api/dispatchperson/AssociatedPersonCodeList`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(setAssociationTypesMaster(response));
                }
                else {
                    return
                    // response = JSON.parse(decrypt(response.response.data));
                    // return dispatch(showMessage({
                    //     message: response.data.message,
                    //     autoHideDuration: 2000,
                    //     anchorOrigin: {
                    //         vertical: 'top',
                    //         horizontal: 'right'
                    //     },
                    //     variant: 'warning'

                    // }))
                }
            })
            .catch(error => {
                return
                // return dispatch(showMessage({
                //     message: error.message,
                //     autoHideDuration: 2000,
                //     anchorOrigin: {
                //         vertical: 'top',
                //         horizontal: 'right'
                //     },
                //     variant: 'warning'
                // }))
            });
    } catch (e) {
        return
        // return dispatch(showMessage({
        //     message: error.message,
        //     autoHideDuration: 2000,
        //     anchorOrigin: {
        //         vertical: 'top',
        //         horizontal: 'right'
        //     },
        //     variant: 'warning'
        // }))
    }
};

export const AddAssociatedPerson = (body) => async (dispatch) => {
    try {
        let callID = body.callID;
        await axios.post(`dispatch/api/dispatchperson/AssociatedPerson`, encrypt(JSON.stringify(body)))
            .then(async (res) => {
                if (res.status == 200) {
                    res.data = await JSON.parse(decrypt(res.data));
                    dispatch(showMessage({
                        message: "Associated Person Added Successfully",
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success',

                    }))
                    dispatch(getDispatchCallDetails(callID))
                }
                else {
                    res = JSON.parse(decrypt(res.response.data));
                    dispatch(showMessage({
                        message: res.message,
                        autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning',

                    }))
                    dispatch(getDispatchCallDetails(callID))

                }
            }).catch(error => {
                return console.error(error);
            });
    }
    catch (e) {
        return console.error(e.message);
    }
};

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
                dispatch(personDrivingLicenseDataFalied());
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
        dispatch(personDrivingLicenseDataFalied());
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

export const GetPersonSearch = (value) => async (dispatch) => {
    try {
        dispatch(setLoading(true))
        await axios.post(`dispatch/api/dispatchperson/PersonSearch`, encrypt(JSON.stringify({
            "SearchString": value, "ExcludeBusiness": "false"
        })))
            .then((response) => {
                dispatch(setLoading(false))
                if (response.status == 200) {
                    let optionList = JSON.parse(decrypt(response.data));
                    if (optionList.individual.length !== 0 || optionList.master.length !== 0) {
                        dispatch(setSearchData(optionList))
                    }
                    else {
                        dispatch(showMessage({
                            message: "Data Not Found..",
                            autoHideDuration: 1000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'warning'

                        }))
                    }
                }
                else {
                    //response = JSON.parse(decrypt(response.response.data));
                    dispatch(setSearchData([]))
                    dispatch(showMessage({
                        message: "Data Not Found..",
                        autoHideDuration: 1000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'

                    }))
                }
            }).catch(error => {
                dispatch(setSearchData([]))
                dispatch(setLoading(false))
                return dispatch(showMessage({
                    message: "Data Not Found..",
                    autoHideDuration: 1000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'

                }))
            });
    }
    catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const GetPersonAlerts = (value) => async (dispatch) => {
    try {
        dispatch(setLoading(true));
        await axios.post(`dispatch/api/dispatchperson/GetPersonAlerts`, encrypt(JSON.stringify(
            value
        )))
            .then((response) => {
                dispatch(setLoading(false))
                if (response.status == 200) {
                    let alerts = JSON.parse(decrypt(response.data));
                    dispatch(setPersonAlerts(alerts));
                }
                else {
                    let res = JSON.parse(decrypt(response.response.data));
                    dispatch(setPersonAlerts(null))
                    dispatch(showMessage({
                        message: "Data Not Found..",
                        autoHideDuration: 1000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'

                    }))
                }
            }).catch(error => {
                dispatch(setPersonAlerts(null))
                dispatch(setLoading(false))
                return dispatch(showMessage({
                    message: "Data Not Found..",
                    autoHideDuration: 1000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'

                }))
            });
    }
    catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const SetSelectedUserData = (data) => async (dispatch) => {
    try {
        dispatch(setSelectedUserData(data))
    }
    catch (e) {
        return console.error(e.message);
    }
};

export const clearSearchDataTable = () => async (dispatch) => {
    try {
        dispatch(setClearSearchData([]))
    }
    catch (e) {
        dispatch(setClearSearchData([]))
        return console.error(e.message);
    }
};

export const GetDispatchIndivByIndivID = (pIndivID) => async dispatch => {
    try {
        dispatch(setLoading(true))
        return axios.get(`dispatch/api/dispatchperson/GetDispatchIndivByIndivID/${pIndivID}`).then(async (response) => {
            dispatch(setLoading(false))
            if (response.status === 200) {
                response = JSON.parse(decrypt(response.data));
                return dispatch(setPersonDetails(response));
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

export const GetDispatchIndivByMasterNameID = (pMasterID) => async dispatch => {
    try {
        dispatch(setLoading(true))
        return axios.get(`dispatch/api/dispatchperson/GetDispatchIndivByMasterNameID/${pMasterID}`).then(async (response) => {
            dispatch(setLoading(false))
            if (response.status === 200) {
                response = JSON.parse(decrypt(response.data));
                return dispatch(setPersonDetails(response));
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

export const GetNcicHistories = (AgencyCode, RPSUserID) => async dispatch => {
    try {
        return axios.get(`dispatch/api/ncic/GetNcicHistories/${AgencyCode}/${RPSUserID}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setNCICHistoryData(response.data))
                }
                else {
                    response = JSON.parse(decrypt(response.response.data));
                    dispatch(setNCICHistoryData([]))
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
                //dispatch(setNCICHistoryData([]))
            });
    } catch (e) {
        //dispatch(setNCICHistoryData([]))
    }
};

export const UpdateNcicIsViewFlag = (messageID, AgencyCode, RPSUserID) => async dispatch => {
    try {
        return axios.get(`dispatch/api/ncic/UpdateNcicIsViewFlag/${messageID}/${AgencyCode}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    return dispatch(GetNcicHistories(AgencyCode, RPSUserID));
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
                dispatch(setNCICHistoryData([]))
            });
    } catch (e) {
        dispatch(setNCICHistoryData([]))
    }
};

export const GetNcicHistorieDetailsById = (messageID, AgencyCode) => async dispatch => {
    try {
        return axios.get(`dispatch/api/ncic/GetNcicHistorieDetailsById/${messageID}/${AgencyCode}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));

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

            });
    } catch (e) {

    }
};

export const GetNcicHistoryByCallId = (callId, AgencyCode) => async dispatch => {
    try {
        return axios.get(`dispatch/api/ncic/GetNcicHistoryByCallId/${callId}/${AgencyCode}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    if (response.length > 0) {
                        return dispatch(setNcicDataByCallId(response));
                    }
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
            });
    } catch (e) {
    }
};

export const GetNcicHistoryByIncidentId = (incidentId, AgencyCode) => async dispatch => {
    try {
        return axios.get(`dispatch/api/ncic/GetNcicHistoryByIncidentId/${incidentId}/${AgencyCode}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    if (response.length > 0) {
                        return dispatch(setNcicDataByCallId(response));
                    }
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
            });
    } catch (e) {
    }
};

export const SetNCICSearchData = (data) => async dispatch => {
    if (!isEmptyOrNull(data)) {
        dispatch(setNCICSearchData(data));
    }
};

export const SetTrafficStopAssociatedPerson = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        if (!isEmptyOrNull(data)) {
            dispatch(setTrafficStopAssociatedPerson(data));
            return dispatch(setLoading(false));
        };
    } catch (error) {
        console.log('error', error);
    }
};

function setDateString(DOB) {
    let dobDate = new Date(DOB);
    let day = dobDate.getDate().toString().padStart(2, '0'); // Get day and pad with leading zero if needed
    let month = (dobDate.getMonth() + 1).toString().padStart(2, '0'); // Get month (add 1 as it is zero-indexed) and pad with leading zero if needed
    let year = dobDate.getFullYear();

    let formattedDOB = `${day}-${month}-${year}`;
    return formattedDOB
};

function createSearchString(data, searchType) {
    let string = "";
    if (!isEmptyOrNull(searchType)) {
        switch (searchType) {
            case 'PersonSearchByName':
                string = data[0].FirstName + ' ' + data[0].MiddleName + ' ' + data[0].LastName + ', ' + data[0].Sex + ', ' + setDateString(data[0].DOB);
                break;
            case 'PersonSearchByDL':
                string = data[0].DL + ', ' + data[0].DLState;
                break;
            case 'VehicleSearchByVin':
                string = data[0].VIN;
                break;
            case 'VehicleSearchLicense':
                string = data[0].LicenseState + ', ' + data[0].LicenseNum;
                break;
            case 'QueryGunSearch':
                string = data[0].Make + ', ' + data[0].Model + ', ' + data[0].Caliber + ', ' + data[0].SerialNumber;
                break;
            case 'QueryArticleSearch':
                string = data[0].articleType + ', ' + data[0].ownerAppiledNumber + ', ' + data[0].serialNumber;
                break;
            case 'QueryBoatSearch':
                string = data[0].registrationNumber + ', ' + data[0].boatHullNumber + ', ' + data[0].boatDecalNumber;
                break;
            default:
                string = "";
        }
    }
    return string
};

function createSearchType(searchType) {
    let string = "";
    if (!isEmptyOrNull(searchType)) {
        switch (searchType) {
            case 'PersonSearchByName':
                string = "Search By Name";
                break;
            case 'PersonSearchByDL':
                string = "Search By DL";
                break;
            case 'VehicleSearchByVin':
                string = "Search by VIN Number";
                break;
            case 'VehicleSearchLicense':
                string = "Search by License Number";
                break;
            case 'QueryGunSearch':
                string = "Gun Search";
                break;
            case 'QueryArticleSearch':
                string = "Article Search";
                break;
            case 'QueryBoatSearch':
                string = "Boat Search";
                break;
            default:
                string = "";
        }
    }
    return string
};

export const getCaliberList = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getCaliberGauge`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(setCaliberList(response));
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
                    }));
                }
            })
            .catch(error => {
            });
    } catch (e) {
    }
};

export const getGunMakes = () => async dispatch => {
    try {
        return axios.get(`admin/api/masters/getGunMakes`)
            .then(async (response) => {
                if (response.status === 200) {
                    response = JSON.parse(decrypt(response.data));
                    return dispatch(setGunMakesList(response));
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
                    }));
                }
            })
            .catch(error => {
            });
    } catch (e) {
    }
};

const initialState = {
    personsuccess: false,
    persondata: [],
    personsuccessCopy: false,
    persondataCopy: [],
    personerror: {
        username: null,
        password: null
    },
    ncicLoginSucees: false,
    globalPersonData: [],
    SelectedGlobalSerachData: [],

    // Association Types
    associationTypesList: [],
    driverCategoryList: [],
    probableCauseList: [],

    // Arrest section
    arrestTypes: [],
    arrestZoneList: [],
    arrestOfficerList: [],
    arrestLocationTypes: [],

    // Individuals section
    individualNationalities: [],
    individualImmingDocs: [],
    individualTypes: [],
    individualAgeTypes: [],

    // Address section
    addressStreetTypes: [],
    isloading: false,

    PersonDataFromLicense: [],
    PersonDrivingLicenseDataSuccess: false,

    individualpersonSearchData: [],
    masterpersonSearchData: [],
    selectedUserData: [],
    personAlerts: null,

    //  06-02-24
    personDetails: null,
    pesronsearch: [],
    NCICSearchData: [],
    NCICTrafficStopSearchData: null,
    NCICSearchResultData: null,
    FilterData: [],
    NCICSearchSucees: false,
    NCICHistoryData: [],
    NCICSuccess: false,
    TrafficStopAssociatedPerson: [],
    ncicvehiclSucees: false,
    ncicPersonSearchSucess: false,
    ncicBoatSearchSucess: false,
    ncicGunSearchSucess: false,
    ncicArticleSearchSucess: false,
    timerFlag: false,
    ncicVehicleTimer: false,
    ncicPersonTimer: false,
    ncicDataByCallId: [],

    //AutoComplete Data
    caliberList: [],
    gunMakesList: [],
};

const personSlice = createSlice({
    name: 'person',
    initialState,
    reducers: {
        personListSuccess: (state, action) => {
            state.personsuccess = true;
            state.persondata = action.payload;
        },
        personListSuccessCopy: (state, action) => {
            state.personsuccessCopy = true;
            state.persondataCopy = action.payload;
        },
        personListError: (state, action) => {
            state.personsuccess = false;
            state.persondata = [];
            state.personsuccessCopy = false;
            state.persondataCopy = [];
        },
        SetGlobalPersonDetails: (state, action) => {
            state.globalPersonData = action.payload;
        },
        SetGlobalSearchPersonData: (state, action) => {
            state.SelectedGlobalSerachData = state.globalPersonData.filter(x => x._id == action.payload || x.PersonUniqueId == action.payload);
        },
        ClearGlobalSearchPersonData: (state, action) => {
            state.SelectedGlobalSerachData = [];
        },
        setNcicDataByCallId: (state, action) => {
            state.ncicDataByCallId = action.payload;
        },
        setNcicLoginSuccess: (state, action) => {
            state.ncicLoginSucees = action.payload;
        },
        setNcicncicvehiclSucees: (state, action) => {
            state.ncicvehiclSucees = action.payload;
        },
        setNcicVehicleTimer: (state, action) => {
            state.ncicVehicleTimer = action.payload;
        },
        setNcicPersonTimer: (state, action) => {
            state.ncicPersonTimer = action.payload;
        },
        setNCICPersonSearchSucees: (state, action) => {
            state.ncicPersonSearchSucess = action.payload;
        },
        setNCICGunSearchSucees: (state, action) => {
            state.ncicGunSearchSucess = action.payload;
        },
        setNCICBoatSearchSucees: (state, action) => {
            state.ncicBoatSearchSucess = action.payload;
        },
        setNCICArticleSearchSucees: (state, action) => {
            state.ncicArticleSearchSucess = action.payload;
        },
        setAssociationTypesMaster: (state, action) => {
            state.associationTypesList = action.payload.associationTypesList;
            state.driverCategoryList = action.payload.driverCategoryList;
            state.probableCauseList = action.payload.probableCauseList;
        },
        setArrestMaster: (state, action) => {
            state.arrestTypes = action.payload.arrestTypes;
            state.arrestZoneList = action.payload.zoneList;
            state.arrestOfficerList = action.payload.officerList;
            state.arrestLocationTypes = action.payload.locationTypes;
        },
        setIndividualsMaster: (state, action) => {
            state.individualNationalities = action.payload.nationalities;
            state.individualImmingDocs = action.payload.immingDocs;
            state.individualTypes = action.payload.individualTypes;
            state.individualAgeTypes = action.payload.ageTypes;
        },
        setAddressMaster: (state, action) => {
            state.addressStreetTypes = action.payload.streetTypes;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        setTimerFlag: (state, action) => {
            state.timerFlag = action.payload;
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
        setSearchData: (state, action) => {
            state.individualpersonSearchData = action.payload.individual//.slice(0, 100);
            state.masterpersonSearchData = action.payload.master//.slice(0, 100);
        },
        setPersonAlerts: (state, action) => {
            state.personAlerts = action.payload;
        },
        setClearSearchData: (state, action) => {
            state.individualpersonSearchData = [];
            state.masterpersonSearchData = [];
        },
        setSelectedUserData: (state, action) => {
            state.selectedUserData = action.payload;
        },
        setPersonDetails: (state, action) => {
            state.personDetails = action.payload;
        },
        clearPersonDetails: (state, action) => {
            state.personDetails = null;
        },
        setPersonSearchData: (state, action) => {
            state.pesronsearch = [action.payload, ...state.pesronsearch];
            state.ncicLoginSucees = false;
            state.NCICSearchSucees = false;
        },
        setFlagData: (state, action) => {
            state.ncicLoginSucees = false;
            state.NCICSearchSucees = false;
        },
        setNCICSearchSucees: (state, action) => {
            state.NCICSearchSucees = false;
        },
        setNCICTrafficStopSearch: (state, action) => {
            state.NCICTrafficStopSearchData = action.payload
        },
        setNCICSearchResult: (state, action) => {
            state.NCICSearchResultData = action.payload
        },
        setNCICSearchData: (state, action) => {
            let data = state.pesronsearch.filter(x => x.MessageID === action.payload.messageID);
            data = JSON.parse(JSON.stringify(data))
            if (data.length > 0 && !isEmptyOrNull(action.payload.data)) {
                let filterdata = {
                    serachString: createSearchString(data, action.payload.searchType),//data[0].FirstName + ' ' + data[0].MiddleName + ' ' + data[0].LastName + ', ' + data[0].Sex + ', ' + data[0].DOB,
                    searchType: createSearchType(action.payload.searchType),
                    messageID: action.payload.messageID,
                    searchResponse: ""
                }
                if (Array.isArray(action.payload.data)) {
                    action.payload.data.map(x => {
                        !x.NCICMessageResponse.includes("Message Accepted") ? filterdata.searchResponse = x.NCICMessageResponse : ""
                    })
                    state.NCICSearchData = [filterdata, ...state.NCICSearchData];
                    state.NCICSearchSucees = true;
                }
                else {
                    if (!action.payload.data.NCICMessageResponse.includes("Message Accepted")) {
                        filterdata.searchResponse = action.payload.data.NCICMessageResponse
                        state.NCICSearchData = [filterdata, ...state.NCICSearchData];
                        state.NCICSearchSucees = true;
                    }
                }
            }
        },
        setNCICHistoryData: (state, action) => {
            state.NCICSuccess = true;
            state.NCICHistoryData = action.payload
        },
        setTrafficStopAssociatedPerson: (state, action) => {
            state.TrafficStopAssociatedPerson = [action.payload];
        },
        setCaliberList: (state, action) => {
            state.caliberList = action.payload;
        },
        setGunMakesList: (state, action) => {
            state.gunMakesList = action.payload;
        },
    },
    extraReducers: {}
});

export const {
    setTimerFlag,
    personListSuccess,
    personListSuccessCopy,
    personListError,
    setNcicLoginSuccess,
    SetGlobalPersonDetails,
    SetGlobalSearchPersonData,
    ClearGlobalSearchPersonData,
    setArrestMaster,
    setIndividualsMaster,
    setAddressMaster,
    setAssociationTypesMaster,
    setLoading,
    setPersonDataFromLicense,
    personDrivingLicenseDataFalied,
    clearDrivinglicenseData,
    setSearchData,
    setPersonAlerts,
    setSelectedUserData,
    setPersonDetails,
    clearPersonDetails,
    setClearSearchData,
    setPersonSearchData,
    setNCICSearchData,
    setNCICSearchSucees,
    setFlagData,
    setNCICTrafficStopSearch,
    setNCICHistoryData,
    setTrafficStopAssociatedPerson,
    setNcicncicvehiclSucees,
    setNcicVehicleTimer,
    setNcicPersonTimer,
    setNCICPersonSearchSucees,
    setNCICGunSearchSucees,
    setNCICBoatSearchSucees,
    setNCICArticleSearchSucees,
    setNCICSearchResult,
    setNcicDataByCallId,
    setCaliberList,
    setGunMakesList
} = personSlice.actions;

export default personSlice.reducer;