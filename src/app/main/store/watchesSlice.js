import { createSlice } from '@reduxjs/toolkit';
import { showMessage } from 'app/store/fuse/messageSlice';
import axios from 'axios';
import { async } from 'q';
import { encrypt, decrypt } from '../../security';

export const getWatchSummary = () => async dispatch => {
    try {
        dispatch(setLoading(true));
        return axios
            .get(`dispatch/api/watch/WatchSummary`)
            .then(async (response) => {
                if (response.status === 200) {
                    const res = await JSON.parse(decrypt(response.data));
                    const groupBywatchtype = res.reduce((group, product) => {
                        const { watchtype } = product;
                        group[watchtype] = group[watchtype] ?? [];
                        group[watchtype].push(product);
                        return group;
                    }, {});
                    const groupByZone = res.reduce((group, product) => {
                        const { zone } = product;
                        group[zone] = group[zone] ?? [];
                        group[zone].push(product);
                        return group;
                    }, {});

                    dispatch(setLoading(false));
                    return dispatch(WatchSummarySuccess(groupBywatchtype)), dispatch(WatchSummarySuccess1(groupByZone));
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
                    return dispatch(WatchSummaryListError());
                }
            })
            .catch(error => {
                dispatch(setLoading(false));

                return dispatch(WatchSummaryListError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};


export const GetWatchActivityType = (data) => async dispatch => {
    try {
        dispatch(setLoading(true));
        return axios.post(`dispatch/api/watch/WatchActivity/GetActivity`, JSON.stringify(data))
            .then(async (response) => {
                if (response.status === 200) {
                    const res = await JSON.parse(decrypt(response.data));
                    dispatch(setLoading(false));
                    return dispatch(WatchTypesActivitySuccess(res));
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
                    return dispatch(WatchTypeActivityError());
                }
            })
            .catch(error => {
                dispatch(setLoading(false));
                return dispatch(WatchTypeActivityError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const getWatchType = () => async dispatch => {
    try {
        return axios
            .get(`dispatch/api/watch/WatchActivity/GetActivityTypes`)
            .then(async (response) => {
                if (response.status === 200) {
                    const res = await JSON.parse(decrypt(response.data));
                    return dispatch(WatchTypesSuccess(res));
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
                    dispatch(setLoading(false));
                    return dispatch(WatchTypeError());
                }
            })
            .catch(error => {
                return dispatch(WatchTypeError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const AddNewActivityToWatchList = (data, WatchID, NumActivity) => async dispatch => {
    try {
        dispatch(setLoading(true));
        return axios.post(`dispatch/api/watch/WatchActivity/AddNewActivity`, (encrypt(JSON.stringify(data))))
            .then(async (response) => {
                if (response.status === 200) {
                    const res = await JSON.parse(decrypt(response.data));
                    dispatch(GetWatchActivityType({ WatchID, NumActivity }))
                    dispatch(setLoading(false));
                    return dispatch(AddNewActivityToWatchListSuccess());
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
                    return dispatch(AddNewActivityToWatchListFailure());
                }
            })
            .catch(error => {
                dispatch(setLoading(false));
                return dispatch(AddNewActivityToWatchListFailure());
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const setSelectedWathCall = (item) => async dispatch => {
    dispatch(SetSelectedWatchCallSuccess(item));
};

export const getResult = (result) => async dispatch => {
    return dispatch(dispatchResult(result));
};

const initialState = {
    watchsummarysuccess: false,
    watchsummarydata: [],
    WatchTypesSuccess: false,
    watchtypedata: [],
    selectecWatchCall: [],
    WatchTypesActivitySuccess: false,
    WatchTypesActivitydata: [],
    isloading: false,
    WatchTypesActivitydata: [],
    AddNewActivityToWatchListSuccess: false,


    watchsummarysuccess1: false,
    watchsummarydata1: [],
    dispatchResultData: []
};

const watchesSlice = createSlice({
    name: 'watches',
    initialState,
    reducers: {
        WatchSummarySuccess: (state, action) => {
            state.watchsummarysuccess = true;
            state.watchsummarydata = action.payload;
        },
        WatchSummarySuccess1: (state, action) => {
            state.watchsummarysuccess1 = true;
            state.watchsummarydata1 = action.payload;
        },

        WatchSummaryListError: (state, action) => {
            state.watchsummarysuccess = false;
            state.watchsummarydata = [];
        },
        WatchTypesSuccess: (state, action) => {
            state.WatchTypesSuccess = true;
            state.watchtypedata = action.payload;
        },

        WatchTypeError: (state, action) => {
            state.WatchTypesSuccess = false;
            state.watchtypedata = [];
        },
        SetSelectedWatchCallSuccess: (state, action) => {
            state.selectecWatchCall = action.payload;
        },
        SetSelectedWatchCallError: (state, action) => {
            state.selectecWatchCall = [];
        },
        WatchTypesActivitySuccess: (state, action) => {
            state.WatchTypesActivitySuccess = true;
            state.WatchTypesActivitydata = action.payload;
        },
        WatchTypeActivityError: (state, action) => {
            state.WatchTypesActivitySuccess = false;
            state.WatchTypesActivitydata = [];
        },
        AddNewActivityToWatchListSuccess: (state, action) => {
            state.AddNewActivityToWatchListSuccess = true;
        },
        AddNewActivityToWatchListFailure: (state, action) => {
            state.AddNewActivityToWatchListSuccess = false;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        dispatchResult: (state, action) => {
            state.dispatchResultData = action.payload;
        },
    },
    extraReducers: {}
});

export const {
    WatchSummarySuccess,
    WatchSummaryListError,
    WatchTypesSuccess,
    WatchTypeError,
    SetSelectedWatchCallSuccess,
    SetSelectedWatchCallError,
    WatchTypesActivitySuccess,
    WatchTypeActivityError,
    setLoading,
    AddNewActivityToWatchListSuccess,
    AddNewActivityToWatchListFailure,
    WatchSummarySuccess1,
    dispatchResult
} = watchesSlice.actions;

export default watchesSlice.reducer;
