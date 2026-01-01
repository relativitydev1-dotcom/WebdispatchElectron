import { createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import moment from 'moment';
import { encrypt, decrypt } from '../../security';
import { showMessage } from 'app/store/fuse/messageSlice';

export const ReplaySearchByCalls = (startDate, endDate) => async dispatch => {
    dispatch(setLoading(true))
    const sDate = moment(startDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    const eDate = moment(endDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');

    let data = {
        sDate,
        eDate
    }
    try {
        await axios.post(`dispatch/api/replayhistory/ReplaySearch/ListSearchCallsByDate`, (encrypt(JSON.stringify(data))), {

        })
            .then(response => {
                dispatch(setLoading(false))
                if (response.status === 200) {
                    return dispatch(replaySearchByCallsSuccess(JSON.parse(decrypt(response.data))));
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
                    return dispatch(replaySearchByCallsError());
                }
            })
            .catch(error => {
                dispatch(setLoading(false))
                dispatch(replaySearchByCallsError(error));
            });
    } catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

function getLocalOffset() {
    var offset = new Date().toString().match(/([-\+][0-9]+)\s/)[1];
    return `${offset.slice(0, 3)}:${offset.slice(3, offset.length)}`
}


export const ReplaySearchByUnit = (startDate, endDate) => async dispatch => {
    debugger
    dispatch(setLoading(true))
    const sDate = moment(startDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    const eDate = moment(endDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    let data = {
        sDate,
        eDate
    }
    try {
        await axios.post(`dispatch/api/replayhistory/ReplaySearch/ListSearchUnitsByDate`, (encrypt(JSON.stringify(data))), {
        }).then(response => {
            debugger
            dispatch(setLoading(false))
            if (response.status === 200) {
                response.data = JSON.parse(decrypt(response.data))
                return dispatch(replaySearchByUnitSuccess(response.data));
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
                return dispatch(replaySearchByUnitError());
            }
        })
            .catch(error => {
                dispatch(setLoading(false))
                dispatch(replaySearchByUnitError(error));
            });
    } catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const ReplaySearchByOfficer = (startDate, endDate) => async dispatch => {
    dispatch(setLoading(true))
    const sDate = moment(startDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    const eDate = moment(endDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    let data = {
        sDate,
        eDate
    }
    try {
        await axios.post(`dispatch/api/replayhistory/ReplaySearch/ListSearchOfficersByDate`, (encrypt(JSON.stringify(data))), {

        }).then(response => {
            dispatch(setLoading(false))
            if (response.status === 200) {
                return dispatch(replaySearchByOfficerSuccess(JSON.parse(decrypt(response.data))));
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
                return dispatch(replaySearchByOfficerError());
            }
        })
            .catch(error => {
                dispatch(setLoading(false))
                dispatch(replaySearchByOfficerError(error));
            });
    } catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const GetReplayHistoryByUnit = (startDate, endDate, lstUnits) => async dispatch => {
    dispatch(setLoading(true))
    const sDate = moment(startDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    const eDate = moment(endDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    let data = {
        lstUnits,
        sDate,
        eDate
    }
    try {
        await axios.post(`dispatch/api/replayhistory/ReplaySearch/GetReplayHistoryByUnit`, (encrypt(JSON.stringify(data))), {

        },
            {
                onDownloadProgress: progressEvent => {
                    dispatch(replayDownloadProgress(Math.floor(progressEvent.loaded / progressEvent.total * 100)));
                }
            })
            .then(response => {
                dispatch(setLoading(false))
                if (response.status === 200) {
                    return dispatch(replayHistoryByUnitSuccess(JSON.parse(decrypt(response.data))));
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
                    return dispatch(replaySearchByUnitError());
                }
            })
            .catch(error => {
                dispatch(setLoading(false))
                dispatch(replaySearchByUnitError(error));
            });
    } catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const GetReplayHistoryByOfficers = (startDate, endDate, lstOfsID) => async dispatch => {
    dispatch(setLoading(true))
    const sDate = moment(startDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    const eDate = moment(endDate).subtract(getLocalOffset()).format('MM/DD/YYYY, HH:mm:ss');
    let data = {
        sDate,
        eDate,
        lstOfsID
    }
    try {
        await axios.post(`dispatch/api/replayhistory/ReplaySearch/GetReplayHistoryByOfficer`, (encrypt(JSON.stringify(data))), {

        })
            .then(response => {

                dispatch(setLoading(false))
                if (response.status === 200) {
                    response.data = (JSON.parse(decrypt(response.data)));
                    return dispatch(replayHistoryByOfficerSuccess((response.data)));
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
                    return dispatch(replaySearchByOfficerError());
                }
            })
            .catch(error => {
                dispatch(replaySearchByOfficerError(error));
            });
    } catch (e) {
        return console.error(e.message);
    }
};

export const GetReplayHistoryByCall = (callID) => async dispatch => {
    try {
        dispatch(setLoading(true))
        await axios.get(`dispatch/api/replayhistory/ReplayHistory/GetReplayHistoryByCall/${callID}`, {

        })
            .then(response => {
                dispatch(setLoading(false))
                if (response.status === 200) {
                    return dispatch(replayHistoryByCallSuccess(JSON.parse(decrypt(response.data))));
                }
                else {
                    dispatch(setLoading(false))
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
                    return dispatch(replayHistoryByCallError());
                }
            })
            .catch(error => {
                dispatch(setLoading(false))
                dispatch(replayHistoryByCallError(error));
            });
    } catch (e) {
        dispatch(setLoading(false))
        return console.error(e.message);
    }
};

export const SetLineChartData = (data) => async dispatch => {
    try {
        return dispatch(setChartDataSuccess(data));
    } catch (e) {
        return console.error(e.message);
    }
};

export const updateLineData = (line, data) => {
    return
}
export const setSelectedUnit = (lstUnit) => async dispatch => {
    try {
        ;
        return dispatch(setSelectedUnitsSuccess(lstUnit));
    } catch (error) {

    }
}
export const SetSelectedUnitID = (unitID) => async dispatch => {
    try {
        return dispatch(setSelectedUnitIDSuccess(unitID));
    } catch (error) {

    }
}

const initialState = {
    replaySearchsuccess: false,
    replayHitoryByUnitsuccess: false,
    replaySearchByUnit: [],
    replayHistoryByUnit: [],
    replaySearchByCalls: [],
    replayHistoryByCall: [],
    replaySearchByOfficer: [],
    replayHistoryByOfficer: [],
    isloading: false,
    selectedUnits: [],
    selectedUnitID: 0,
    downloadProgress: 0,
    replaySearcherror: {
        startDate: null,
        endDate: null
    },
    lineChartData: {
        series: [{
            name: "Speed",
            data: []
        }],
        options: {
            annotations: {


                points: [
                    {
                        x: moment("2021-07-21T08:51:44").format('DD/MM	 hh:mm:ss'),
                        y: 28,
                        marker: {
                            size: 6,
                            fillColor: "#fff",
                            strokeColor: "#2698FF",
                            radius: 2
                        },
                        label: {
                            borderColor: "#FF4560",
                            offsetY: 0,
                            style: {
                                color: "#fff",
                                background: "#FF4560"
                            },

                            text: "Point Annotation (XY)"
                        }
                    }
                ]
            },
            chart: {
                height: 350,
                type: 'line',
            },

            stroke: {
                curve: 'straight'
            },
            title: {
                text: 'Speed by time',
                align: 'left'
            },
            grid: {
                row: {
                    colors: ['#f3f3f3', 'transparent'],
                    opacity: 0.5
                },
            },
            xaxis: {
                categories: [],
                labels: {
                    show: false,
                    format: 'dd/MM',
                }
            }
        },


    }
};


const replaySearchSlice = createSlice({
    name: 'replayHistory',
    initialState,
    reducers: {
        replaySearchByCallsSuccess: (state, action) => {
            state.replaySearchsuccess = true;
            state.replaySearchByCalls = action.payload != null ? action.payload : [];
        },
        replaySearchByCallsError: (state, action) => {
            state.replaySearchsuccess = false;
            state.replaySearchByCalls = [];
        },
        replayHistoryByCallSuccess: (state, action) => {
            state.replayHistoryByCall = action.payload != null ? action.payload : [];
        },
        replayHistoryByCallError: (state, action) => {
            state.replayHistoryByCall = [];
            state.replayHitoryByUnitsuccess = false;
        },
        replaySearchByUnitSuccess: (state, action) => {
            state.replaySearchsuccess = true;
            state.replaySearchByUnit = action.payload;
        },
        replaySearchByUnitError: (state, action) => {
            state.replaySearchsuccess = false;
            state.replaySearchByUnit = [];
            state.replayHitoryByUnitsuccess = false;
        },
        replayHistoryByUnitSuccess: (state, action) => {
            state.replayHistoryByUnit = action.payload;
            state.replayHitoryByUnitsuccess = false;

        },
        replayHistoryByOfficerSuccess: (state, action) => {
            state.replayHistoryByOfficer = action.payload;
            state.replayHitoryByUnitsuccess = false;
        },
        setLoading: (state, action) => {
            state.isloading = action.payload;
        },
        replaySearchByOfficerSuccess: (state, action) => {
            state.replaySearchByOfficer = action.payload;
        },
        replaySearchByOfficerError: (state, action) => {
            state.replayHistoryByCall = [];
            state.replayHitoryByUnitsuccess = false;
        },
        replayHistoryByUnitError: (state, action) => {
            state.replayHistoryByCall = [];
        },
        replayDownloadProgress: (state, action) => {
            state.downloadProgress = action.payload
        },
        setSelectedUnitsSuccess: (state, action) => {
            state.selectedUnits = action.payload
        },
        setSelectedUnitIDSuccess: (state, action) => {
            state.selectedUnitID = action.payload
        },
        setChartDataSuccess: (state, action) => {
            state.lineChartData = {
                options: {
                    ...state.lineChartData.options,
                    // stroke: {
                    //     ...state.lineChartData.options.stroke,
                    //     curve: state.lineChartData.options.stroke.curve
                    // },
                    // markers: {
                    //     ...state.lineChartData.options.markers,
                    //     size: state.lineChartData.options.markers.size
                    // },
                    xaxis: {
                        categories: action.payload.map(val => val.callID)
                    }
                },
                series: [{
                    data: action.payload.map(val => val.speed)
                }]
            }

        }
    },
    extraReducers: {}
});

export const {
    replaySearchByCallsSuccess,
    replaySearchByCallsError,
    replayHistoryByCallSuccess,
    replayHistoryByCallError,
    replaySearchByUnitSuccess,
    replaySearchByUnitError,
    replayHistoryByUnitSuccess,
    replayHistoryByUnitError,
    replayDownloadProgress,
    replaySearchByOfficerSuccess,
    replaySearchByOfficerError,
    replayHistoryByOfficerSuccess,
    setChartDataSuccess, setSelectedUnitsSuccess,
    setSelectedUnitIDSuccess,
    setLoading
} = replaySearchSlice.actions;

export default replaySearchSlice.reducer;
