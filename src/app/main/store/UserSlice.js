import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security/crypto';
import JwtService from '../..//services/jwtService/jwtService';
import { getMessageUserList } from './dispatchChatSlice';
import { verifyUserSession } from 'src/app/auth/store/loginSlice';
import { setUserDefaultLocation } from 'src/app/auth/store/userSlice';
import { getDeviceLicenseCode } from '../utils/utils';

export const submitUserRpsCred = (data) => async dispatch => {
    let deviceCode = await getDeviceLicenseCode()
    try {
        dispatch(setLoading(true));
        await axios.post(
            // 'http://localhost:8004/api/auth/verifyAndLoginRpsUser',
            process.env.REACT_APP_LoginAPI_URL.concat('api/auth/verifyAndLoginRpsUser'),
            encrypt(JSON.stringify({
                userName: data.rpsUserName,
                password: data.rpsPassword,
                deviceID: "test",
                deviceType: "test",
                deviceLicenceId: deviceCode,
                client: process.env.REACT_APP_CLIENT,
                id: data._id,
            })))
            .then(async response => {
                if (response.isAxiosError) {
                    if (response.status === 500) {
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
                        return dispatch(rpsAuthUpdate(false));
                    }
                    else {
                        dispatch(showMessage({
                            message: "Incorrect Credentials...",
                            autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'warning'

                        }))
                        dispatch(setLoading(false));
                        return dispatch(rpsAuthUpdate(false));
                    }
                }
                else {
                    if (response.status === 500) {
                        response = JSON.parse(decrypt(response.response.data));
                        dispatch(showMessage({
                            message: response.message, autoHideDuration: 6000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'error'
                        }));
                        dispatch(setLoading(false));
                    }
                    else {
                        if (response.status === 200) {
                            response.data = JSON.parse(decrypt(response.data));
                            JwtService.setRPSUserDetails(response);
                            JwtService.setTokenInCookie(response.data);
                            dispatch(showMessage({
                                message: 'User verified successfully..!', autoHideDuration: 3000,
                                anchorOrigin: {
                                    vertical: 'top',
                                    horizontal: 'right'
                                },
                                variant: 'success'
                            }));
                            let ncicdata = JSON.parse(localStorage.getItem('NCICUserDetails'));
                            if (ncicdata.ncicPassword != "" && ncicdata.ncicUserName != "") {
                                dispatch(verifyUserSession())
                                dispatch(getMessageUserList());
                            }
                            dispatch(setLoading(false));
                            return dispatch(rpsAuthUpdate(true));
                        }
                    }
                }
            }).catch(error => {
                dispatch(showMessage({
                    message: "Username/Password does not match",//text or html
                    autoHideDuration: 2000,//ms
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'
                }),
                );
                dispatch(setLoading(false));
                return dispatch(rpsAuthUpdate(false));
            });
    } catch (e) {
        dispatch(setLoading(false));
    }
}

export const submitUserNcicCred = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        await axios.post(`admin/api/users/userNcicEdit`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    JwtService.setNCICUserDetails(response.data.result);
                    dispatch(showMessage({
                        message: response.data.result.message,
                        autoHideDuration: 3000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                    dispatch(verifyUserSession())
                    dispatch(getMessageUserList());
                    dispatch(setLoading(false));
                    return dispatch(ncicAuthUpdate(true));
                } else {
                    response = JSON.parse(decrypt(response.response.data));
                    dispatch(showMessage({
                        message: response.message, autoHideDuration: 6000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    }));
                    dispatch(setLoading(false));
                }
            }).catch(error => {
                dispatch(showMessage({
                    message: "Username/Password does not match",//text or html
                    autoHideDuration: 2000,//ms
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'
                }),
                );
                dispatch(setLoading(false));
                return dispatch(ncicAuthUpdate(false));
            });
    } catch (e) {
        dispatch(setLoading(false));
    }
}

