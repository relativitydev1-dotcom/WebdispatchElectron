import { makeStyles } from '@mui/styles';
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import 'leaflet/dist/leaflet.css';
import "./MobileDispatchNew.css";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import AddCitationDialog from '../Dailog/AddCitation';
import QueryVehicleSearch from '../Dailog/QueryVehicleSearch';
import QueryPersonSearch from '../Dailog/QueryPersonSearch';
import QueryGunSearch from '../Dailog/QueryGunSearch';
import QueryBoatSearch from '../Dailog/QueryBoatSearch';
import QueryArticleSearch from '../Dailog/QueryArticleSearch';
import AddTrafficStopDialog from '../components/TrafficStopDialog/AddTrafficStop';
import StatusChangeDialog from '../Dailog/StatusChangeDialog';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FuseLoading from '@fuse/core/FuseLoading';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import {
    Grid, Card, CardContent, AppBar, Typography, Backdrop, Tabs,
    Tab, ButtonGroup, Button, List, Icon,
} from "@mui/material";
import clsx from 'clsx';
import TabPanel from '../components/TabPanel/TabPanel'
import Avatar from '@mui/material/Avatar';
import {
    getDispatchCalls, getDispatchCallsDateSort, getHydrantSummaryGetByRadius,
    getDispatchCallDetails, GetReplayHistoryByCall, getDispatchCallsPrioritySort,
    getRecentCalls, setAllMapView, updateSelectedCall, getDispatchCallIcons,
    setPinnedCall, setUnpinnedCall, setIsHydrantToogleValue, getLocationHistoryCalls,
    getLocationAlertCalls, dispatchCallInfoUpdate, UpdateMobileUnitStatus,
    getDispatchCodeList, getNonCallStatus, setOnDutyListSuccess, GetOnDutyLists,
    dispatchUpdatedUnitLocationSuccess, dispatchMyDispatchCalls, updateCallDetails,
    setDispatchUserCurrentStatus, GetAttachmentsByCallId, setDispatchAttachments,
    trafficStop, securityCheck, transportCall, getProbableCause, GetTrafficStopDispositions,
    transportMedicalCall, GetClosestLocationByUnit, GetTrafficStopReasons, setSelectedClosestLocation,
    PutyOnDutyAndStartTrafficAndSecurityCheckCall,
    setDispatchUserUnitName,
    dispatchSecurityCallSuccessValue,
    dispatchTrafficStopCallSuccessValue,
    GetTrafficStopDispositionsAndTrafficStopReasons,
    setClosestLocationByUnit,
} from '../store/dispatchCallSlice';
import CallInfo from '../components/CallInfo/CallInfo';
import SelectedCallInfo from '../components/SelectedCallInfo/SelectedCallInfo';
import DispatchDetails from './DispatchDetails/DispatchDetails';
import FuseScrollbars from '@fuse/core/FuseScrollbars';
import IconButton from '@mui/material/IconButton';
import CardActions from '@mui/material/CardActions';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Collapse from '@mui/material/Collapse';
import CallNotesInfo from '../components/CallNotesInfo/CallNotesInfo';
import AssociatedPerson from '../components/AssociatedPerson/AssociatedPerson';
import AssociatedVehicle from '../components/AssociatedVehicle/AssociatedVehicle';
import AssociatedUnits from '../components/AssociatedUnits/AssociatedUnits';
import { withStyles } from '@mui/styles';
import Badge from '@mui/material/Badge';
import Tooltip from '@mui/material/Tooltip';
import TwitterIcon from '@mui/icons-material/Twitter';
import TweetDialog from '../Dailog/Tweet';
import SwitchToggle from '../SharedComponents/SwitchToggle/Switch';
import { SetView, isEmptyOrNull, isValidLocation, isValueNullOrUndefined } from '../utils/utils';
import { useWorker } from "@koale/useworker";
import getDataUsingWorker from 'src/app/security/backgroundThread.worker';
import { decrypt } from "src/app/security";
import useSound from 'use-sound';
import boopSfx from 'src/app/sounds/Notification.mp3';
import addNotification from 'react-push-notification';
import moment from 'moment';
import InfiniteScroll from 'react-infinite-scroll-component';
import ZoomLevelComponent from '../SharedComponents/ZoomLevelComponent/ZoomLevelComponent';
import MapZoomLevel from '../SharedComponents/MapZoomLevel/MapZoomLevel';
import SearchHistoryCall from '../components/SearchHistoryCallDispatch/SearchHistoryCallDispatch';
import MyStatus from '../components/MyStatus/MyStatus';
import TransportDetails from '../Dailog/TransposrtDetails';
import OnDutySetting from '../Dailog/OnDutySetting';
import AllCallMap from './DispatchMap/AllCallMap';
import MobileDispatchMap from './DispatchMap/MobileDispatchMap';
import Cookies from "js-cookie";
import { getWatchType } from '../store/watchesSlice';
import VideoCallDialog from '../Dailog/VideoCallDialog';
import VideoCallIcon from '@mui/icons-material/VideoCall';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import LowPriorityIcon from '@mui/icons-material/LowPriority';
import AddTransportCall from '../Dailog/AddTransportCall';
import { getVehicleOptionsListFromDB } from '../store/vehicleSlice';
import { GetAssociatedPersonCodeList, GetNcicHistoryByCallId } from '../store/personSlice';
import AddSecurityCall from '../components/SecurityCheck/AddSecurityCall';
import { showMessage } from 'app/store/fuse/messageSlice';
import { SaveMapDarkMode } from 'src/app/auth/store/userSlice';
import CallInfoGrid from '../components/CallInfo/CallInfoGrid';
import TableViewIcon from '@mui/icons-material/TableView';
import ListIcon from '@mui/icons-material/List';
import AddCallDisposition from '../Dailog/AddCallDisposition';

const useStyles = makeStyles((theme) => ({
    rootTab: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
    cardRoot: { minWidth: 275 },
    title: {
        fontSize: 20,
        fontStyle: 'bold',
        textAlign: 'center',
    },
    titleResolution: {
        fontSize: 15,
        fontStyle: 'bold',
        textAlign: 'center',
    },
    titleRight: {
        fontSize: 15,
        fontStyle: 'medium',
        textAlign: 'center',
    },
    titleRightResolution: {
        fontSize: 10,
        fontStyle: 'medium',
        textAlign: 'center',
    },
    expand: {
        transform: 'rotate(0deg)',
        transition: theme.transitions.create('transform', {
            duration: theme.transitions.duration.shortest,
        }),
    },
    expandOpen: { transform: 'rotate(180deg)', },
    buttonGroupRoot: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
    middleGrid: {
        height: '100%',
        paddingTop: '50%',
    },
    customButton: {
        '& .MuiButton-endIcon': {
            marginLeft: '0px', // Ensure this matches the value in the CSS file
        },
    },
    buttontext: {
        fontSize: window.innerWidth < 1612 ? '11px' : '14px',
    }
}));

const StyledBadge = withStyles((theme) => ({
    badge: {
        right: -8,
        top: 12,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px',
    },
}))(Badge);

const StyledBadgeForCallCount = withStyles((theme) => ({         // styling for call count in front of dispatch call label
    badge: {                                                     // 10/10/24 - Rishikesh Ghemud
        top: 12,
        border: `2px solid ${theme.palette.background.paper}`,
        background: theme.palette.background.paper,
        color: theme.palette.mode === 'light' ? 'black' : 'white',
        fontSize: '15px'
    },
}))(Badge);

const StyledBadgeForAccordion = withStyles((theme) => ({        // styling for count in right side accordion (notes, persons, vehicles)
    badge: {                                                    // 10/10/24 - Rishikesh Ghemud
        right: -20,
        top: 8,
        border: `2px solid ${theme.palette.background.paper}`,
        background: theme.palette.background.paper,
        color: theme.palette.mode === 'light' ? 'black' : 'white',
        padding: '0 4px',
    },
}))(Badge);

const m_1 = {
    textAlign: "center",
    fontSize: "15px",
    fontWeight: "800px"
};

const fw_35 = {
    fontWeight: '500',
    fontSize: '9px',
    margin: '1px'
};

const fw_8 = {
    fontWeight: '600',
    fontSize: '12px',
    margin: '1px'
};

let oldCallIdList = [];
let displayFlag = false

