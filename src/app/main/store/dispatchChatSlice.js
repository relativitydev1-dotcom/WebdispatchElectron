import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { encrypt, decrypt } from '../../security';
import { createChannel, moveAgencyToFirst } from '../utils/utils';

export const getMessageUserList = () => async dispatch => {
    try {
        dispatch(setLoading(true));
        let userRps = JSON.parse(localStorage.getItem('RPSUserDetails'))
        //check
        return axios.get(`dispatch/api/rpsusers/messageUsers`)
            .then(async (response) => {
                if (response.status === 200) {
                    let channelList = []
                    let group = []
                    const res = JSON.parse(decrypt(response.data));
                    let uniqueAgencyObjArray = [...new Map(res.map((item) => [item["userAgency"], item])).values(),];
                    let uniquegroupNameObjArray = [...new Map(res.map((item) => [item["groupName"], item])).values(),];
                    uniqueAgencyObjArray = uniqueAgencyObjArray.sort((a, b) => a.userAgency.localeCompare(b.userAgency));
                    uniquegroupNameObjArray = uniquegroupNameObjArray.sort((a, b) => a.groupName.localeCompare(b.groupName));
                    const RPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
                    const agencyCode = localStorage.getItem('agencyCode');
                    let targetAgency = RPSUserDetails.RPSuserGroupName.split('-')[0].trim()
                    uniqueAgencyObjArray = await moveAgencyToFirst(uniqueAgencyObjArray, targetAgency)
                    uniquegroupNameObjArray.forEach((element) => { channelList.push(`${element.userAgency}-${element.groupName}`); });
                    uniquegroupNameObjArray.forEach((element) => { group.push(`${element.userAgency}-${element.groupName}`); });
                    res.forEach((element) => { channelList.push(createChannel(agencyCode, element.rpsUserID, userRps.RPSUserID)); });
                    channelList.push(`Broadcast`);
                    group.push("-Broadcast");
                    dispatch(setLoading(false));
                    dispatch(SetChannelList(channelList));
                    localStorage.setItem('group', JSON.stringify(group));
                    dispatch(SetUniqueGroupNameObjArray(uniquegroupNameObjArray));
                    dispatch(SetUniqueAgencyObjArray(uniqueAgencyObjArray));
                    return dispatch(SetMesssageUserDataSuccess(res));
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
                    return dispatch(SetMesssageUserDataError());
                }
            })
            .catch(error => {
                dispatch(setLoading(false));
                return dispatch(SetMesssageUserDataError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const setselectedUserID = (user) => async dispatch => {
    dispatch(SetSelectedUserID(user.rpsUserID));
    return dispatch(SetSelectedUserData(user));
};

export const setselectedUserChannelID = (user) => async dispatch => {
    dispatch(SetSelectedUserID(group.userAgency + "-" + group.groupName));
    return dispatch(SetSelectedUserData(group));
};

export const clearAllData = () => async dispatch => {
    dispatch(SetSelectedUserID(0));
    dispatch(SetSelectedChannel(null));
    return dispatch(SetChatSucess([]));
};

export const SetChatNotificationResult = (Result) => async dispatch => {
    return dispatch(SetResult(Result));
};

export const SetChatNotificationName = (Result) => async dispatch => {
    return dispatch(SetName(Result));
};

export const ClearData = () => async dispatch => {
    return dispatch(SetClearData());
};

export const ClearUserSelectedData = (data) => async dispatch => {
    return dispatch(SetUserSelectedData(data));
};

export const ClearGroupUserSelectedData = (data) => async dispatch => {
    return dispatch(SetGroupUserSelectedData(data));
};

export const ClearItem = (index) => async dispatch => {
    return dispatch(SetClearItem(index));
};

export const setLoginName = (LoginName) => async dispatch => {
    return dispatch(SetLoginName(LoginName));
};

export const setChatID = (ChatID) => async dispatch => {
    return dispatch(SetChatID(ChatID));
};

export const setID = (ChatID) => async dispatch => {
    return dispatch(SetSelectedUserID(ChatID));
};

export const playerLists = (flag) => async dispatch => {
    return dispatch(SetPlayerList(flag));
};

export const removeOfflineUser = (index) => async dispatch => {
    return dispatch(SetOfflineUser(index));
};

export const saveChatHistories = (data) => async dispatch => {
    let code = localStorage.getItem('agencyCode');
    try {
        if (data.filedata === null) {
            await axios.post(`dispatch/api/dispatchchat/chathistories`, encrypt(JSON.stringify(data)), {
                headers: {
                    'Content-Type': 'application/json',
                }
            })
                .then(response => {
                    if (response.status == 200) {
                        dispatch(setDisableInput(false));
                        if (data.groupName == "") {
                            dispatch(SetUesrChatData(data))
                        }
                    }
                })
                .catch(error => {
                });
        }
        else {
            await axios.post(`fileupload/uploadAttachment/DispatchChat/${data.chatkey}/${code}`, data.filedata, {
            }).then(async response => {
                data.attachmentUrl = response.data.Location;
                data.attachmentType = response.data.AttachmentType;
                await axios.post(`dispatch/api/dispatchchat/chathistories`, encrypt(JSON.stringify(data)))
                    .then(response => {
                        if (response.status == 200) {
                            dispatch(setDisableInput(false));
                            if (data.groupName == "") {
                                dispatch(SetUesrChatData(data))
                            }
                        }
                    })
                    .catch(error => {
                    });
            });
        }
    } catch (e) {
        return console.error(e.message);
    }
};

export const getUserChatHistory = (selectedchannel, currentRPSUserDetails) => async dispatch => {
    try {
        await axios.get(`dispatch/api/dispatchchat/getuserschathistories/${selectedchannel}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    let filterData = response.data.filter(filter => filter.sendTo[0].rpsUserID === currentRPSUserDetails.RPSUserID.toString())
                    if (filterData.length > 0) {
                        dispatch(UpdateUserChatReadReciept(response.data));
                    }
                    return dispatch(setUserChatDataFromAPI(response.data));
                }
            })
            .catch(error => {
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const getGroupChatHistory = (groupName) => async dispatch => {
    try {
        const agencyCode = localStorage.getItem('agencyCode');
        await axios.get(`dispatch/api/dispatchchat/getgroupschathistories/${groupName}/${agencyCode}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    let filterData = response.data.filter(filter => filter.groupName === localStorage.getItem('groupName'))
                    if (filterData.length > 0) {
                        dispatch(UpdateGroupChatReadReciept(response.data));
                    }
                    return dispatch(setGroupChatDataFromAPI(response.data));
                }
            })
            .catch(error => {
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const getBroadCastChatHistory = (userName, Broadcast) => async dispatch => {
    try {
        const agencyCode = localStorage.getItem('agencyCode');
        await axios.get(`dispatch/api/dispatchchat/getbroadcastchathistories/${userName}/${Broadcast}/${agencyCode}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    return dispatch(setBroadcastChatDataFromAPI(response.data));
                }
            })
            .catch(error => {
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const saveBroadcastHistories = (data) => async dispatch => {
    let code = localStorage.getItem('agencyCode');
    try {
        let x = data.filter(x => x.channel === "Broadcast")[0];
        data.Agency_Code = code;
        if (x.filedata === null) {
            await axios.post(`dispatch/api/dispatchchat/broadcasthistory`, encrypt(JSON.stringify(data)))
                .then(response => {
                    if (response.status === 200) {
                        dispatch(setDisableInput(false));
                        let x = data.filter(x => x.channel === "Broadcast")
                        if (x.length > 0) {
                            dispatch(setBroadcastList(x[0]))
                        }
                    }
                })
                .catch(error => {
                });
        }
        else {
            await axios.post(`fileupload/uploadAttachment/DispatchChat/${x.chatkey}/${code}`, x.filedata, {
            }).then(async response => {
                data.forEach(x => {
                    x.attachmentType = response.data.AttachmentType;
                    x.attachmentUrl = response.data.Location;
                    data.Agency_Code = code;
                })
                await axios.post(`dispatch/api/dispatchchat/broadcasthistory`, encrypt(JSON.stringify(data)), {
                    headers: {
                        'Content-Type': 'application/json',
                    }
                })
                    .then(response => {
                        if (response.status === 200) {
                            dispatch(setDisableInput(false));
                            let x = data.filter(x => x.channel === "Broadcast")
                            if (x.length > 0) {
                                dispatch(setBroadcastList(x[0]))
                            }
                        }
                    })
                    .catch(error => {
                    });
            });
        }
    } catch (e) {
        return console.error(e.message);
    }
};

export const setChatList = (data) => async dispatch => {
    if (data.groupName == "" && !data.channel.includes("Broadcast")) {
        if (data.channel == localStorage.getItem('channel')) {
            return dispatch(SetUesrChatData(data));
        }
    }
    else if (data.channel.includes("Broadcast")) {
        return dispatch(SetGroupChatData(data));
    }
    else {
        return dispatch(SetGroupChatData(data));
    }
};

export const setBroadcastList = (data) => async dispatch => {
    return dispatch(setBroadcastChatData(data));
};

export const UpdateUserChatReadReciept = (payload) => async (dispatch) => {
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const userID = currentRPSUserDetails.RPSUserID.toString();
    const batchSize = 100; // Set the batch size
    const encryptData = (data) => encrypt(JSON.stringify(data)); // Helper for encryption

    // Function to process a single batch
    const processBatch = async (batch) => {
        try {
            const response = await axios.post(`dispatch/api/dispatchchat/updateuserchatreadreceipt`, encryptData(batch));
            if (response.status === 200) {
                response.data = JSON.parse(decrypt(response.data));
                dispatch(updateIndividualUnreadChatDataFromAPI(response.data));
            }
        } catch (error) {
            console.error('Batch error:', error.message);
        }
    };

    try {
        // Split the payload into batches and process each batch
        for (let i = 0; i < payload.length; i += batchSize) {
            const batch = payload.slice(i, i + batchSize); // Create a batch
            await processBatch(batch); // Wait for the current batch to complete
        }

        // Once all batches are done, fetch unread messages
        return dispatch(getUnreadMessage(userID));
    } catch (error) {
        console.error('UpdateUserChatReadReciept error:', error.message);
    }
};

export const UpdateIndividualChatReadReciept = (data) => async dispatch => {
    try {
        await axios.post(`dispatch/api/dispatchchat/updateindividualchatreadreceipt`, encrypt(JSON.stringify(data)))
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setUnreadChatDataFromAPI([]));
                    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
                    return dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()))
                }
            })
            .catch(error => {
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const getUnreadMessage = (userID) => async dispatch => {
    try {
        await axios.get(`dispatch/api/dispatchchat/getunreadmessage/${userID}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
                    let filterData = response.data.filter(x => x.sendFrom !== currentRPSUserDetails.userName)
                    return dispatch(setUnreadChatDataFromAPI(filterData));
                }
            })
            .catch(error => {
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const UpdateGroupChatReadReciept = (payload) => async dispatch => {
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const userID = currentRPSUserDetails.RPSUserID.toString();
    const batchSize = 100; // Set the batch size
    const encryptData = (data) => encrypt(JSON.stringify(data)); // Helper for encryption

    // Function to process a single batch
    const processBatch = async (batch) => {
        try {
            let updatedData = { data, userID }
            const response = await axios.post(`dispatch/api/dispatchchat/updategroupchatreadreceipt`, encryptData(updatedData));
            if (response.status === 200) {
                response.data = JSON.parse(decrypt(response.data));
                dispatch(updateIndividualUnreadChatDataFromAPI(response.data));
            }
        } catch (error) {
            console.error('Batch error:', error.message);
        }
    };

    try {
        // Split the payload into batches and process each batch
        for (let i = 0; i < payload.length; i += batchSize) {
            const batch = payload.slice(i, i + batchSize); // Create a batch
            await processBatch(batch); // Wait for the current batch to complete
        }

        // Once all batches are done, fetch unread messages
        return dispatch(getUnreadMessage(userID));
    } catch (error) {
        console.error('UpdateUserChatReadReciept error:', error.message);
    }
};

export const UpdateGroupChat = (data) => async dispatch => {
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    let userID = currentRPSUserDetails.RPSUserID.toString()
    let updatedData = { data, userID }
    try {
        await axios.post(`dispatch/api/dispatchchat/updategroupchat`, encrypt(JSON.stringify(updatedData)))
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    dispatch(setUnreadChatDataFromAPI([]));
                    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
                    return dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()))
                }
            })
            .catch(error => {
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const setUserChatStatus = (data) => async dispatch => {
    return dispatch(SetUserChatStatus(data));;
};

export const saveAgencyHistories = (data) => async dispatch => {
    let code = localStorage.getItem('agencyCode');
    try {
        let x = data.filter(x => x.channel === x.agencyName)[0];
        data.Agency_Code = code;
        if (x.filedata === null) {
            await axios.post(`dispatch/api/dispatchchat/agencyHistory`, encrypt(JSON.stringify(data)))
                .then(response => {
                    if (response.status === 200) {
                        dispatch(setDisableInput(false));
                        let x = data.filter(x => x.channel === x.agencyName)
                        if (x.length > 0) {
                            dispatch(setAgencyMsgList(x[0]))
                        }
                    }
                })
                .catch(error => {
                });
        }
        else {
            await axios.post(`fileupload/uploadAttachment/DispatchChat/${x.chatkey}/${code}`, x.filedata, {
            }).then(async response => {
                data.forEach(x => {
                    x.attachmentType = response.data.AttachmentType;
                    x.attachmentUrl = response.data.Location;
                    data.Agency_Code = code;
                })
                await axios.post(`dispatch/api/dispatchchat/agencyHistory`, encrypt(JSON.stringify(data)), {

                })
                    .then(response => {
                        if (response.status === 200) {
                            dispatch(setDisableInput(false));
                            let x = data.filter(x => x.channel === x.agencyName)
                            if (x.length > 0) {
                                dispatch(setAgencyMsgList(x[0]))
                            }
                        }
                    })
                    .catch(error => {
                    });
            });
        }
    } catch (e) {
        return console.error(e.message);
    }
};

export const updateAgencyChatReadReceipt = (payload) => async dispatch => {
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const userID = currentRPSUserDetails.RPSUserID.toString();
    const batchSize = 100; // Set the batch size
    const encryptData = (data) => encrypt(JSON.stringify(data)); // Helper for encryption

    // Function to process a single batch
    const processBatch = async (batch) => {
        try {
            let updatedData = { data, userID }
            const response = await axios.post(`dispatch/api/dispatchchat/updateAgencyChatReadReceipt`, encryptData(updatedData));
            if (response.status === 200) {
                response.data = JSON.parse(decrypt(response.data));
                dispatch(updateIndividualUnreadChatDataFromAPI(response.data));
            }
        } catch (error) {
            console.error('Batch error:', error.message);
        }
    };

    try {
        // Split the payload into batches and process each batch
        for (let i = 0; i < payload.length; i += batchSize) {
            const batch = payload.slice(i, i + batchSize); // Create a batch
            await processBatch(batch); // Wait for the current batch to complete
        }

        // Once all batches are done, fetch unread messages
        return dispatch(getUnreadMessage(userID));
    } catch (error) {
        console.error('UpdateUserChatReadReciept error:', error.message);
    }
};

export const setAgencyMsgList = (data) => async dispatch => {
    return dispatch(setAgencyChatData(data));
};

export const getAgencyChatHistory = (agencyName) => async dispatch => {
    try {
        await axios.get(`dispatch/api/dispatchchat/getAgencychathistories/${agencyName}`)
            .then(async (response) => {
                if (response.status === 200) {
                    response.data = JSON.parse(decrypt(response.data));
                    let filterData = response.data.filter(filter => filter.agencyName === agencyName);
                    if (filterData.length > 0) {
                        dispatch(updateAgencyChatReadReceipt(response.data));
                    }
                    return dispatch(setDepartmentChatDataFromAPI(response.data));
                }
            })
            .catch(error => {
            });
    } catch (e) {
        return console.error(e.message);
    }
};

const initialState = {
    messageUserdata: [],
    uniqueAgencyObjArray: [],
    uniqueGroupObjArray: [],
    messageUserSuccess: false,
    //chatList: [],
    chatList: {},
    groupchatList: [],
    chatSuccess: false,
    selectedUser: [],
    selectedUserId: 0,
    selectedGroup: [],
    selectedGroupID: 0,
    selectedchannel: null,
    channels: [],
    isloading: false,
    chatNotification: {},
    Result: [],
    Name: [],
    LoginName: [],
    ChatID: [],
    FilteredArray: [],
    PlayerList: [],
    SetChatData: [],
    SetGroupChatData: [],
    SetDepartmentChatData: [],
    SetBroadcastChatData: [],
    unreadMessage: [],
    unreadIndividualMessage: [],
    unreadMessageFlag: false,
    userChatStatus: [],
    scrollFlag: false,
    disableInput: false,
    isOnline: false
};

const dispatchChatSlice = createSlice({
    name: 'dispatchChat',
    initialState,
    reducers: {
        SetMesssageUserDataSuccess: (state, action) => {
            state.messageUserSuccess = true;
            state.messageUserdata = action.payload;
        },
        SetMesssageUserDataError: (state, action) => {
            state.messageUserSuccess = false;
            state.messageUserdata = [];
        },
        SetUniqueAgencyObjArray: (state, action) => {
            state.uniqueAgencyObjArray = action.payload;
        },
        SetUniqueGroupNameObjArray: (state, action) => {
            state.uniqueGroupObjArray = action.payload;
        },
        SetChatSucess: (state, action) => {
            state.chatSuccess = true;
            state.chatList = { ...state.chatList, ...action.payload };
        },
        SetChatError: (state, action) => {
            state.chatSuccess = false;
            state.chatList = [];
        },
        SetGroupChatSucess: (state, action) => {
            state.groupchatList = action.payload
        },
        SetGroupChatError: (state, action) => {
            state.groupchatList = [];
        },
        SetSelectedUserData: (state, action) => {
            state.selectedUser = action.payload;
        },
        SetSelectedUserID: (state, action) => {
            state.selectedUserId = action.payload;
        },
        SetSelectedGroupData: (state, action) => {
            state.selectedGroup = action.payload;
        },
        SetSelectedGroupID: (state, action) => {
            state.selectedGroupID = action.payload;
        },
        SetSelectedChannel: (state, action) => {
            state.selectedchannel = action.payload;
        },
        SetChannelList: (state, action) => {
            state.channels = action.payload;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        setDisableInput: (state, action) => {
            state.disableInput = action.payload;
        },
        SetChatNotification: (state, action) => {
            state.chatNotification = { ...state.chatNotification, ...action.payload };
        },
        SetChatNotificationError: (state, action) => {
            state.chatNotification = {}
        },
        SetResult: (state, action) => {
            state.Result = [...state.Result, action.payload];
        },
        SetClearData: (state, action) => {
            state.Result = []
        },
        SetUserSelectedData: (state, action) => {
            let name = action.payload.name
            let FilteredArray = state.Result.filter(item => item.name == name.trim())
            if (FilteredArray.length > 0) {
                let x = FilteredArray.filter(item => item.chatID !== undefined)
                state.Result = x
            }
        },
        SetGroupUserSelectedData: (state, action) => {
            let group = action.payload.groups
            let name = action.payload.name
            let FilteredArray = state.Result.filter(item => item.chatID !== group.trim())
            if (FilteredArray.length >= 0) {
                let x = FilteredArray.filter(item => item.chatID !== group.trim())
                state.Result = x
            }
        },
        SetClearItem: (state, action) => {
            var index = action.payload
            if (index !== -1) {
                state.Result.splice(index, 1);
            }
        },
        SetOfflineUser: (state, action) => {
            var index = state.PlayerList.indexOf(action.payload)
            if (index !== -1) {
                state.PlayerList.splice(index, 1);
            }
        },
        SetLoginName: (state, action) => {
            state.LoginName = action.payload;
            state.ChatID = []
        },
        SetChatID: (state, action) => {
            state.ChatID = action.payload;
            state.LoginName = []
        },
        SetPlayerList: (state, action) => {
            var index = state.PlayerList.indexOf(action.payload)
            if (index == -1 && action.paylod !== "testUniquid") {
                state.PlayerList = [...state.PlayerList, action.payload];
            }
        },
        SetUesrChatData: (state, action) => {
            state.scrollFlag = true;
            var userchat = state.SetChatData.find((x) => x.chatkey === action.payload.chatkey);
            if (userchat === undefined) {
                state.SetChatData = [...state.SetChatData, action.payload];
            }
        },
        SetGroupChatData: (state, action) => {
            state.scrollFlag = true;
            var groupchat = state.SetGroupChatData.find((x) => x.chatkey === action.payload.chatkey);
            if (groupchat === undefined) {
                state.SetGroupChatData = [...state.SetGroupChatData, action.payload];
            }
        },
        setBroadcastChatData: (state, action) => {
            state.scrollFlag = true;
            state.SetBroadcastChatData = [...state.SetBroadcastChatData, action.payload];
        },
        setAgencyChatData: (state, action) => {
            state.scrollFlag = true;
            state.SetDepartmentChatData = [...state.SetDepartmentChatData, action.payload];
        },
        setUserChatDataFromAPI: (state, action) => {
            state.SetChatData = action.payload;
        },
        setGroupChatDataFromAPI: (state, action) => {
            state.SetGroupChatData = action.payload;
        },
        setDepartmentChatDataFromAPI: (state, action) => {
            state.SetDepartmentChatData = action.payload;
        },
        setBroadcastChatDataFromAPI: (state, action) => {
            state.SetBroadcastChatData = action.payload;
        },
        setUnreadChatDataFromAPI: (state, action) => {
            state.unreadMessageFlag = true;
            state.unreadMessage = action.payload;
        },
        setIndividualUnreadChatDataFromAPI: (state, action) => {
            state.unreadMessageFlag = true;
            let data, filterdata;
            let x = action.payload.forEach(x => (
                data = state.unreadMessage.filter(user => user._id !== x._id),
                filterdata = state.unreadMessage.filter(user => user.channel !== x.channel)
            ))
            state.unreadMessage = [...data, ...filterdata]
        },
        updateIndividualUnreadChatDataFromAPI: (state, action) => {
            state.unreadMessageFlag = true;
            state.unreadMessage = []
        },
        SetUserChatStatus: (state, action) => {
            state.userChatStatus = action.payload;
        },
        SetIsOnline: (state, action) => {
            state.isOnline = action.payload;
        }
    },
    extraReducers: {}
});

export const {
    SetMesssageUserDataSuccess,
    SetMesssageUserDataError,
    SetUniqueAgencyObjArray,
    SetUniqueGroupNameObjArray,
    SetChatSucess,
    SetChatError,
    SetSelectedUserData,
    SetSelectedUserID,
    SetSelectedGroupData,
    SetSelectedGroupID,
    SetSelectedChannel,
    SetChannelList,
    SetGroupChatSucess,
    SetGroupChatError,
    setLoading,
    SetChatNotification,
    SetChatNotificationError,
    SetResult,
    SetClearData,
    SetLoginName,
    SetChatID,
    SetClearItem,
    SetUserSelectedData,
    SetGroupUserSelectedData,
    SetPlayerList,
    SetOfflineUser,
    SetUesrChatData,
    SetGroupChatData,
    setUserChatDataFromAPI,
    setGroupChatDataFromAPI,
    setDepartmentChatDataFromAPI,
    setBroadcastChatDataFromAPI,
    setBroadcastChatData,
    setAgencyChatData,
    setUnreadChatDataFromAPI,
    setIndividualUnreadChatDataFromAPI,
    updateIndividualUnreadChatDataFromAPI,
    SetUserChatStatus,
    setDisableInput,
    SetIsOnline
} = dispatchChatSlice.actions;

export default dispatchChatSlice.reducer;
