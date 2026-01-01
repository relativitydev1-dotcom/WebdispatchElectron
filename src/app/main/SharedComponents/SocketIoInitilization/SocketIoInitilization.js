import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SocketIo from 'socket.io-client';
import Alert from '../../Dailog/Alert';
import { CallAlertData, pushAlertData, updateAlertLogs } from '../../store/dispatchCallAlertsSlice';
import { UpdateGroupChat, UpdateIndividualChatReadReciept, getUnreadMessage, setChatList, setUserChatStatus } from '../../store/dispatchChatSlice';
import {
    UpdateDispachCallResult, VideoCallData, videoCallFlag,
    CallAddressUpdate, CallUnitAdded, CallUnitTimesEdited, DispatchAlarmClientInfo,
    DispatchCallTypeInfo, DispatchPersonAddUpdate, DispatchVehicleAddUpdate,
    DispatchVehicleDeleted, RemoveCallNoteDelete, RemoveDispachCallResult,
    RemovePersonAddUpdate, UnitStatusChange, UpdateCallNoteAddUpdate, UpdateCallerInfo,
    addSearchResultLog,
} from '../../store/dispatchCallSlice';
import DispatchCallResults from '../../Dailog/DispatchCallResults';
import VideoCallingConfirmationDialog from '../../Dailog/VideoCallingConfirmationDialog';
import { showMessage } from 'app/store/fuse/messageSlice';
import { GetNcicHistories, setNcicLoginSuccess, setNCICSearchResult, setNCICTrafficStopSearch } from '../../store/personSlice';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../ErrorPage/ErrorPage';
import { Snackbar, Button, SnackbarContent, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import NCICResultDialog from '../../Dailog/NCICResultDialog';
import { makeStyles } from '@mui/styles';
import CallAlert from '../../Dailog/CallAlert';
import useSound from 'use-sound';
import boopSfx from 'src/app/sounds/messageNoti.mp3';
import { decrypt } from 'src/app/security';
import history from '@history';
import { setNavigation } from 'app/store/fuse/navigationSlice';
import { createMenuList } from 'src/app/auth/store/loginSlice';

const useStyles = makeStyles(() => ({
    snackbarContent: {
        backgroundColor: 'green', // Custom background color
        color: 'white', // Custom text color
    },
    action: {
        color: 'white', // Custom color for the action button
    },
}));

function SocketIoInitilization(props) {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const classes = useStyles();
    const [searchString, setSearchString] = useState(null);
    const [searchData, setSearchData] = useState(null);
    const alertDlgRef = useRef();
    const callAlertRef = useRef();
    const dispatchCallDlgRef = useRef();
    const confirmationRef = useRef();
    const ncicResultRef = useRef();
    const user = useSelector(({ auth }) => auth.user);
    localStorage.setItem('isVideoCallRecieve', user.data.isVideoCallRecieve)
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const agencyCode = localStorage.getItem('agencyCode');

    const RECONNECT_INTERVAL = 500; // 5 seconds
    let reconnectTimer = null;

    const RPSUserID = currentRPSUserDetails?.RPSUserID?.toString();
    const source = process.env.REACT_APP_CLIENT;
    const userId = `${agencyCode}_${RPSUserID}`;

    const [notificationSoundOn] = useSound(boopSfx);

    // const socket = SocketIo(process.env.REACT_APP_SOCKETCONNECTION, {
    //     autoConnect: false,
    //     upgrade: true,
    //     reconnection: true, // Enable auto-reconnection
    //     reconnectionAttempts: 10, // Number of reconnection attempts
    //     reconnectionDelay: 10, // Initial delay before attempting to reconnect (in milliseconds)
    //     reconnectionDelayMax: 5000, // Maximum delay between reconnection attempts (in milliseconds)
    //     randomizationFactor: 0.5,
    //     transports: ["websocket", "polling"]
    // });

    const socket = SocketIo(process.env.REACT_APP_SOCKETCONNECTION, {
        autoConnect: false,
        reconnection: false,
        upgrade: true,
        randomizationFactor: 0.5,
        transports: ["websocket", "polling"]
    });

    function displayMessageNotification(data) {
        dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()));
        const message = data.message;
        const regex = /(<([^>]+)>)/ig;
        const result = data.attachmentType == null ? message.replace(regex, '') : data.attachmentType == "image" ? "Image Received" : "Audio Received";

        if (currentRPSUserDetails.userName !== data.sendFrom) {
            dispatch(showMessage({
                message: `${data.senderName} - ${result}`, autoHideDuration: 1500,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'info',
                senderChannel: data.channel
            }));
        }
    };

    const socketConnect = async () => {
        socket.auth = { user: userId, source: source };
        await socket.connect();
        await socket.emit('join', { user: userId, source: source });
    }

    useEffect(() => {
        if (currentRPSUserDetails) {
            if (currentRPSUserDetails.RPSUserID) {  // Simplified check
                if (!socket.connected) {  // Prevent duplicate connections
                    socketConnect();
                }
            }
        }

        // Handle successful connection
        socket.on("connect", () => {
            console.log("Connected to socket");
            if (reconnectTimer) {
                //Redirect to socket screen if socket version
                if (!user?.doesNotUseOldRps) {
                    if (user.data.dispatchVersion === "socketVersion") {
                        let url = user.data.dispatchVersion === "socketVersion"
                            ? `/${process.env.REACT_APP_REDIRECTURLSOCKET}`
                            : `/${process.env.REACT_APP_REDIRECTURL}`;
                        history.push(url);
                        dispatch(setNavigation(createMenuList(user, true)));
                    }
                }
                clearInterval(reconnectTimer);
                reconnectTimer = null;
                socketConnect()
                //socket.emit('join', { user: userId, source: source });
            }
        });

        // Handle disconnection
        socket.on("disconnect", (reason) => {
            console.log(`Socket disconnected. Reason: ${reason}`);
            //Redirect to socket screen if socket version
            if (!user?.doesNotUseOldRps) {
                if (user.data.dispatchVersion !== "socketVersion") {
                    history.push(`/${process.env.REACT_APP_REDIRECTURL}`);
                    dispatch(setNavigation(createMenuList(user, false)));
                }
            }

            // Ensure we do not create multiple reconnection timers
            if (!reconnectTimer && !socket.connected) {
                console.log("Starting reconnection timer...");
                reconnectTimer = setInterval(() => {
                    if (!socket.connected) {  // Check before reconnecting
                        console.log("Trying to reconnect...");
                        socket.connect();
                    } else {
                        clearInterval(reconnectTimer);
                        reconnectTimer = null;
                    }
                }, RECONNECT_INTERVAL);
            }
        });

        // Handle reconnection attempts
        socket.on("reconnect_attempt", (attemptNumber) => {
            console.log(`Reconnection attempt #${attemptNumber}`);
        });

        socket.on("reconnect_failed", () => {
            console.log("All reconnection attempts failed. Switching to manual reconnection.");
            clearInterval(reconnectTimer);
        });

        socket.on('userIsOffline', data => {
            const transformedArray = data.map(item => ({
                userId: item.userId.split('_')[1],
                socketId: item.socketId
            }));
            dispatch(setUserChatStatus(transformedArray))
        });

        socket.on('userIsOnline', data => {
            const transformedArray = data.map(item => ({
                userId: item.userId.split('_')[1],
                socketId: item.socketId
            }));
            dispatch(setUserChatStatus(transformedArray))
        });

        socket.on('receiveAcknowledgeEnrouteAlert', data => {
            dispatch(pushAlertData(data))
            const isAlertDialog = localStorage.getItem("isAlertDialog")
            if (isAlertDialog === null || isAlertDialog === "false") {
                alertDlgRef.current.handleClickOpen()
            }
        });

        socket.on('receiveChatMessage', data => {
            notificationSoundOn()
            dispatch(setChatList(data));
            displayMessageNotification(data);
            dispatch(getUnreadMessage(currentRPSUserDetails.RPSUserID.toString()));
            const channel = localStorage.getItem('channel');
            const groupName = localStorage.getItem('groupName');
            if (channel !== null && data.channel === channel) {
                dispatch(UpdateIndividualChatReadReciept(data))
            }
            else if (groupName !== null && data.groupName === groupName && !data.channel.includes("Broadcast")) {
                dispatch(UpdateGroupChat(data))
            }
            else if (data.channel.includes("Broadcast")) {
                if (groupName !== null && data.groupName === groupName) {
                    dispatch(UpdateGroupChat(data))
                }
            }

        });

        // socket.on("connect_error", (err) => {
        //     // the reason of the error, for example "xhr poll error"
        //     if (currentRPSUserDetails) {
        //         if (currentRPSUserDetails.RPSUserID !== undefined && currentRPSUserDetails.RPSUserID !== null && currentRPSUserDetails.RPSUserID !== "") {
        //             let RPSUserID = currentRPSUserDetails.RPSUserID.toString();
        //             let source = process.env.REACT_APP_CLIENT
        //             let user = `${agencyCode}_${RPSUserID}`;
        //             socket.auth = { user: user, source: source };
        //             socket.emit('join', { user: user, source: source });
        //             socket.connect();
        //         }
        //     }
        // });

        socket.on('receiveNCICResponseData', resData => {
            let data = JSON.parse(decrypt(resData));
            dispatch(setNCICSearchResult(null));
            if (data.searchType === "NCICLogin") {
                if (data.data.NCICMessageResponse.includes("LOGON ACCEPTED")) {
                    dispatch(showMessage({
                        message: "LOGON ACCEPTED", autoHideDuration: 5000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success',
                    }));
                    dispatch(setNcicLoginSuccess(true))
                }
                else if (data.data.NCICMessageResponse.includes("LOGON A - ALREADY SIGNED")) {
                    dispatch(showMessage({
                        message: "LOGON ACCEPTED", autoHideDuration: 5000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success',
                    }));
                    dispatch(setNcicLoginSuccess(true))
                }
                else if (data.data.NCICMessageResponse.includes("Message Accepted")) {
                    dispatch(showMessage({
                        message: "Message Accepted", autoHideDuration: 5000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'success',
                    }));
                    dispatch(setNcicLoginSuccess(true))
                }
                else {
                    dispatch(setNcicLoginSuccess(false))
                    dispatch(showMessage({
                        message: `${data.data.NCICMessageResponse}`, autoHideDuration: 5000,
                        anchorOrigin: {
                            vertical: 'top',
                            horizontal: 'right'
                        },
                        variant: 'warning',
                    }));
                }
            }
            else {
                setSearchString(data.searchString);
                setSearchData(data);
                dispatch(GetNcicHistories(agencyCode, currentRPSUserDetails.RPSUserID.toString()));
            }
        });

        //Start Comment for running without socket or Comment for running with worker
        socket.on('receiveDispatchCallAlert', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(UpdateDispachCallResult(data))
        });

        socket.on('receiveDispatchFireCallAlert', async resData => {
            const data = JSON.parse(decrypt(resData));
            try {
                if (user.data.isFireAlert) {
                    const filterData = user.data.alertCalls.filter(callType => callType.CallTypeName === data.dispatchSummary.callType)
                    if (filterData.length > 0) {
                        dispatch(CallAlertData(data.dispatchSummary))
                        const isAlertDialog = localStorage.getItem("isAlertDialog")
                        if (isAlertDialog === null || isAlertDialog === "false") {
                            const body = {
                                object: data?.dispatchSummary,
                                success: true,
                                error: null,
                                eventType: "AlertReceivedOnForeground",
                            }
                            dispatch(updateAlertLogs(body));
                            callAlertRef.current.handleClickOpen(data)
                        }
                    }
                }
            } catch (error) {
                const body = {
                    object: data?.dispatchSummary || {},
                    success: false,
                    error: error.message || error.toString(),
                    eventType: "AlertFailedToDisplay",
                }
                dispatch(updateAlertLogs(body));
            }
        });

        socket.on('receiveRemoveDispatchCallAlert', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(RemoveDispachCallResult(data));
        });

        socket.on('receiveCallAddressUpdate', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(CallAddressUpdate(data));
        });

        socket.on('receiveDispatchCallerInfo', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(UpdateCallerInfo(data));
        });

        socket.on('receiveCallNoteAddUpdate', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(UpdateCallNoteAddUpdate(data));
        });

        socket.on('receiveCallNoteDelete', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(RemoveCallNoteDelete(data));
        });

        socket.on('receiveCallUnitAdded', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(CallUnitAdded(data))
        });

        socket.on('receiveDispatchPersonAddUpdate', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(DispatchPersonAddUpdate(data))
        });

        socket.on('receiveDispatchPersonDeleted', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(RemovePersonAddUpdate(data))
        });

        socket.on('receiveDispatchVehicleAddUpdate', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(DispatchVehicleAddUpdate(data));
        });

        socket.on('receivesendDispatchVehicleDeleted', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(DispatchVehicleDeleted(data));
        });

        socket.on('receiveCallUnitTimesEdited', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(CallUnitTimesEdited(data));
        });

        socket.on('receiveUnitStatusChange', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(UnitStatusChange(data));
        });

        socket.on('receiveDispatchCallTypeInfo', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(DispatchCallTypeInfo(data));
        });

        socket.on('receiveDispatchAlarmClientInfo', async resData => {
            const data = JSON.parse(decrypt(resData));
            dispatch(DispatchAlarmClientInfo(data));
        });
        //End Socket 

        socket.on('receiveVideoCall', async data => {
            const isVideoCallRecieve = localStorage.getItem('isVideoCallRecieve');
            data.rpsUserIdList = data.rpsUserIdList.map(item => item.split('_')[1]);
            if (isVideoCallRecieve === 'true') {
                dispatch(VideoCallData(data));
                if (data.rpsUserIdList.includes(currentRPSUserDetails.RPSUserID.toString())) {
                    dispatch(videoCallFlag(false));
                    if (data.callUnits.length > 0) {
                        confirmationRef.current.openConfimationDialog(data)
                    }
                }
            }
        });

    }, [user]);

    useEffect(() => {
        if (searchString !== null && searchData !== null) {
            dispatch(setNCICSearchResult(searchData));
            setOpen(true);
            if (searchData.searchType === "VehicleSearchByVin" ||
                searchData.searchType === "VehicleSearchLicense" ||
                searchData.searchType === "PersonSearchByName" ||
                searchData.searchType === "PersonSearchByDL" ||
                searchData.searchType === "QueryArticleSearch" ||
                searchData.searchType === "QueryBoatSearch" ||
                searchData.searchType === "QueryGunSearch"
            ) {
                const searchWords = [
                    "Message Accepted",
                    "COPY OF MESSAGE:",
                    "DUPLICATE FIELD VIN",
                    "PARTIAL VIN SEARCH"
                ];
                // Create a regular expression from the search words
                const regexPattern = searchWords.map(word => `\\b${word}\\b`).join('|');
                const regex = new RegExp(regexPattern, 'i');
                const containsAllWords = regex.test(searchData.data.NCICMessageResponse);
                if (containsAllWords === false) {
                    if (!searchData.data.NCICMessageResponse.includes("COPY OF MESSAGE")) {
                        dispatch(setNCICTrafficStopSearch(searchData))
                    }
                }
            }
            let searchType;
            switch (searchData.searchType) {
                case "PersonSearchByName":
                    searchType = 0;
                    break;
                case "PersonSearchByDL":
                    searchType = 1;
                    break;
                case "VehicleSearchByVin":
                    searchType = 2;
                    break;
                case "VehicleSearchLicense":
                    searchType = 3;
                    break;
                case "QueryArticleSearch":
                    searchType = 7;
                    break;
                case "QueryBoatSearch":
                    searchType = 8;
                    break;
                case "QueryGunSearch":
                    searchType = 9;
                    break;
            };
            const data = {
                SessionID: searchData.SessionID,
                RPSUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
                MessageID: searchData.messageID,
                RawResponse: searchData.rawResponse,
                ParsedResponse: searchData.parsedResponse,
                FromEntry: "MobileAPI",
                SearchType: searchType,
            }
            // dispatch(addSearchResultLog(data));
        }
    }, [searchString, searchData]);

    const handleResultData = (value) => {
    };

    const handleClose = (event, reason) => {
        setOpen(false);
    };

    const handleActionClick = () => {
        ncicResultRef.current.openNCICResult(searchData)
        setOpen(false);
    };

    return (
        <>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="Alert" />} onReset={() => { }}>
                <Alert ref={alertDlgRef} />
            </ErrorBoundary>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DispatchCallResults" />} onReset={() => { }}>
                <DispatchCallResults ref={dispatchCallDlgRef} />
            </ErrorBoundary>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="VideoCallingConfirmationDialog" />} onReset={() => { }}>
                <VideoCallingConfirmationDialog ref={confirmationRef} handleResult={handleResultData} />
            </ErrorBoundary>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="NCICResultDialog" />} onReset={() => { }}>
                <NCICResultDialog ref={ncicResultRef} />
            </ErrorBoundary>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallAlert" />} onReset={() => { }}>
                <CallAlert ref={callAlertRef} />
            </ErrorBoundary>
            <div>
                <Snackbar
                    anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
                    open={open}
                    autoHideDuration={6000}
                    onClose={handleClose}
                >
                    <SnackbarContent
                        message={searchString}
                        classes={{ root: classes.snackbarContent }}
                        action={
                            <>
                                <Button className={classes.action} size="small" onClick={handleActionClick}>
                                    Click here to See Results
                                </Button>
                                <IconButton size="small" aria-label="close" color="inherit" onClick={handleClose}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            </>
                        }
                    />
                </Snackbar>
            </div>
        </>
    );
}

export default SocketIoInitilization;