export const submitUserProfileUpdate = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        if (data.file !== null) {
            var formData = new FormData();
            formData.append("file", data.file);
            await axios.post(`fileupload/uploadProfilePicture/${data._id}/ProfilePicture`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })
                .then(async response => {
                    if (response.data) {
                        var userObj = {
                            _id: data._id,
                            phone: data.phone,
                            profilePic: response.data.Location
                        }
                        await axios.post(`admin/api/users/usersProfileEdit`, encrypt(JSON.stringify(userObj)))
                            .then(response => {
                                if (response.status == 200) {
                                    response.data = JSON.parse(decrypt(response.data));
                                    if (response.data.isSuccess) {
                                        dispatch(showMessage({
                                            message: response.data.message, autoHideDuration: 2000,
                                            anchorOrigin: {
                                                vertical: 'top',
                                                horizontal: 'right'
                                            },
                                            variant: 'success'
                                        }));
                                        dispatch(setLoading(false));
                                        return dispatch(profileUpdate(true));

                                    }
                                    else {
                                        dispatch(showMessage({
                                            message: 'Error Occured!', autoHideDuration: 2000,
                                            anchorOrigin: {
                                                vertical: 'top',
                                                horizontal: 'right'
                                            },
                                            variant: 'error'
                                        }));
                                        dispatch(setLoading(false));
                                        return dispatch(profileUpdate(false));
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
                                    dispatch(setLoading(false));
                                    return dispatch(profileUpdate(false));
                                }
                            }).catch(error => {
                                return dispatch(
                                    showMessage({
                                        message: error.message,//text or html
                                        autoHideDuration: 2000,//ms
                                        anchorOrigin: {
                                            vertical: 'top',
                                            horizontal: 'right'
                                        },
                                        variant: 'warning'
                                    }),
                                );
                                dispatch(setLoading(false));
                            });
                    }
                })
        }
        else {
            await axios.post(`admin/api/users/usersProfileEdit`, encrypt(JSON.stringify(data))).then(response => {
                if (response.status == 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    if (response.data.isSuccess) {
                        dispatch(showMessage({
                            message: response.data.message, autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'success'
                        }));
                        dispatch(setLoading(false));
                        return dispatch(profileUpdate(true));
                    }
                    else {
                        dispatch(showMessage({
                            message: 'Error Occured!', autoHideDuration: 2000,
                            anchorOrigin: {
                                vertical: 'top',
                                horizontal: 'right'
                            },
                            variant: 'error'
                        }));
                        dispatch(setLoading(false));
                        return dispatch(profileUpdate(false));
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

                    }));
                    dispatch(setLoading(false));
                    return dispatch(profileUpdate(false));
                }
            }).catch(error => {
                dispatch(setLoading(false));
                return dispatch(
                    showMessage({
                        message: error.message,//text or html
                        autoHideDuration: 2000,//ms
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }),
                );
            });
        }
    } catch (e) {
    }
};


export const submitUserAudioFileMyCallUpdate = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        var formData = new FormData();
        formData.append("file", data.file);
        await axios.post('fileupload/uploadAudioFiles/' + data._id + '/MyCall', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
            .then(async response => {
                if (response.data) {
                    var userObj = {
                        _id: data._id,
                        myCallUrl: response.data.Location,
                        priorityUrl: ""
                    }
                    await axios.post(`admin/api/users/usersAlertEdit`, encrypt(JSON.stringify(userObj)))
                        .then(response => {
                            dispatch(setLoading(false));
                            response.data = JSON.parse(decrypt(response.data));
                            if (!response.data.isSuccess) {
                                dispatch(showMessage({
                                    message: 'Error Occured!', autoHideDuration: 2000,
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'error'
                                }));
                                return dispatch(audioUpdate(false));
                            }
                            else {
                                dispatch(showMessage({
                                    message: response.data.message, autoHideDuration: 2000,
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'success'
                                }));
                                return dispatch(audioUpdate(true));
                            }
                        }).catch(error => {
                            dispatch(setLoading(false));
                            return dispatch(
                                showMessage({
                                    message: error.message,//text or html
                                    autoHideDuration: 2000,//ms
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'warning'
                                }),
                            );
                        });
                }
                else {
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: 'Error Occured!', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    }));
                    return dispatch(audioUpdate(false));
                }
            })
    } catch (e) {
        dispatch(setLoading(false));
    }
};