function MobileDispatchNew(props) {
    const navbarTheme = useSelector(selectNavbarTheme);
    const nav_css = {
        backgroundColor: navbarTheme.palette.primary.main,
        color: navbarTheme.palette.primary.contrastText,
    }

    const tab_css = {
        backgroundColor: navbarTheme.palette.secondary.main,
        color: navbarTheme.palette.primary.contrastText
    }

    //For Auto resize browser
    const [windowWidth, setWindowWidth] = useState(window.innerWidth)
    const [windowHeight, setWindowHeight] = useState(window.innerHeight)

    const setWindowDimensions = () => {
        setWindowWidth(window.innerWidth)
        setWindowHeight(window.innerHeight)
    };

    const scrollCallDiv = { overflow: "scroll", height: windowHeight - 270 };

    useEffect(() => {
        dispatch(getDispatchCallIcons());
        window.addEventListener('resize', setWindowDimensions);
        return () => {
            window.removeEventListener('resize', setWindowDimensions)
        }
    }, []);

    const classes = useStyles(props);
    const { t } = useTranslation('languageConfig');
    const user = useSelector(({ auth }) => auth.user);
    const dispatch = useDispatch();

    let timeoutID;
    let myCallType = parseInt(localStorage.getItem('myCallType'));
    let currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    let userID = currentRPSUserDetails === null ? "0" : currentRPSUserDetails.RPSUserID
    const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.loader);
    const pinnedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.pinnedCall);
    const callInfo = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callInfo);
    const searchCallInfo = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.searchCallInfo);
    const myCallInfo = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.myCallInfo);
    const recentCallInfo = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.recentCallInfo);
    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
    const callDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callDetails);
    const isHydrantToogle = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.isHydrantToogle);
    const themes = useSelector(({ fuse }) => fuse.settings.current);

    const callNotes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callNotes);
    const callPersons = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callPersons);
    const callUnits = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callUnits);
    const vehicles = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicles);
    const DispatchUserCurrentStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserCurrentStatus);
    const OnDutyListSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.OnDutyListSuccess);
    const OnDutyList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.OnDutyList);
    const ClosestLocationByUnitList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.ClosestLocationByUnitList);

    const [notesRightSideExpanded, setNotesRightSideExpanded] = React.useState(true);
    const [unitsRightSideExpanded, setUnitsRightSideExpanded] = React.useState(true);
    const [personRightSideExpanded, setPersonRightSideExpanded] = React.useState(true);
    const [vehicleRightSideExpanded, setVehicleRightSideExpanded] = React.useState(true);
    const [myStatusExpanded, setmyStatusExpanded] = React.useState(true);

    const handleNotesRightSideExpandClick = () => { setNotesRightSideExpanded(!notesRightSideExpanded) };
    const handleUnitsRightSideExpandClick = () => { setUnitsRightSideExpanded(!unitsRightSideExpanded); };
    const handlePersonRightSideExpandClick = () => { setPersonRightSideExpanded(!personRightSideExpanded); };
    const handleVehicleRightSideExpandClick = () => { setVehicleRightSideExpanded(!vehicleRightSideExpanded); }
    const handlemyStatusExpandedClick = () => { setmyStatusExpanded(!myStatusExpanded); };

    const [tabValue, setTabValue] = React.useState(0)
    const [dateSort, setDateSort] = React.useState(false);
    const [prioritySort, setPrioritySort] = React.useState(false);
    const [cityCountyRadioValue, setCityCountyRadioValue] = React.useState(null);
    const [darkMode, setDarkMode] = React.useState(false);
    const [hydrantValue, setHydrantMode] = React.useState(false);
    const [isHydrantShow, setisHydrantShow] = useState(false);
    const [isSearchFlag, setIsSearchFlag] = React.useState(false);
    const [searchCall, setSearchCall] = React.useState(false);
    const [isRecentCall, setIsRecentCall] = React.useState(false);
    const [countCall, setCountCall] = useState(0);
    const [count, setCount] = React.useState(5);
    const [callAlertFlag, setCallAlertFlag] = React.useState(true);
    const [filterUnit, setFilterUnit] = useState(null);
    const [buttonFlag, setButtonFlag] = React.useState(true);
    const [myCallPlay] = useSound(boopSfx);
    const [priorityPlay, { stop }] = useSound(boopSfx);
    const [statusValue, setStatus] = useState(null)
    const [isStatusChange, setIsStatusChange] = useState(false);
    const [callData, setData] = useState([]);
    const [listCount, setListCount] = useState({ prev: 0, next: 30 });
    const [hasMore, setHasMore] = useState(true);
    const [current, setCurrent] = useState([]);
    const [searchSelectedCall, setSelectedCall] = useState([]);
    const [refreshMap, setRefreshMap] = useState(false);
    const [callsCount, setCallsCount] = React.useState(0);
    const [mapKey, setMapKey] = useState(0); // Unique key for remounting the component
    const [isListView, setListView] = useState(true);

    const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));

    const citationRef = useRef();
    const transportCallRef = useRef();
    const transportMedicalCallRef = useRef();
    const securityCheckRef = useRef();
    const trafficStopRef = useRef();
    const statusChangeRef = useRef();
    const personSearchRef = useRef();
    const gunSearchRef = useRef();
    const boatSearchRef = useRef();
    const articleSearchRef = useRef();
    const queryVehicleSearchRef = useRef();
    const tweetRef = useRef();
    const videoCallRef = useRef();
    const centerRef = useRef(null);
    const TransportDetailsRef = useRef()
    const OnDutySettingRef = useRef();
    const callDispositionRef = useRef();

    const [dispatchWorkerList] = useWorker(getDataUsingWorker, { autoTerminate: true });
    const [dispatchWorkerDetails] = useWorker(getDataUsingWorker, { autoTerminate: true });
    const [dispatchWorkerGetCurrentStatus] = useWorker(getDataUsingWorker, { autoTerminate: true });

    const memoizedNotes = useMemo(() => {
        return callNotes.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallNotesInfo" />} onReset={() => { }}>
                    <CallNotesInfo value={value}></CallNotesInfo>
                </ErrorBoundary>
            </div>
        ));
    }, [callNotes]);

    const memoizedUnit = useMemo(() => {
        return callUnits.length > 0 &&
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AssociatedUnits" />} onReset={() => { }}>
                <AssociatedUnits value={callUnits} ></AssociatedUnits>
            </ErrorBoundary>
    }, [callUnits]);

    const memoizedPerson = useMemo(() => {
        return callPersons.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AssociatedPerson" />} onReset={() => { }}>
                    <AssociatedPerson value={value}></AssociatedPerson>
                </ErrorBoundary>
            </div>
        ));
    }, [callPersons]);

    const memoizedVehicle = useMemo(() => {
        return vehicles.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AssociatedVehicle" />} onReset={() => { }} >
                    <AssociatedVehicle value={value} ></AssociatedVehicle>
                </ErrorBoundary>
            </div>
        ));
    }, [vehicles]);

    useEffect(() => {
        let count = 0;
        // Tab 0, either recent call or current
        if (tabValue === 0) {
            if (isRecentCall && !isValueNullOrUndefined(recentCallInfo)) {
                count = recentCallInfo.length;
            } else if (!isRecentCall && !isValueNullOrUndefined(callInfo)) {
                count = callInfo.length;
            }
        }
        // Tab 1: My calls
        else if (tabValue === 1 && !isValueNullOrUndefined(myCallInfo)) {
            count = myCallInfo.length;
        }
        // Tab 2: Search or current calls
        else if (tabValue === 2) {
            if (isSearchFlag && !isValueNullOrUndefined(searchCallInfo)) {
                count = searchCallInfo.length;
            } else if (!isSearchFlag && !isValueNullOrUndefined(callInfo)) {
                count = callInfo.length;
            }
        }
        // Update the count
        setCallsCount(count);
    }, [callInfo, myCallInfo, recentCallInfo, searchCallInfo, tabValue, isRecentCall, isSearchFlag]);

    useEffect(() => {
        dispatch(getNonCallStatus());
        dispatch(getDispatchCodeList());
        dispatch(getWatchType());
        dispatch(getProbableCause());
        dispatch(getVehicleOptionsListFromDB());
        dispatch(GetOnDutyLists());
        dispatch(GetAssociatedPersonCodeList());
        dispatch(GetTrafficStopDispositionsAndTrafficStopReasons());
    }, []);

    useEffect(() => {
        if (!isEmptyOrNull(selectedCall) && callInfo.length > 0) {
            let data;
            if (tabValue === 1) {
                data = myCallInfo.filter(x => x.callID === selectedCall.callID);
            } else {
                data = callInfo.filter(x => x.callID === selectedCall.callID);
            }
            if (data.length === 0) {
                if (callInfo.length > 0) {
                    if (tabValue === 1) {
                        dispatch(updateSelectedCall(myCallInfo[0]))
                    } else {
                        dispatch(updateSelectedCall(callInfo[0]))
                    }
                }
                else {
                    dispatch(updateSelectedCall([]))
                }
            }
            if (user.data.id) {
                if (callAlertFlag && oldCallIdList.length !== callInfo.length) {
                    let highPriorityCallList = [];
                    let myCallList = [];
                    if (oldCallIdList.length === 0) {
                        oldCallIdList = callInfo.map(value => value.callID);
                        //Check for My Calls
                        if (callInfo.filter(call => call.myCallType === 1).length > 0) {
                            if (user.data.myCallUrl) {
                                myCallPlay();
                            }
                            myCallList = callInfo.filter(call => call.myCallType === 1);
                            myCallList.map(call => {
                                showNotification(call);
                            })
                        }
                        else {
                            stop();
                        }
                        //Check for priority Calls
                        if (callInfo.filter(call => call.priority === "High").length > 0) {
                            if (user.data.priorityUrl) {
                                priorityPlay();
                            }
                            highPriorityCallList = callInfo.filter(call => call.priority === "High");
                            highPriorityCallList.map(call => {
                                showNotification(call);
                            })
                        }
                        else {
                            stop();
                        }
                    }
                    else {
                        var newAddedCallList = callInfo.filter(element => !oldCallIdList.map(value => value)
                            .includes(element.callID));
                        oldCallIdList = callInfo.map(value => value.callID);
                        //Check for My Calls
                        if (newAddedCallList.filter(call => call.myCallType === 1).length > 0) {
                            myCallPlay();
                            myCallList = newAddedCallList.filter(call => call.myCallType === 1);
                            myCallList.map(call => {
                                showNotification(call);
                            })
                        }
                        else {
                            stop();
                        }
                        //Check for priority Calls
                        if (newAddedCallList.filter(call => call.priority === "High").length > 0) {
                            if (user.data.priorityUrl) {
                                priorityPlay();
                            }
                            highPriorityCallList = newAddedCallList.filter(call => call.priority === "High");
                            highPriorityCallList.map(call => {
                                showNotification(call);
                            })
                        }
                        else {
                            stop();
                        }
                    }
                }
            }
        } else {
            dispatch(updateSelectedCall([]))
        }
    }, [callInfo]);

    const showNotification = (call) => {
        addNotification({
            title: call.callType,
            subtitle: moment(new Date(call.receiveDateTime)).format('MM/DD/YYYY, HH:mm:ss'),
            message: 'Location:' + call.callLocation,
            theme: 'lightgray',
            duration: 5000
        });
    };

    useEffect(() => {
        setDarkMode(themes.isMapDarkMode);
        setMapKey((prevKey) => prevKey + 1);
    }, [themes]);


    const handleDarkMode = async (event) => {
        //setDarkMode(event.target.checked);
        //setMapKey((prevKey) => prevKey + 1);
        const id = localStorage.getItem('userId');
        const isMapDarkMode = event.target.checked
        const data = { isMapDarkMode, userId: id };
        dispatch(SaveMapDarkMode(data));
    };

    useEffect(() => {
        setHydrantMode(isHydrantToogle)
    }, [isHydrantToogle]);

    useEffect(() => {
        if (!isEmptyOrNull(callDetails)) {
            if (callDetails.hasLocationHistory) {
                if (callDetails.callID !== undefined) {
                    dispatch(getLocationHistoryCalls(callDetails.callID, count));
                }
            }
            if (callDetails.hasLocationAlerts) {
                if (callDetails.callID !== undefined) {
                    dispatch(getLocationAlertCalls(callDetails.callID));
                }
            }
            const searchString = "FIRE";
            setisHydrantShow(callDetails.callType.toLowerCase().includes(searchString.toLowerCase()))
        }
    }, [callDetails]);

    const handleChange = (event, newValue) => {
        displayFlag = false
        setIsSearchFlag(false);
        setTabValue(newValue);
    };

    useEffect(() => {
        // -----------MyCalls
        displayFlag = false
        //---------All calls
        if (tabValue === 0) {
            setSelectedCall([])
            getDispatch()
        }
        else if (tabValue === 1) {
            setSelectedCall([])
            dispatch(updateCallDetails());
            dispatch(dispatchMyDispatchCalls());
            setIsSearchFlag(false);
            setCallAlertFlag(true);
            setSearchCall(false);
            setIsRecentCall(false);
        }
        //----------- Calls map
        else if (tabValue === 2) {
            setSelectedCall([])
            if (isSearchFlag == false) {
                setIsSearchFlag(false);
                setCallAlertFlag(false);
                dispatch(setAllMapView());
            }
        }
    }, [tabValue]);

    const getCallPathofClearedUnits = () => {
        if (selectedCall.callID !== undefined) {
            dispatch(GetReplayHistoryByCall(selectedCall.callID));
        }
    };

    const showSelectedCall = (call, flag) => {
        displayFlag = flag;
        if (call.callType === "TRAFFIC STOP") {
            dispatch(GetTrafficStopDispositions(false))
            dispatch(GetTrafficStopReasons(false))
            dispatch(GetTrafficStopDispositionsAndTrafficStopReasons());
        }
        dispatch(setDispatchAttachments([]))
        dispatch(updateSelectedCall(call));
        localStorage.setItem('myCallType', call.myCallType);
        if (!selectedCall.isGeoLocated && isSearchFlag) {
            getCallPathofClearedUnits();
        }
        const searchString = "FIRE";
        setisHydrantShow(call.callType.toLowerCase().includes(searchString.toLowerCase()))
    };

    const getDispatch = () => {
        setTabValue(0);
        setIsSearchFlag(false);
        setCallAlertFlag(true);
        setSearchCall(false);
        setIsRecentCall(false);
        dispatch(getDispatchCalls());
    };

    const getRecent = () => {
        setTabValue(0);
        setIsSearchFlag(true);
        setSearchCall(false);
        setIsRecentCall(true);
        setCallAlertFlag(false);
        dispatch(getRecentCalls());
    };

    const getDispatchCallsSort = (dateSort) => {
        setDateSort(!dateSort)
        dispatch(getDispatchCallsDateSort(dateSort))
    };

    const getDispatchCallsPriority = (prioritySort) => {
        setPrioritySort(!prioritySort)
        dispatch(getDispatchCallsPrioritySort(prioritySort))
    };

    const handleHydrantShow = (event) => {
        dispatch(setIsHydrantToogleValue(event.target.checked))
    };

    // const handleDarkMode = (event) => {
    //     setMapKey((prevKey) => prevKey + 1); // Increment key to force re-render
    //     setDarkMode(event.target.checked);
    // };


    const handleSearchCall = () => {
        setSearchCall(!searchCall);
    };

    useEffect(() => {
        if (!isEmptyOrNull(selectedCall)) {
            setCityCountyRadioValue(null);
            if (selectedCall.callID !== undefined) {
                dispatch(GetAttachmentsByCallId(selectedCall.callID))
            }
            setRefreshMap(prevState => !prevState);
            if (selectedCall.callID !== undefined) {
                dispatch(getDispatchCallDetails(selectedCall.callID, true))
                if (selectedCall.callType === "TRAFFIC STOP") {
                    dispatch(GetTrafficStopDispositionsAndTrafficStopReasons());
                }
            }
        }
    }, [selectedCall]);

    useEffect(() => {
        if (callUnits.length > 0) {
            if (isHydrantShow) {
                dispatch(getHydrantSummaryGetByRadius({ Latitude: selectedCall.latitude, Longitude: selectedCall.longitude, NumHydrants: 4 }));
            }
        }
    }, [hydrantValue, callUnits, isHydrantShow]);

    useEffect(() => {
        if (callNotes.length > 0) {
            setNotesRightSideExpanded(true);
        }
        if (callUnits.length > 0) {
            setUnitsRightSideExpanded(true);
        }
        if (callPersons.length > 0) {
            setPersonRightSideExpanded(true);
        }
        if (vehicles.length > 0) {
            setVehicleRightSideExpanded(true);
        }
    }, [callNotes, callUnits, callPersons, vehicles]);

    const userActive = () => {
        setCountCall(countCall + 1);
    };

    //// Current Status
    useEffect(() => {
        if (countCall !== -1) {
            const timer = () => setTimeout(() => {
                if (!isSearchFlag && !searchCall) {
                    dispatchurrentStatusBGT('dispatch/api/dispatch/GetUserCurrentStatus');
                    userActive();
                }
            }, 5000);
            timeoutID = timer();
        }
        else {
            setCountCall(0);
        }
        return () => {
            clearTimeout(timeoutID);
        };
    }, [countCall]);

    const dispatchurrentStatusBGT = async url => {
        try {
            if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
                let data = await dispatchWorkerGetCurrentStatus({
                    APIUrl: localStorage.getItem('tenant').concat(url),
                    Token: Cookies.get('jwt_access_token')
                })
                const result = JSON.parse(decrypt(data))
                dispatch(setDispatchUserCurrentStatus(result));
            }
        } catch (e) {
            //console.log(e);
        }
    };

    useEffect(() => {
        if (countCall !== -1) {
            const timer = () => setTimeout(() => {
                if (!isSearchFlag && !searchCall) {
                    dispatchCallListBGT('dispatch/api/dispatch/DispatchSummary');
                    userActive();
                }
            }, 5000);
            timeoutID = timer();
        }
        else {
            setCountCall(0);
        }
        return () => {
            clearTimeout(timeoutID);
        };
    }, [countCall]);

    const dispatchCallListBGT = async url => {
        try {
            if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
                let data = await dispatchWorkerList({
                    APIUrl: localStorage.getItem('tenant').concat(url),
                    Token: Cookies.get('jwt_access_token')
                })
                const result = JSON.parse(decrypt(data))
                if (result.length > 0) {
                    dispatch(dispatchCallInfoUpdate(result));
                }
            }
        } catch (e) {
        }
    };

    useEffect(() => {
        const timer = () => setTimeout(() => {
            if (!isEmptyOrNull(selectedCall)) {
                if (!isSearchFlag) {
                    dispatchCallDetailsBGT('dispatch/api/dispatch/DispatchDetails/' + selectedCall.callID);
                }
            }
        }, 5000);
        const timerId = timer();
        return () => {
            clearTimeout(timerId);
        };
    }, [callDetails, selectedCall]);

    const dispatchCallDetailsBGT = async (url) => {
        try {
            if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
                let data = await dispatchWorkerDetails({
                    APIUrl: localStorage.getItem('tenant').concat(url),
                    Token: Cookies.get('jwt_access_token')
                })
                const result = JSON.parse(decrypt(data))
                if (!isEmptyOrNull(result)) {
                    dispatch(dispatchUpdatedUnitLocationSuccess(result));
                }
            }
        } catch (e) {
        }
    };
    //// For Worker End

    const countChangeHandler = (event) => {
        if (event.target.value > 0) {
            setCount(event.target.value);
            if (!isEmptyOrNull(selectedCall)) {
                if (selectedCall.callI !== undefined) {
                    dispatch(getLocationHistoryCalls(selectedCall.callID, event.target.value));
                }
            }
        }
        else {
            setCount(0);
            if (!isEmptyOrNull(selectedCall)) {
                if (selectedCall.callI !== undefined) {
                    dispatch(getLocationHistoryCalls(selectedCall.callID, 0));
                }
            }
        }
    };

    const StatusChange = (value) => {
        switch (value) {
            case "Dispatched" || "Received":
                setButtonFlag(true)
                return "Enroute";
            case "Enroute":
                setButtonFlag(false)
                return "Arrived";
            case "Arrived":
                setButtonFlag(false)
                return "Transporting";
            case "Transporting":
                return "Transport Destination";
            case "Transport Destination":
                return "Cleared / In-Service";
            case "Cleared / In-Service":
                setButtonFlag(false)
                return null;
            case "Cleared":
                setButtonFlag(false)
                return null;
            default:
                return null;
        }
    };

    const handleStatusChange = async (value) => {
        if (DispatchUserCurrentStatus.onDuty === false) {
            setIsStatusChange(true);
            setStatus(value);
        }
        else {
            handleStatusChangeUpdate(value);
        }
    };

    const TrafficStop = async () => {
        const unitID = DispatchUserCurrentStatus.unitID;
        if (!DispatchUserCurrentStatus.onDuty) {
            if (unitID !== 0) {
                const data = { unitID, shiftJobID: null };
                dispatch(PutyOnDutyAndStartTrafficAndSecurityCheckCall(data, user, true, unitID));
            } else {
                OnDutySettingRef.current.openOnDutySetting(DispatchUserCurrentStatus, statusValue, true, true);
                dispatch(setOnDutyListSuccess(false));
                setIsStatusChange(false);
            }
            trafficStopRef.current.openTrafficStop();
        } else {
            dispatch(trafficStop());
            trafficStopRef.current.openTrafficStop();
        }
    };

    const traficStopEditCallClick = () => {
        dispatch(dispatchTrafficStopCallSuccessValue(true));
        trafficStopRef.current.openTrafficStop();
        if (callDetails.callLocation !== '') {
            const latLonPattern = /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*,?\s*$/;
            if (!latLonPattern.test(callDetails.callLocation)) {
                dispatch(setSelectedClosestLocation({ placeName: callDetails.callLocation, description: "", latitude: callDetails.latitude, longitude: callDetails.longitude }));
            }
        }
    }

    const TransportCall = async () => {
        await dispatch(transportCall())
        transportCallRef.current.openTransportCall()
    };

    const TransportMedicalCall = async () => {
        await dispatch(transportMedicalCall())
        transportMedicalCallRef.current.openTransportCall()
    };

    const SecurityChekck = async () => {
        const unitID = DispatchUserCurrentStatus.unitID;
        if (!DispatchUserCurrentStatus.onDuty) {
            if (unitID !== 0) {
                const data = { unitID, shiftJobID: null };
                dispatch(PutyOnDutyAndStartTrafficAndSecurityCheckCall(data, user, false, unitID));
            } else {
                OnDutySettingRef.current.openOnDutySetting(DispatchUserCurrentStatus, statusValue, true, false);
                dispatch(setOnDutyListSuccess(false));
                setIsStatusChange(false);
            }
            securityCheckRef.current.openSecurityCheck();
        } else {
            dispatch(securityCheck());
            securityCheckRef.current.openSecurityCheck();
        }
    };

    const securityEditCallClick = async () => {
        dispatch(dispatchSecurityCallSuccessValue(true));
        securityCheckRef.current.openSecurityCheck();
        if (callDetails.callLocation !== '') {
            const latLonPattern = /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*,?\s*$/;
            if (!latLonPattern.test(callDetails.callLocation)) {
                dispatch(setSelectedClosestLocation({ placeName: callDetails.callLocation, description: "", latitude: callDetails.latitude, longitude: callDetails.longitude }));
            }
        }
    }

    useEffect(() => {
        if (OnDutyListSuccess === true && isStatusChange === true) {
            OnDutySettingRef.current.openOnDutySetting(DispatchUserCurrentStatus, statusValue, false, false)
            dispatch(setOnDutyListSuccess(false));
            setIsStatusChange(false)
        }
    }, [OnDutyListSuccess]);

    const passOnDutyChildData = (value, status) => {
        handleStatusChangeUpdate(status)
    };

    const updateCallStatus = async (value) => {
        let CallStatus = {
            "CallID": callDetails.callID,
            "UserID": userID,
            "DestinationID": 0,
            "Mileage": 0,
            "Time": `${moment().format('MM-DD-YYYY')} ${new Date().getHours()}:${new Date().getMinutes()}:${new Date().getSeconds()}`,
            "CallUnitID": localStorage.getItem("callUnitID"),
            "Status": value
        };
        await dispatch(UpdateMobileUnitStatus(CallStatus, user));
        await dispatch(UpdateMobileUnitStatus(CallStatus, user));
    };

    const handleStatusChangeUpdate = async (value) => {
        switch (value) {
            case "Dispatched" || "Received":
                await updateCallStatus("Dispatched");
                await updateCallStatus("Dispatched");
                return setFilterUnit("Enroute");
            case "Enroute":
                setButtonFlag(false);
                await updateCallStatus("Enroute");
                setButtonFlag(false);
                await updateCallStatus("Enroute");
                return setFilterUnit("Arrived");
            case "Arrived":
                setButtonFlag(false);
                await updateCallStatus("Arrived");
                setButtonFlag(false);
                await updateCallStatus("Arrived");
                return setFilterUnit("Transporting");
            case "Transporting":
                TransportDetailsRef.current.openTransportingStatusChange(callDetails.callID, "Transporting", userID);
                TransportDetailsRef.current.openTransportingStatusChange(callDetails.callID, "Transporting", userID);
                return setFilterUnit("Transport Destination");
            case "Transport Destination":
                TransportDetailsRef.current.openTransportingStatusChange(callDetails.callID, "Transport Destination", userID);
                TransportDetailsRef.current.openTransportingStatusChange(callDetails.callID, "Transport Destination", userID);
                return setFilterUnit("Cleared / In-Service");
            case "Cleared / In-Service":
                const nonClearedUnits = callUnits.filter(unit => unit.callStatus !== "Cleared");
                if (nonClearedUnits.length === 1) {
                    await callDispositionRef.current.openAddCallDisposition(selectedCall);
                }
                await updateCallStatus("Cleared");
                setButtonFlag(false);
                return setFilterUnit(null);
            case "Cleared":
                setButtonFlag(false);
                setButtonFlag(false);
                return setFilterUnit(null);
            default:
                setButtonFlag(false);
                setButtonFlag(false);
                return setFilterUnit(null);
        }
    };

    useEffect(() => {
        if (callUnits.length > 0) {
            let filterData = callUnits.filter(x => x.userID === userID)
            if (filterData.length > 0) {
                localStorage.setItem("transportBegin", filterData[0].transportBegin)
                localStorage.setItem("transportDest", filterData[0].transportDest)
                setFilterUnit(StatusChange(filterData[0].callStatus))
                localStorage.setItem("callUnitID", filterData[0].callUnitID)
            }
            else {
                setButtonFlag(true)
                setFilterUnit(null)
                localStorage.setItem("callUnitID", 0)
            }
        }
        else {
            setButtonFlag(true)
            setFilterUnit(null)
            localStorage.setItem("callUnitID", 0)
        }
    }, [callUnits]);

    const clickSearchData = () => {
        displayFlag = false
        setIsSearchFlag(true)
    };

    useEffect(() => {
        if (recentCallInfo.length > 0) {
            setHasMore(true);
            setListCount({ prev: 0, next: 30 });
            setCurrent([]);
            setData(recentCallInfo);
            dispatch(updateSelectedCall(recentCallInfo[0]));
            dispatch(getDispatchCallDetails(recentCallInfo[0].callID, true));
        }
    }, [recentCallInfo]);

    useEffect(() => {
        if (callData.length > 0) {
            setCurrent(current.concat(callData.slice(listCount.prev, listCount.next)));
            if (callData.length < 31) {
                setHasMore(false);
            }
        }
    }, [callData]);

    const getMoreData = () => {
        if (current.length === callData.length) {
            setHasMore(false);
            return;
        }
        setTimeout(() => {
            setCurrent(current.concat(callData.slice(listCount.next, listCount.next + 30)));
        }, 1000);
        setListCount((prevState) => ({ prev: prevState.prev + 30, next: prevState.next + 30 }));
    };

    const handleKeyPressAllCalls = (e) => {
        var callIndex = current.indexOf(selectedCall);
        if (callIndex !== -1) {
            if (e.keyCode === 40 && callIndex !== current.length - 1) {
                showSelectedCall(current[callIndex + 1]);
            }
            if (e.keyCode === 38 && callIndex !== 0) {
                showSelectedCall(current[callIndex - 1]);
            }

            if (e.keyCode === 35 && callIndex !== current.length - 1) {
                showSelectedCall(current[current.length - 1]);
            }
            if (e.keyCode === 36 && callIndex !== 0) {
                showSelectedCall(current[0]);
            }
        }
    };

    const showSearchSelectedCall = (call, refresh) => {
        setSelectedCall(call)
    };

    const videoCall = () => {
        videoCallRef.current.openVideoCall(selectedCall, callUnits)
    };

    function diabledFlag() {
        if (selectedCall.callstatus == "All Units Cleared" || selectedCall.callstatus == "Cleared") {
            return true
        }
        else {
            return false
        }
    };

    useEffect(() => {
        if (OnDutyList !== null) {
            if (OnDutyList.listUnitNames.length > 0) {
                let unit = OnDutyList.listUnitNames.find((x) => x.unitID === DispatchUserCurrentStatus.unitID);
                if (unit) {
                    dispatch(setDispatchUserUnitName(unit.unitName));
                }
            }
        }
    }, [DispatchUserCurrentStatus]);

    const switchGridView = () => {
        setListView(false)
    }

    const switchListView = () => {
        setListView(true)
    }

    const topHeaderSection = () => {
        <Grid container>
            <Backdrop className={classes.backdrop} open={loader}>
                <FuseLoading variant="determinate" />
            </Backdrop>
            {user.data.userAccess !== undefined && (user.data.id !== '' && user.data.userAccess[0].SearchFeature) &&
                <Grid item xs={12} className="DivHide">
                    <div className={clsx(classes.buttonGroupRoot, 'scollDiv')}>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitationDialog" />} onReset={() => { }}><AddCitationDialog ref={citationRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="QueryPersonSearch" />} onReset={() => { }}><QueryPersonSearch ref={personSearchRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="QueryVehicleSearch" />} onReset={() => { }}><QueryVehicleSearch ref={queryVehicleSearchRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="QueryGunSearch" />} onReset={() => { }}><QueryGunSearch ref={gunSearchRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="QueryBoatSearch" />} onReset={() => { }}><QueryBoatSearch ref={boatSearchRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="QueryArticleSearch" />} onReset={() => { }}><QueryArticleSearch ref={articleSearchRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddTrafficStopDialog" />} onReset={() => { }}><AddTrafficStopDialog ref={trafficStopRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddSecurityCall" />} onReset={() => { }}><AddSecurityCall ref={securityCheckRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddTransportCall" />} onReset={() => { }}><AddTransportCall ref={transportCallRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddTransportCall" />} onReset={() => { }}><AddTransportCall ref={transportMedicalCallRef} /></ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="StatusChangeDialog" />} onReset={() => { }}><StatusChangeDialog ref={statusChangeRef} /> </ErrorBoundary>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallDisposition" />} onReset={() => { }}><AddCallDisposition ref={callDispositionRef} /></ErrorBoundary>

                        <ButtonGroup size="small" color="secondary" variant="contained" fullWidth={true} aria-label="small contained  secondary  button group">
                            {user.data.agencyAccessRights[0].TrafficStop &&
                                <Button disabled={!user.data.userAccess[0].TrafficStop} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => TrafficStop()}>{t('trafficStop')}</Button>
                            }
                            {user.data.agencyAccessRights[0].SecurityCheck &&
                                <Button style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => SecurityChekck()}>{t('securityCheck')}</Button>
                            }
                            {user.data.agencyAccessRights[0].TransportCall &&
                                <Button style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => TransportCall()}>{t('transportCall')}</Button>
                            }
                            {user.data.agencyAccessRights[0].TransportMedicalCall &&
                                <Button style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => TransportMedicalCall()}>{t('transportMedical')}</Button>
                            }

                            {user.data.agencyAccessRights[0].DispatchCitation &&
                                <Button disabled={!user.data.userAccess[0].DispatchCitation} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => citationRef.current.openCitation()}>{t('citation')}</Button>
                            }
                            {/* NCIC Button */}
                            {(user.data.ncicPassword !== "" && user.data.ncicUserName !== "" && user.data.ncicUserName !== undefined && user.data.ncicPassword !== undefined) &&
                                <>
                                    {user.data.agencyAccessRights[0].PersonSearch &&
                                        <Button disabled={!user.data.userAccess[0].PersonSearch} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => personSearchRef.current.handleClickOpen()}>{t('Person')}&nbsp;{t('search')}</Button>
                                    }
                                    {user.data.agencyAccessRights[0].VehicleSearch &&
                                        <Button disabled={!user.data.userAccess[0].VehicleSearch} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => queryVehicleSearchRef.current.openVehicle()}>{t('Vehicle')}&nbsp;{t('search')}</Button>
                                    }
                                    {user.data.agencyAccessRights[0].GunSearch &&
                                        <Button disabled={!user.data.userAccess[0].GunSearch} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => gunSearchRef.current.openGunSearch()}>{t('Gun')}&nbsp;{t('search')}</Button>
                                    }
                                    {user.data.agencyAccessRights[0].ArticleSearch &&
                                        <Button disabled={!user.data.userAccess[0].ArticleSearch} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => articleSearchRef.current.openArticleSearch()}>{t('Article')}&nbsp;{t('search')}</Button>
                                    }

                                    {user.data.agencyAccessRights[0].BoatSearch &&
                                        <Button disabled={!user.data.userAccess[0].BoatSearch} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => boatSearchRef.current.openBoatSearch()}>{t('Boat')}&nbsp;{t('search')}</Button>
                                    }
                                </>
                            }
                            {user.data.agencyAccessRights[0].IncidentReport &&
                                <Button disabled={!user.data.userAccess[0].IncidentReport} style={window.innerWidth < 1612 ? fw_35 : fw_8}>{t('Incident')}&nbsp;{t('report')}</Button>
                            }

                            {user.data.agencyAccessRights[0].AccidentReport &&
                                <Button disabled={!user.data.userAccess[0].AccidentReport} style={window.innerWidth < 1612 ? fw_35 : fw_8}>{t('Accident')}&nbsp;{t('report')}</Button>
                            }

                            {DispatchUserCurrentStatus.callAssigned === false &&
                                <Button disabled={diabledFlag()} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => statusChangeRef.current.openStatusChange(DispatchUserCurrentStatus)}>{t('statusChange')}</Button>
                            }
                            <>
                                {filterUnit !== null &&
                                    <Button disabled={diabledFlag()} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => handleStatusChange(filterUnit)} value={filterUnit}>{filterUnit}</Button>
                                }

                                {(filterUnit === "Transporting") &&
                                    <Button disabled={diabledFlag()} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => handleStatusChange("Cleared / In-Service")} value={"Cleared / In-Service"}>{t('cleared')}</Button>
                                }

                                {(myCallType !== 1 && DispatchUserCurrentStatus.callAssigned === false) && buttonFlag &&
                                    <>
                                        <Button disabled={diabledFlag()} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => handleStatusChange("Enroute")}>{t('enroute')}</Button>
                                        <Button disabled={diabledFlag()} style={window.innerWidth < 1612 ? fw_35 : fw_8} onClick={() => handleStatusChange("Arrived")}>{t('onScene')}</Button>
                                    </>
                                }
                            </>

                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="OnDutySetting" />} onReset={() => { }}>
                                <OnDutySetting ref={OnDutySettingRef} passChildData={passOnDutyChildData} />
                            </ErrorBoundary>
                        </ButtonGroup>
                    </div>
                </Grid>
            }
        </Grid>
    };

    const leftDispatchCallSection = () => {
        return (
            <>
                <AppBar position="static">
                    <Tabs
                        style={tab_css}
                        value={tabValue}
                        onChange={handleChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        aria-label="scrollable auto tabs exampleTab"
                        id="unitTab"
                        className="unitTab"
                        indicatorColor="primary"
                        textColor="primary"
                    >
                        <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("allCalls")} wrapped {...a11yProps(0)} />
                        <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("myCalls")} wrapped {...a11yProps(1)} />
                        <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("callsMap")} wrapped {...a11yProps(2)} />
                    </Tabs>
                </AppBar>

                {searchCall == false &&
                    <>
                        <TabPanel value={tabValue} index={0} >
                            <List
                                component="nav"
                                aria-labelledby="nested-list-subheader"
                                style={{ height: "100%" }}
                            >
                                {isRecentCall === true ? (
                                    <div id="scrollableDiv" style={scrollCallDiv} onKeyDown={handleKeyPressAllCalls}>
                                        <Card>
                                            <CardContent style={{ textAlign: 'center' }}>
                                                {recentCallInfo.length > 0 &&
                                                    <span><b>{recentCallInfo.length}</b> {t("callsFound")}.</span>
                                                }
                                            </CardContent>
                                        </Card>
                                        <InfiniteScroll
                                            dataLength={current.length}
                                            next={getMoreData}
                                            hasMore={hasMore}
                                            loader={
                                                <p style={{ textAlign: 'center' }}>
                                                    <b style={m_1}>{t("loading")}...</b>
                                                </p>
                                            }
                                            endMessage={
                                                <p style={{ textAlign: 'center' }}>
                                                    <b style={m_1}>{t('endMessageLbl')}</b>
                                                </p>
                                            }
                                            scrollableTarget="scrollableDiv"
                                        >
                                            {current.length > 0 ? (
                                                current.map((value, index) => (
                                                    <div key={index} name={index} onClick={() => showSelectedCall(value)} >
                                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                                                            <CallInfo value={value} selectedCallId={selectedCall} ></CallInfo>
                                                        </ErrorBoundary>
                                                    </div>
                                                ))
                                            ) : (
                                                <Card className='middleGrid'>
                                                    <CardContent style={{ textAlign: 'center' }}>
                                                        {t('noCallsFound')}
                                                    </CardContent>
                                                </Card>
                                            )}
                                        </InfiniteScroll>
                                    </div>
                                ) : (
                                    <div style={scrollCallDiv}>
                                        {callInfo.length > 0 ? (
                                            callInfo.map((value, index) => (
                                                <div key={index} name={index} onClick={() => showSelectedCall(value)} >
                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                                                        <CallInfo value={value} selectedCallId={selectedCall}></CallInfo>
                                                    </ErrorBoundary>
                                                </div>
                                            ))
                                        ) : (
                                            <Card className='middleGrid'>
                                                <CardContent style={{ textAlign: 'center' }}>
                                                    {t('noCallsFound')}
                                                </CardContent>
                                            </Card>
                                        )}
                                    </div>
                                )}

                            </List>
                        </TabPanel>
                        {/* Panel for My Calls */}
                        <TabPanel value={tabValue} index={1} style={scrollCallDiv} >
                            <List
                                component="nav"
                                aria-labelledby="nested-list-subheader"
                                style={{ height: "100%" }}

                            >
                                {myCallInfo.length > 0 ?
                                    <div style={scrollCallDiv}>
                                        {
                                            myCallInfo.map((value, index) => (
                                                <div
                                                    key={index}
                                                    name={index}
                                                    onClick={() => showSelectedCall(value)}
                                                >
                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                                                        <CallInfo value={value} selectedCallId={selectedCall}></CallInfo>
                                                    </ErrorBoundary>
                                                </div>
                                            ))
                                        }
                                    </div>
                                    :
                                    <div style={scrollCallDiv}>
                                        <Card className='middleGrid'>
                                            <CardContent style={{ textAlign: 'center' }}>
                                                {t('noCallsFound')}
                                            </CardContent>
                                        </Card>
                                    </div>
                                }
                            </List>
                        </TabPanel>
                        {/* Panel for Show All Calls for Map */}
                        <TabPanel value={tabValue} index={2} style={scrollCallDiv}>
                            <List
                                component="nav"
                                aria-labelledby="nested-list-subheader"
                                style={{ height: "100%" }}
                            >
                                {isSearchFlag == true ? (
                                    <div style={scrollCallDiv}>
                                        <Card>
                                            <CardContent style={{ textAlign: 'center' }}>
                                                {searchCallInfo.length > 0 &&
                                                    <span><b>{searchCallInfo.length}</b> {t("callsFound")}.</span>
                                                }
                                            </CardContent>
                                        </Card>

                                        {searchCallInfo.length > 0 ? (

                                            searchCallInfo.map((value, index) => (
                                                <div key={index} name={index} onClick={() => showSelectedCall(value, true)}>

                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                                                        <CallInfo value={value} selectedCallId={selectedCall}></CallInfo>
                                                    </ErrorBoundary>
                                                </div>
                                            ))
                                        ) : (
                                            <Card className='middleGrid'>
                                                <CardContent style={{ textAlign: 'center' }}>
                                                    {t('noCallsFound')}
                                                </CardContent>
                                            </Card>
                                        )}
                                    </div>
                                ) : (
                                    <div style={scrollCallDiv}>
                                        {callInfo.length > 0 ? (
                                            callInfo.map((value, index) => (
                                                <div key={index} name={index} onClick={() => showSearchSelectedCall(value)}>
                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                                                        <CallInfo value={value} selectedCallId={searchSelectedCall}></CallInfo>
                                                    </ErrorBoundary>
                                                </div>
                                            ))
                                        ) : (
                                            <Card className='middleGrid'>
                                                <CardContent style={{ textAlign: 'center' }}>
                                                    {t('noCallsFound')}
                                                </CardContent>
                                            </Card>
                                        )}
                                    </div>
                                )}

                            </List>
                        </TabPanel>
                    </>
                }

                {searchCall == true &&
                    <Card style={scrollCallDiv}>
                        <CardContent style={{ textAlign: 'center' }}>
                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SearchHistoryCall" />} onReset={() => { }}>
                                <SearchHistoryCall
                                    setSearchCall={setSearchCall}
                                    clickSearchData={clickSearchData}
                                    passChildData={!searchCall}
                                    setTabValue={setTabValue}
                                    setSelectedCall={setSelectedCall}
                                >
                                </SearchHistoryCall>
                            </ErrorBoundary>
                        </CardContent>
                    </Card>
                }
                <Card>
                    <CardContent>
                        <div className={classes.buttonGroupRoot}>
                            <ButtonGroup size="small" color="secondary" variant="contained" fullWidth={true} aria-label="small contained  secondary  button group">
                                <Button className={`${classes.buttontext} Muibutton`} onClick={() => getDispatch()}>{t('current')}</Button>
                                <Button className={`${classes.buttontext} Muibutton`} onClick={() => getRecent()}>{t('recent')}</Button>
                                <Button className={`${classes.buttontext} Muibutton`} fullWidth={false} onClick={() => handleSearchCall()}><Icon>search</Icon></Button>
                                <Button className={`${classes.customButton} Muibutton`} onClick={() => getDispatchCallsSort(dateSort)} endIcon={dateSort ? <Icon className="Icon">arrow_downward</Icon> : <Icon className="Icon">arrow_upward</Icon>}>{<CalendarMonthIcon />}</Button>
                                <Button className={`${classes.customButton} Muibutton`} onClick={() => getDispatchCallsPriority(prioritySort)} endIcon={prioritySort ? <Icon className="Icon">arrow_downward</Icon> : <Icon className="Icon">arrow_upward</Icon>}>{prioritySort ? <LowPriorityIcon /> : <PriorityHighIcon />}</Button>
                            </ButtonGroup>
                        </div>
                    </CardContent>
                </Card>
            </>
        );
    };

    const dispatchCallGridView = () => {
        return (
            <>
                <Grid item xs={12} sm={9.5} md={9.5} lg={9.5} xl={9.5}>
                    <Card variant="outlined">
                        <CardContent className='p-13' style={nav_css}>
                            <Grid container spacing={2} justifyContent="center">
                                <Grid item xs={12} className='' style={{ display: "flex" }}>
                                    <Tooltip title="Switch to list view">
                                        <IconButton

                                            variant="contained"
                                            aria-label="Back"
                                            color="inherit"
                                            onClick={switchListView}
                                            size="large"
                                        >
                                            <ListIcon sx={{ fontSize: "3rem" }} />
                                        </IconButton>
                                    </Tooltip>
                                    <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} variant="h3" style={{ paddingTop: "13px" }}>
                                        <StyledBadgeForCallCount badgeContent={callsCount} max={999} showZero sx={{ "& .MuiBadge-badge": { padding: '10px 10px', right: callsCount < 100 ? -26 : -31 } }}>     {/* 10/10/24 - RG */}
                                            {t('dispatchCalls')}
                                        </StyledBadgeForCallCount>
                                    </Typography>
                                </Grid>
                            </Grid>

                        </CardContent>
                    </Card>
                    <CallInfoGrid data={callInfo} selectCall={showSelectedCall}>

                    </CallInfoGrid>
                </Grid>
            </>
        );
    };

    const middleSelectCallAndMapView = () => {
        return (
            <>
                {
                    isListView &&
                    <Grid item xs={12} sm={7} md={7} lg={6.5} xl={6.7}>
                        <Card variant="outlined">
                            <Grid container>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row'>
                                    <Grid item xs={12} sm={8} md={8} lg={8} xl={8}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectedCallInfo" />} onReset={() => { }}>
                                            {!isEmptyOrNull(selectedCall) ?
                                                <>
                                                    {!isEmptyOrNull(callDetails) ?
                                                        <SelectedCallInfo
                                                            value={callDetails}
                                                            isSearchFlag={isSearchFlag}
                                                            passCallPath={getCallPathofClearedUnits}
                                                        ></SelectedCallInfo>
                                                        :
                                                        <SelectedCallInfo
                                                            value={[]}
                                                            isSearchFlag={isSearchFlag}
                                                            passCallPath={getCallPathofClearedUnits}
                                                        ></SelectedCallInfo>
                                                    }
                                                </>
                                                : <>
                                                    <SelectedCallInfo
                                                        value={[]}
                                                        isSearchFlag={isSearchFlag}
                                                        passCallPath={getCallPathofClearedUnits}
                                                    ></SelectedCallInfo>
                                                </>
                                            }

                                        </ErrorBoundary>
                                    </Grid>
                                    <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                                        <CardContent>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {!isEmptyOrNull(callDetails) &&
                                                    <>
                                                        {!isEmptyOrNull(selectedCall) &&
                                                            <>
                                                                {(selectedCall.callType === "TRAFFIC STOP") && DispatchUserCurrentStatus.callID === callDetails.callID &&
                                                                    <IconButton style={{ paddingRight: '18px' }}>
                                                                        <OpenInNewIcon onClick={() => traficStopEditCallClick()} style={{ float: "right", cursor: "pointer" }}>

                                                                        </OpenInNewIcon>
                                                                    </IconButton>
                                                                }
                                                                {(selectedCall.callType.toLowerCase() === "security check") && DispatchUserCurrentStatus.callID === callDetails.callID &&
                                                                    <IconButton style={{ paddingRight: '18px' }}>
                                                                        <OpenInNewIcon onClick={() => securityEditCallClick()} style={{ float: "right", cursor: "pointer" }}>
                                                                        </OpenInNewIcon>
                                                                    </IconButton>
                                                                }
                                                            </>
                                                        }
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.policeUnits} color="secondary">
                                                                <Icon>local_police</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.fireUnits} color="secondary">
                                                                <Icon> local_fire_department</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.emsUnits} color="secondary">
                                                                <Icon>local_pharmacy</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                    </>
                                                }
                                                {user.data.showTwitterIcon &&
                                                    <IconButton aria-label="twitter" color="primary" className="pr-10">
                                                        {!isEmptyOrNull(callDetails) ?
                                                            <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet(callDetails)} />
                                                            : <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet([])} />
                                                        }
                                                    </IconButton>
                                                }
                                                {!isEmptyOrNull(selectedCall) && pinnedCall.callID !== selectedCall.callID &&
                                                    <Tooltip title="Pin Call" placement="bottom">
                                                        <IconButton onClick={() => dispatch(setPinnedCall(selectedCall))} className="pr-5">
                                                            <Icon>push_pin</Icon>
                                                        </IconButton>
                                                    </Tooltip>
                                                }
                                                {!isEmptyOrNull(selectedCall) && pinnedCall.callID === selectedCall.callID &&
                                                    <Tooltip title="Unpin Call" placement="bottom">
                                                        <IconButton onClick={() => dispatch(setUnpinnedCall())} className="pushunpincalls">
                                                            <Icon>push_pin</Icon>
                                                        </IconButton>
                                                    </Tooltip>
                                                }
                                            </Grid>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {isHydrantShow &&
                                                    <div style={{ display: "flex" }}>
                                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                                                            <SwitchToggle
                                                                value={hydrantValue}
                                                                onchange={handleHydrantShow}
                                                                label={t("showHydrant")}
                                                            ></SwitchToggle>
                                                        </ErrorBoundary>
                                                    </div>
                                                }

                                                {user.data.isVideoCallRecieve &&
                                                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                        <Tooltip title="Join Call" placement="bottom">
                                                            <IconButton aria-label="twitter" color="primary" className="pr-10">
                                                                <Avatar style={tab_css}>
                                                                    <VideoCallIcon
                                                                        onClick={videoCall}
                                                                        color="primary"
                                                                        variant="contained"
                                                                        className="m-4 whitespace-nowrap"
                                                                    />
                                                                </Avatar>
                                                            </IconButton>
                                                        </Tooltip>
                                                    </div>
                                                }
                                                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                                                    <SwitchToggle value={darkMode}
                                                        onchange={handleDarkMode} label={t('darkMode')}
                                                    ></SwitchToggle>
                                                </ErrorBoundary>
                                            </Grid>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {
                                                    window.innerWidth >= 1281 &&
                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ZoomLevelComponent" />} onReset={() => { }}>
                                                        <ZoomLevelComponent passChildCityCountyDataData={setCityCountyRadioValue}
                                                            cityCountyRadioValue={cityCountyRadioValue}
                                                        ></ZoomLevelComponent>
                                                    </ErrorBoundary>
                                                }
                                            </Grid>
                                        </CardContent>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Card>

                        {/* Map section */}

                        <div style={{ height: windowHeight - 260, display: 'grid' }}>
                            {!isEmptyOrNull(selectedCall) &&
                                <FuseScrollbars ref={centerRef} className="overflow-y-auto" >
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MobileDispatchMap" />} onReset={() => { }}>
                                        <MobileDispatchMap
                                            key={mapKey}
                                            selectedCall={selectedCall}
                                            callLocations={SetView(selectedCall, callUnits, defaultlatlan)}
                                            mapHeight={windowHeight >= 1190 ? windowHeight - 700 : windowHeight - 450}
                                            darkMode={darkMode}
                                            cityCountyRadioValue={cityCountyRadioValue}
                                            callUnits={callUnits}
                                            isHydrantShow={hydrantValue}
                                            refreshMap={refreshMap}
                                        >
                                        </MobileDispatchMap>
                                    </ErrorBoundary>
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DispatchDetails" />} onReset={() => { }}>
                                        <DispatchDetails
                                            count={count}
                                            countChangeHandler={countChangeHandler}
                                        ></DispatchDetails>
                                    </ErrorBoundary>
                                </FuseScrollbars>
                            }
                        </div>
                    </Grid>
                }


                <Grid item xs={12} sm={2.5} md={2.5} lg={3} xl={2.5}>
                    {/* My Status */}
                    {user.userStatusPermission &&
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handlemyStatusExpandedClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('myStatus')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: myStatusExpanded,
                                            })}
                                            aria-expanded={myStatusExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={myStatusExpanded} timeout="auto" unmountOnExit>
                                <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                    {(DispatchUserCurrentStatus !== null && DispatchUserCurrentStatus.length !== 0) &&
                                        < ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MyStatus" />} onReset={() => { }}>
                                            <MyStatus DispatchUserCurrentStatus={DispatchUserCurrentStatus} OnDutyList={OnDutyList} CallInfoData={callInfo.filter(x => x.callID === DispatchUserCurrentStatus.callID)}></MyStatus>
                                        </ErrorBoundary>
                                    }
                                </div>
                            </Collapse>
                        </Card>
                    }
                    {/* Notes */}
                    <Card className={classes.cardRoot} variant="outlined">
                        <div onClick={handleNotesRightSideExpandClick} style={{ cursor: 'pointer' }}>
                            <CardActions disableSpacing style={nav_css}>
                                <StyledBadgeForAccordion badgeContent={!isValueNullOrUndefined(callNotes) ? callNotes.length : 0 ? callNotes.length : 0} max={999} showZero color="secondary">
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('narrative')}
                                    </Typography>
                                </StyledBadgeForAccordion>
                                <div style={{ marginLeft: "auto" }}>
                                    <IconButton
                                        className={clsx(classes.expand, {
                                            [classes.expandOpen]: notesRightSideExpanded,
                                        })}
                                        aria-expanded={notesRightSideExpanded}
                                        aria-label="show more"
                                        style={{ padding: '0px' }}
                                    >
                                        <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                    </IconButton>
                                </div>
                            </CardActions>
                        </div>
                        <Collapse in={notesRightSideExpanded} timeout="auto" unmountOnExit>
                            <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                {memoizedNotes}
                            </div>
                        </Collapse>
                    </Card>

                    {/* Units */}
                    <Card className={classes.cardRoot} variant="outlined">
                        <div onClick={handleUnitsRightSideExpandClick} style={{ cursor: 'pointer' }}>
                            <CardActions disableSpacing style={nav_css} >
                                <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                    {t('unitsAssigned')}
                                </Typography>
                                <div style={{ marginLeft: "auto" }}>
                                    <IconButton
                                        className={clsx(classes.expand, {
                                            [classes.expandOpen]: unitsRightSideExpanded,
                                        })}
                                        aria-expanded={unitsRightSideExpanded}
                                        aria-label="show more"
                                        style={{ padding: '0px' }}
                                    >
                                        <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                    </IconButton>
                                </div>
                            </CardActions>
                        </div>
                        <Collapse in={unitsRightSideExpanded} timeout="auto" unmountOnExit>
                            <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                {memoizedUnit}
                            </div>
                        </Collapse>
                    </Card>

                    {/* Associated Persons */}
                    <Card className={classes.cardRoot} variant="outlined">
                        <div onClick={handlePersonRightSideExpandClick} style={{ cursor: 'pointer' }}>
                            <CardActions disableSpacing style={nav_css}>
                                <StyledBadgeForAccordion badgeContent={!isValueNullOrUndefined(callPersons) ? callPersons.length : 0} showZero color="secondary">
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('associatedPersons')}
                                    </Typography>
                                </StyledBadgeForAccordion>
                                <div style={{ marginLeft: "auto" }}>
                                    <IconButton
                                        className={clsx(classes.expand, {
                                            [classes.expandOpen]: personRightSideExpanded,
                                        })}
                                        aria-expanded={personRightSideExpanded}
                                        aria-label="show more"
                                        style={{ padding: '0px' }}
                                    >
                                        <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                    </IconButton>
                                </div>
                            </CardActions>
                        </div>
                        <Collapse in={personRightSideExpanded} timeout="auto" unmountOnExit>
                            <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                {memoizedPerson}
                            </div>
                        </Collapse>
                    </Card>

                    {/* Associated Vehicles */}
                    <Card className={classes.cardRoot} variant="outlined">
                        <div onClick={handleVehicleRightSideExpandClick} style={{ cursor: 'pointer' }}>
                            <CardActions disableSpacing style={nav_css}>
                                <StyledBadgeForAccordion badgeContent={!isValueNullOrUndefined(vehicles) ? vehicles.length : 0} showZero color="secondary">
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('associatedVehicle')}
                                    </Typography>
                                </StyledBadgeForAccordion>
                                <div style={{ marginLeft: "auto" }}>
                                    <IconButton
                                        className={clsx(classes.expand, {
                                            [classes.expandOpen]: vehicleRightSideExpanded,
                                        })}
                                        aria-expanded={vehicleRightSideExpanded}
                                        aria-label="show more"
                                        style={{ padding: '0px' }}
                                    >
                                        <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                    </IconButton>
                                </div>
                            </CardActions>
                        </div>
                        <Collapse in={vehicleRightSideExpanded} timeout="auto" unmountOnExit>
                            <div style={{ height: windowHeight - 790, overflow: 'auto' }}>
                                {memoizedVehicle}
                            </div>
                        </Collapse>
                    </Card>
                </Grid>
            </>
        );
    };

    return (
        <Grid container>
            <Backdrop className={classes.backdrop} open={loader}>
                <FuseLoading variant="determinate" />
            </Backdrop>

            {topHeaderSection()}
            {/* Dispatch call list view */}

            {isListView &&
                <Grid item xs={12} sm={2.5} md={2.5} lg={2.5} xl={2.8}>
                    <Card variant="outlined">
                        <CardContent className='p-13' style={nav_css}>
                            <Grid container spacing={2} justifyContent="center">
                                <Grid item xs={2}>
                                    <Tooltip title="Switch to grid view">
                                        <IconButton
                                            variant="contained"
                                            aria-label="Back"
                                            color="inherit"
                                            onClick={switchGridView}
                                            size="large"
                                        >
                                            <TableViewIcon sx={{ fontSize: "3rem" }} />
                                        </IconButton>
                                    </Tooltip>
                                </Grid>
                                <Grid item xs={6} className=''>
                                    <Typography className={window.innerWidth > 1612 ? classes.title : classes.titleResolution} variant="h3" style={{ paddingTop: "13px" }}>
                                        <StyledBadgeForCallCount badgeContent={callsCount} max={999} showZero sx={{ "& .MuiBadge-badge": { padding: '10px 10px', right: callsCount < 100 ? -26 : -31 } }}>     {/* 10/10/24 - RG */}
                                            {t('dispatchCalls')}
                                        </StyledBadgeForCallCount>
                                    </Typography>
                                </Grid>
                            </Grid>

                        </CardContent>
                    </Card>
                    {leftDispatchCallSection()}
                </Grid>
            }

            {/* Dispatch call Grid view */}
            {!isListView && dispatchCallGridView()}


            {/* This is for my call and current call call */}
            {
                (tabValue === 0 || tabValue === 1) && middleSelectCallAndMapView()
            }


            {/* This is for all calls map half screen */}
            {
                tabValue === 2 && isSearchFlag == false && displayFlag == false &&
                <Grid item xs={12} sm={9.5} md={9.5} lg={9.5} xl={9.2}>
                    {callInfo.length > 0 &&
                        <>
                            <Card>
                                <CardContent>
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                        {
                                            window.innerWidth >= 1281 &&
                                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MapZoomLevel" />} onReset={() => { }}>
                                                <MapZoomLevel passChildCityCountyDataData={setCityCountyRadioValue}
                                                    cityCountyRadioValue={cityCountyRadioValue}
                                                    darkMode={darkMode} handleDarkMode={handleDarkMode}
                                                ></MapZoomLevel>
                                            </ErrorBoundary>
                                        }
                                    </Grid>
                                </CardContent>
                            </Card>
                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AllCallMap" />} onReset={() => { }}>
                                <AllCallMap
                                    key={mapKey}
                                    callInfo={callInfo}
                                    darkMode={darkMode}
                                    cityCountyRadioValue={cityCountyRadioValue}
                                    mapHeight={200}
                                    selectedCall={searchSelectedCall}
                                    refreshMap={refreshMap}
                                >
                                </AllCallMap>
                            </ErrorBoundary>
                        </>
                    }
                </Grid>
            }
            {
                tabValue === 2 && isSearchFlag == false && displayFlag == true &&
                <>
                    <Grid item xs={12} sm={7} md={7} lg={6.5} xl={6.7}>
                        <Card variant="outlined">
                            <Grid container>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row'>
                                    <Grid item xs={12} sm={8} md={8} lg={8} xl={8}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectedCallInfo" />} onReset={() => { }}>
                                            {!isEmptyOrNull(selectedCall) ?
                                                <>
                                                    {!isEmptyOrNull(callDetails) ?
                                                        <SelectedCallInfo
                                                            value={callDetails}
                                                            isSearchFlag={isSearchFlag}
                                                            passCallPath={getCallPathofClearedUnits}
                                                        ></SelectedCallInfo>
                                                        :
                                                        <SelectedCallInfo
                                                            value={[]}
                                                            isSearchFlag={isSearchFlag}
                                                            passCallPath={getCallPathofClearedUnits}
                                                        ></SelectedCallInfo>
                                                    }
                                                </>
                                                : <>
                                                    <SelectedCallInfo
                                                        value={[]}
                                                        isSearchFlag={isSearchFlag}
                                                        passCallPath={getCallPathofClearedUnits}
                                                    ></SelectedCallInfo>
                                                </>
                                            }

                                        </ErrorBoundary>
                                    </Grid>
                                    <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                                        <CardContent>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {!isEmptyOrNull(selectedCall) &&
                                                    <>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.policeUnits} color="secondary">
                                                                <Icon>local_police</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.fireUnits} color="secondary">
                                                                <Icon> local_fire_department</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.emsUnits} color="secondary">
                                                                <Icon>local_pharmacy</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                    </>
                                                }
                                                {user.data.showTwitterIcon &&
                                                    <IconButton aria-label="twitter" color="primary" className="pr-10">
                                                        {!isEmptyOrNull(callDetails) ?
                                                            <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet(callDetails)} />
                                                            : <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet([])} />
                                                        }
                                                    </IconButton>
                                                }
                                                {!isEmptyOrNull(selectedCall) && pinnedCall.callID !== selectedCall.callID &&
                                                    <Tooltip title="Pin Call" placement="bottom">
                                                        <IconButton onClick={() => dispatch(setPinnedCall(selectedCall))} className="pr-5">
                                                            <Icon>push_pin</Icon>
                                                        </IconButton>
                                                    </Tooltip>
                                                }
                                                {!isEmptyOrNull(selectedCall) && pinnedCall.callID === selectedCall.callID &&
                                                    <Tooltip title="Unpin Call" placement="bottom">
                                                        <IconButton onClick={() => dispatch(setUnpinnedCall())} className="pushunpincalls">
                                                            <Icon>push_pin</Icon>
                                                        </IconButton>
                                                    </Tooltip>
                                                }
                                            </Grid>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {isHydrantShow &&
                                                    <div style={{ display: "flex" }}>
                                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                                                            <SwitchToggle
                                                                value={hydrantValue}
                                                                onchange={handleHydrantShow}
                                                                label={t("showHydrant")}
                                                            ></SwitchToggle>
                                                        </ErrorBoundary>
                                                    </div>
                                                }

                                                {user.data.isVideoCallRecieve &&
                                                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                        <Tooltip title="Join Call" placement="bottom">
                                                            <IconButton aria-label="twitter" color="primary" className="pr-10">
                                                                <Avatar style={tab_css}>
                                                                    <VideoCallIcon
                                                                        onClick={videoCall}
                                                                        color="primary"
                                                                        variant="contained"
                                                                        className="m-4 whitespace-nowrap"
                                                                    />
                                                                </Avatar>
                                                            </IconButton>
                                                        </Tooltip>
                                                    </div>
                                                }
                                                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                                                    <SwitchToggle value={darkMode}
                                                        onchange={handleDarkMode} label={t('darkMode')}
                                                    ></SwitchToggle>
                                                </ErrorBoundary>
                                            </Grid>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {
                                                    window.innerWidth >= 1281 &&
                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ZoomLevelComponent" />} onReset={() => { }}>
                                                        <ZoomLevelComponent passChildCityCountyDataData={setCityCountyRadioValue}
                                                            cityCountyRadioValue={cityCountyRadioValue}
                                                        ></ZoomLevelComponent>
                                                    </ErrorBoundary>
                                                }
                                            </Grid>
                                        </CardContent>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Card>

                        {/* RD LIST */}
                        <div style={{ height: windowHeight - 260, display: 'grid' }}>
                            {!isEmptyOrNull(selectedCall) &&
                                <FuseScrollbars ref={centerRef} className="overflow-y-auto" >
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MobileDispatchMap" />} onReset={() => { }}>
                                        <MobileDispatchMap
                                            key={mapKey}
                                            selectedCall={selectedCall}
                                            callLocations={SetView(selectedCall, callUnits, defaultlatlan)}
                                            mapHeight={windowHeight >= 1190 ? windowHeight - 700 : windowHeight - 450}
                                            darkMode={darkMode}
                                            cityCountyRadioValue={cityCountyRadioValue}
                                            callUnits={callUnits}
                                            isHydrantShow={hydrantValue}
                                            refreshMap={refreshMap}
                                        >
                                        </MobileDispatchMap>
                                    </ErrorBoundary>
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DispatchDetails" />} onReset={() => { }}>
                                        <DispatchDetails
                                            count={count}
                                            countChangeHandler={countChangeHandler}
                                        ></DispatchDetails>
                                    </ErrorBoundary>
                                </FuseScrollbars>
                            }
                        </div>
                    </Grid>
                    <Grid item xs={12} sm={2.5} md={2.5} lg={3} xl={2.5}>
                        {/* My Status */}
                        {user.userStatusPermission &&
                            <Card className={classes.cardRoot} variant="outlined">
                                <div onClick={handlemyStatusExpandedClick} style={{ cursor: 'pointer' }}>
                                    <CardActions disableSpacing style={nav_css}>
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                            {t('myStatus')}
                                        </Typography>
                                        <div style={{ marginLeft: "auto" }}>
                                            <IconButton
                                                className={clsx(classes.expand, {
                                                    [classes.expandOpen]: myStatusExpanded,
                                                })}
                                                aria-expanded={myStatusExpanded}
                                                aria-label="show more"
                                                style={{ padding: '0px' }}
                                            >
                                                <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                            </IconButton>
                                        </div>
                                    </CardActions>
                                </div>
                                <Collapse in={myStatusExpanded} timeout="auto" unmountOnExit>
                                    <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                        {DispatchUserCurrentStatus !== null &&
                                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MyStatus" />} onReset={() => { }}>
                                                <MyStatus DispatchUserCurrentStatus={DispatchUserCurrentStatus} CallInfoData={callInfo.filter(x => x.callID === DispatchUserCurrentStatus.callID)}></MyStatus>
                                            </ErrorBoundary>
                                        }
                                    </div>
                                </Collapse>
                            </Card>
                        }
                        {/* Notes */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handleNotesRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('narrative')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: notesRightSideExpanded,
                                            })}
                                            aria-expanded={notesRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={notesRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                    {memoizedNotes}
                                </div>
                            </Collapse>
                        </Card>

                        {/* Units */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handleUnitsRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css} >
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('unitsAssigned')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: unitsRightSideExpanded,
                                            })}
                                            aria-expanded={unitsRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={unitsRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                    {memoizedUnit}
                                </div>
                            </Collapse>
                        </Card>

                        {/* Associated Persons */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handlePersonRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('associatedPersons')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: personRightSideExpanded,
                                            })}
                                            aria-expanded={personRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={personRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                    {memoizedPerson}
                                </div>
                            </Collapse>
                        </Card>

                        {/* Associated Vehicles */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handleVehicleRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('associatedVehicle')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: vehicleRightSideExpanded,
                                            })}
                                            aria-expanded={vehicleRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={vehicleRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ height: windowHeight - 790, overflow: 'auto' }}>
                                    {memoizedVehicle}
                                </div>
                            </Collapse>
                        </Card>
                    </Grid>
                </>
            }
            {
                tabValue === 2 && isSearchFlag == true && displayFlag == true &&
                <>
                    <Grid item xs={12} sm={7} md={7} lg={6.5} xl={6.7}>
                        <Card variant="outlined">
                            <Grid container>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row'>
                                    <Grid item xs={12} sm={8} md={8} lg={8} xl={8}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectedCallInfo" />} onReset={() => { }}>
                                            {!isEmptyOrNull(selectedCall) ?
                                                <>
                                                    {!isEmptyOrNull(callDetails) ?
                                                        <SelectedCallInfo
                                                            value={callDetails}
                                                            isSearchFlag={isSearchFlag}
                                                            passCallPath={getCallPathofClearedUnits}
                                                        ></SelectedCallInfo>
                                                        :
                                                        <SelectedCallInfo
                                                            value={[]}
                                                            isSearchFlag={isSearchFlag}
                                                            passCallPath={getCallPathofClearedUnits}
                                                        ></SelectedCallInfo>
                                                    }
                                                </>
                                                : <>
                                                    <SelectedCallInfo
                                                        value={[]}
                                                        isSearchFlag={isSearchFlag}
                                                        passCallPath={getCallPathofClearedUnits}
                                                    ></SelectedCallInfo>
                                                </>
                                            }

                                        </ErrorBoundary>
                                    </Grid>

                                    <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
                                        <CardContent>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {!isEmptyOrNull(selectedCall) &&
                                                    <>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.policeUnits} color="secondary">
                                                                <Icon>local_police</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.fireUnits} color="secondary">
                                                                <Icon> local_fire_department</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                        <IconButton style={{ paddingRight: '18px' }}>
                                                            <StyledBadge badgeContent={selectedCall.emsUnits} color="secondary">
                                                                <Icon>local_pharmacy</Icon>
                                                            </StyledBadge>
                                                        </IconButton>
                                                    </>
                                                }
                                                {user.data.showTwitterIcon &&
                                                    <IconButton aria-label="twitter" color="primary" className="pr-10">
                                                        {!isEmptyOrNull(callDetails) ?
                                                            <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet(callDetails)} />
                                                            : <TwitterIcon style={{ fontSize: 25 }} onClick={() => tweetRef.current.openTweet([])} />
                                                        }
                                                    </IconButton>
                                                }
                                                {!isEmptyOrNull(selectedCall) && pinnedCall.callID !== selectedCall.callID &&
                                                    <Tooltip title="Pin Call" placement="bottom">
                                                        <IconButton onClick={() => dispatch(setPinnedCall(selectedCall))} className="pr-5">
                                                            <Icon>push_pin</Icon>
                                                        </IconButton>
                                                    </Tooltip>
                                                }
                                                {!isEmptyOrNull(selectedCall) && pinnedCall.callID === selectedCall.callID &&
                                                    <Tooltip title="Unpin Call" placement="bottom">
                                                        <IconButton onClick={() => dispatch(setUnpinnedCall())} className="pushunpincalls">
                                                            <Icon>push_pin</Icon>
                                                        </IconButton>
                                                    </Tooltip>
                                                }
                                            </Grid>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {isHydrantShow &&
                                                    <div style={{ display: "flex" }}>
                                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                                                            <SwitchToggle
                                                                value={hydrantValue}
                                                                onchange={handleHydrantShow}
                                                                label={t("showHydrant")}
                                                            ></SwitchToggle>
                                                        </ErrorBoundary>
                                                    </div>
                                                }

                                                {user.data.isVideoCallRecieve &&
                                                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                        <Tooltip title="Join Call" placement="bottom">
                                                            <IconButton aria-label="twitter" color="primary" className="pr-10">
                                                                <Avatar style={tab_css}>
                                                                    <VideoCallIcon
                                                                        onClick={videoCall}
                                                                        color="primary"
                                                                        variant="contained"
                                                                        className="m-4 whitespace-nowrap"
                                                                    />
                                                                </Avatar>
                                                            </IconButton>
                                                        </Tooltip>
                                                    </div>
                                                }
                                                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                                                    <SwitchToggle value={darkMode}
                                                        onchange={handleDarkMode} label={t('darkMode')}
                                                    ></SwitchToggle>
                                                </ErrorBoundary>
                                            </Grid>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-row justify-end'>
                                                {
                                                    window.innerWidth >= 1281 &&
                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ZoomLevelComponent" />} onReset={() => { }}>
                                                        <ZoomLevelComponent passChildCityCountyDataData={setCityCountyRadioValue}
                                                            cityCountyRadioValue={cityCountyRadioValue}
                                                        ></ZoomLevelComponent>
                                                    </ErrorBoundary>
                                                }
                                            </Grid>
                                        </CardContent>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Card>
                        {/* RD LIST */}
                        <div style={{ height: windowHeight - 260, display: 'grid' }}>
                            {!isEmptyOrNull(selectedCall) &&
                                <FuseScrollbars ref={centerRef} className="overflow-y-auto" >
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MobileDispatchMap" />} onReset={() => { }}>
                                        <MobileDispatchMap
                                            key={mapKey}
                                            selectedCall={selectedCall}
                                            callLocations={SetView(selectedCall, callUnits, defaultlatlan)}
                                            mapHeight={windowHeight >= 1190 ? windowHeight - 700 : windowHeight - 450}
                                            darkMode={darkMode}
                                            cityCountyRadioValue={cityCountyRadioValue}
                                            callUnits={callUnits}
                                            isHydrantShow={hydrantValue}
                                            refreshMap={refreshMap}
                                        >
                                        </MobileDispatchMap>
                                    </ErrorBoundary>
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DispatchDetails" />} onReset={() => { }}>
                                        <DispatchDetails
                                            count={count}
                                            countChangeHandler={countChangeHandler}
                                        ></DispatchDetails>
                                    </ErrorBoundary>
                                </FuseScrollbars>
                            }
                        </div>
                    </Grid>
                    <Grid item xs={12} sm={2.5} md={2.5} lg={3} xl={2.5}>
                        {/* My Status */}
                        {user.userStatusPermission &&
                            <Card className={classes.cardRoot} variant="outlined">
                                <div onClick={handlemyStatusExpandedClick} style={{ cursor: 'pointer' }}>
                                    <CardActions disableSpacing style={nav_css}>
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                            {t('myStatus')}
                                        </Typography>
                                        <div style={{ marginLeft: "auto" }}>
                                            <IconButton
                                                className={clsx(classes.expand, {
                                                    [classes.expandOpen]: myStatusExpanded,
                                                })}
                                                aria-expanded={myStatusExpanded}
                                                aria-label="show more"
                                                style={{ padding: '0px' }}
                                            >
                                                <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                            </IconButton>
                                        </div>
                                    </CardActions>
                                </div>
                                <Collapse in={myStatusExpanded} timeout="auto" unmountOnExit>
                                    <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                        {DispatchUserCurrentStatus !== null &&
                                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MyStatus" />} onReset={() => { }}>
                                                <MyStatus DispatchUserCurrentStatus={DispatchUserCurrentStatus} CallInfoData={callInfo.filter(x => x.callID === DispatchUserCurrentStatus.callID)}></MyStatus>
                                            </ErrorBoundary>
                                        }
                                    </div>
                                </Collapse>
                            </Card>
                        }
                        {/* Notes */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handleNotesRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('narrative')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: notesRightSideExpanded,
                                            })}
                                            aria-expanded={notesRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={notesRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                    {memoizedNotes}
                                </div>
                            </Collapse>
                        </Card>

                        {/* Units */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handleUnitsRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css} >
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('unitsAssigned')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: unitsRightSideExpanded,
                                            })}
                                            aria-expanded={unitsRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={unitsRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                    {memoizedUnit}
                                </div>
                            </Collapse>
                        </Card>

                        {/* Associated Persons */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handlePersonRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('associatedPersons')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: personRightSideExpanded,
                                            })}
                                            aria-expanded={personRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={personRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ maxHeight: '250px', overflow: 'auto' }}>
                                    {memoizedPerson}
                                </div>
                            </Collapse>
                        </Card>

                        {/* Associated Vehicles */}
                        <Card className={classes.cardRoot} variant="outlined">
                            <div onClick={handleVehicleRightSideExpandClick} style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} variant="h3">
                                        {t('associatedVehicle')}
                                    </Typography>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: vehicleRightSideExpanded,
                                            })}
                                            aria-expanded={vehicleRightSideExpanded}
                                            aria-label="show more"
                                            style={{ padding: '0px' }}
                                        >
                                            <ExpandMoreIcon style={{ fontSize: 'medium' }} />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                            <Collapse in={vehicleRightSideExpanded} timeout="auto" unmountOnExit>
                                <div style={{ height: windowHeight - 790, overflow: 'auto' }}>
                                    {memoizedVehicle}
                                </div>
                            </Collapse>
                        </Card>
                    </Grid>
                </>
            }
            {
                tabValue === 2 && isSearchFlag == true && displayFlag == false &&
                <Grid item xs={12} sm={9.5} md={9.5} lg={9.5} xl={9.2}>
                    {searchCallInfo.length > 0 &&
                        <>
                            <Card>
                                <CardContent>
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                        {
                                            window.innerWidth >= 1281 &&
                                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="MapZoomLevel" />} onReset={() => { }}>
                                                <MapZoomLevel passChildCityCountyDataData={setCityCountyRadioValue}
                                                    cityCountyRadioValue={cityCountyRadioValue}
                                                    darkMode={darkMode} handleDarkMode={handleDarkMode}
                                                ></MapZoomLevel>
                                            </ErrorBoundary>
                                        }
                                    </Grid>
                                </CardContent>
                            </Card>
                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AllCallMap" />} onReset={() => { }}>
                                <AllCallMap
                                    key={mapKey}
                                    callInfo={searchCallInfo}
                                    darkMode={darkMode}
                                    cityCountyRadioValue={cityCountyRadioValue}
                                    mapHeight={200}
                                    selectedCall={searchSelectedCall}
                                    refreshMap={refreshMap}
                                >
                                </AllCallMap>
                            </ErrorBoundary>
                        </>
                    }
                </Grid>
            }
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="TweetDialog" />} onReset={() => { }}>
                <TweetDialog ref={tweetRef} />
            </ErrorBoundary>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="VideoCallDialog" />} onReset={() => { }}>
                <VideoCallDialog ref={videoCallRef} />
            </ErrorBoundary>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="TransportDetails" />} onReset={() => { }}>
                <TransportDetails ref={TransportDetailsRef} />
            </ErrorBoundary>
        </Grid >
    );
};

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
}

export default MobileDispatchNew;