export const submitUserAudioFilePriorityCallUpdate = (data) => async dispatch => {
    dispatch(setLoading(true));
    debugger;
    try {
        var formData = new FormData();
        formData.append("file", data.file);
        await axios.post('fileupload/uploadAudioFiles/' + data._id + '/PriorityCall', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
            .then(async response => {
                if (response.data) {
                    var userObj = {
                        _id: data._id,
                        myCallUrl: "",
                        priorityUrl: response.data.Location
                    }
                    await axios.post(`admin/api/users/usersAlertEdit`, encrypt(JSON.stringify(userObj)))
                        .then(response => {
                            dispatch(setLoading(false));
                            if (response.status == 200) {
                                response.data = JSON.parse(decrypt(response.data));
                                dispatch(showMessage({
                                    message: response.data.message, autoHideDuration: 2000,
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'success'
                                }));
                                return dispatch(audioUpdate(true));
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

                        }).catch(error => {
                            dispatch(setLoading(false));
                            return dispatch(
                                showMessage({
                                    message: error.message,//text or html
                                    autoHideDuration: 2000,//ms
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'warning'
                                }),
                            );
                        });
                }
                else {
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: 'Error Occured!', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    }));
                    return dispatch(audioUpdate(false));
                }
            })
    } catch (e) {
        dispatch(setLoading(false));
    }
};


export const submitUserChatAudibleTone = (data) => async dispatch => {
    try {
        debugger;
        dispatch(setLoading(true));
        var formData = new FormData();
        formData.append("file", data.file);
        await axios.post('fileupload/uploadAudioFiles/' + data._id + '/ChatAudibleTone', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
            .then(async response => {
                if (response.data) {

                    console.log(response.Location);
                    var userObj = {
                        _id: data._id,
                        chatAudibleToneUrl: response.data.Location,
                        myCallUrl: "",
                        priorityUrl: ""
                    }
                    await axios.post(`admin/api/users/usersAlertEdit`, encrypt(JSON.stringify(userObj)))
                        .then(response => {
                            dispatch(setLoading(false));
                            response.data = JSON.parse(decrypt(response.data));
                            if (!response.data.isSuccess) {
                                dispatch(showMessage({
                                    message: 'Error Occured!', autoHideDuration: 2000,
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'error'
                                }));
                                return dispatch(audioUpdate(false));
                            }
                            else {
                                dispatch(showMessage({
                                    message: response.data.message, autoHideDuration: 2000,
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'success'
                                }));
                                return dispatch(audioUpdate(true));
                            }
                        }).catch(error => {
                            dispatch(setLoading(false));
                            return dispatch(
                                showMessage({
                                    message: error.message,//text or html
                                    autoHideDuration: 2000,//ms
                                    anchorOrigin: {
                                        vertical: 'top',
                                        horizontal: 'right'
                                    },
                                    variant: 'warning'
                                }),
                            );
                        });
                }
                else {
                    dispatch(setLoading(false));
                    dispatch(showMessage({
                        message: 'Error Occured!', autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    }));
                    return dispatch(audioUpdate(false));
                }
            })
    } catch (e) {
        dispatch(setLoading(false));
    }
};

export const submitMapZoomLevelUpdate = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/users/userMapzoomLevelEdit`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status == 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(showMessage({
                        message: response.data.message, autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));

                    return dispatch(mapZoomlevelUpdate(true));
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
                    return dispatch(profileUpdate(false));
                }

            }).catch(error => {
                return dispatch(
                    showMessage({
                        message: error.message,//text or html
                        autoHideDuration: 2000,//ms
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }),
                );
            });

    } catch (e) {
    }
};

export const GetCountyExtentsData = () => async dispatch => {
    try {
        await axios.get(`admin/api/citycountyextents/getCountyExtents`)
            .then(response => {
                if (response.status == 200) {
                    // dispatch(countyExtentsData(response.data));
                    dispatch(countyExtentsData(JSON.parse(decrypt(response.data))));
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
                    return dispatch(countyExtentsData([]));
                }
            }).catch(error => {
                return dispatch(countyExtentsData([]));
            });
    } catch (e) {
    }
};

export const GetCityExtentsData = () => async dispatch => {
    try {
        await axios.get(`admin/api/citycountyextents/getCityExtents`)
            .then(response => {
                if (response.status == 200) {
                    // dispatch(cityExtentsData(response.data));
                    dispatch(cityExtentsData(JSON.parse(decrypt(response.data))));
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
                    return dispatch(countyExtentsData([]));
                }
            }).catch(error => {
                return dispatch(cityExtentsData([]));
            });
    } catch (e) {
    }

};

export const UserDefaultLocationUpdate = (data) => async dispatch => {
    try {
        await axios.post(`admin/api/users/userDefaultlocationEdit`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status == 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(showMessage({
                        message: response.data.result.message, autoHideDuration: 2000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));

                    dispatch(setUserDefaultLocation(response.data.result))
                    return;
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
                    return dispatch(profileUpdate(false));
                }

            }).catch(error => {
                return dispatch(
                    showMessage({
                        message: error.message,//text or html
                        autoHideDuration: 2000,//ms
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning'
                    }),
                );
            });

    } catch (e) {
    }
};

export const updateUserChatAudibleTone = (data) => async dispatch => {
    const chatAdibleTone = data.chatAudibleTone
    try {
        dispatch(setLoading(true));
        await axios.post(`admin/api/users/updateUserChatAudibleTone`, encrypt(JSON.stringify(data)))
            .then(response => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(showMessage({
                        message: 'Update Chat Audible Tone successfully..!', autoHideDuration: 6000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success'
                    }));
                    dispatch(verifyUserSession())
                    dispatch(setLoading(false));
                } else {
                    dispatch(showMessage({
                        message: "Failed", autoHideDuration: 6000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'error'
                    }));
                    dispatch(setLoading(false));
                    dispatch
                }
            }).catch(error => {
                dispatch(showMessage({
                    message: "Failed",//text or html
                    autoHideDuration: 2000,//ms
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'right'
                    },
                    variant: 'warning'
                }),
                );
                dispatch(setLoading(false));
            });
    } catch (e) {
        dispatch(showMessage({
            message: "Failed",//text or html
            autoHideDuration: 2000,//ms
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'right'
            },
            variant: 'warning'
        }),
        );
        dispatch(setLoading(false));
    }
}

export const ClearUserData = () => async dispatch => {
    return dispatch(clearUserDataFromStore());
};

const initialState = {
    updateSuccess: false,
    profileUpdate: false,
    audioUpdate: false,
    rpsAuthUpdated: false,
    ncicAuthUpdated: false,
    mapZoomlevelUpdate: false,
    isloading: false,
    countyData: [],
    cityData: [],
    isChatAudibleTone: false
};

const UserSlice = createSlice({
    name: 'location',
    initialState,
    reducers: {
        userUpdateSuccess: (state, action) => {
            state.updateSuccess = true;
        },
        userUpdateError: (state, action) => {
            state.updateSuccess = false;
        },
        clearUserDataFromStore: (state, action) => {
            state.profileUpdate = false;
            state.audioUpdate = false;
        },
        rpsAuthUpdate: (state, action) => {
            state.rpsAuthUpdated = action.payload
        },
        ncicAuthUpdate: (state, action) => {
            state.ncicAuthUpdated = action.payload
        },
        profileUpdate: (state, action) => {
            state.profileUpdate = action.payload;
        },
        mapZoomlevelUpdate: (state, action) => {
            state.mapZoomlevelUpdate = action.payload;
        },
        audioUpdate: (state, action) => {
            state.audioUpdate = action.payload;
        },
        countyExtentsData: (state, action) => {
            state.countyData = action.payload;
        },
        cityExtentsData: (state, action) => {
            state.cityData = action.payload;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        setisChatAudibleTone: (state, action) => {
            state.isChatAudibleTone = action.payload
        }
    },
    extraReducers: {}
});

export const {
    userUpdateSuccess,
    profileUpdate,
    audioUpdate,
    rpsAuthUpdate,
    ncicAuthUpdate,
    clearUserDataFromStore,
    mapZoomlevelUpdate,
    countyExtentsData,
    cityExtentsData,
    setLoading
} = UserSlice.actions;

export default UserSlice.reducer;
