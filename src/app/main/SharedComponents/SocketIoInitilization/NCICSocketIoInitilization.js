import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SocketIo from 'socket.io-client';
import { showMessage } from 'app/store/fuse/messageSlice';

import {
    GetNcicHistories,
    setNcicLoginSuccess,
    setNCICSearchResult,
    setNCICTrafficStopSearch
} from '../../store/personSlice';

import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../ErrorPage/ErrorPage';
import { Snackbar, Button, SnackbarContent, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import NCICResultDialog from '../../Dailog/NCICResultDialog';
import { makeStyles } from '@mui/styles';
import { decrypt } from 'src/app/security';
import Cookies from 'js-cookie';

const useStyles = makeStyles(() => ({
    snackbarContent: {
        backgroundColor: 'green', // Custom background color
        color: 'white', // Custom text color
    },
    action: {
        color: 'white', // Custom color for the action button
    },
}));

function NCICSocketIoInitilization(props) {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const classes = useStyles();
    const [searchString, setSearchString] = useState(null);
    const [searchData, setSearchData] = useState(null);
    const ncicResultRef = useRef();
    const user = useSelector(({ auth }) => auth.user);

    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const agencyCode = localStorage.getItem('agencyCode');

    const RPSUserID = currentRPSUserDetails?.RPSUserID?.toString();
    const source = process.env.REACT_APP_CLIENT;
    const userId = `${agencyCode}_${RPSUserID}`;


    const socket = SocketIo(process.env.REACT_APP_NCICSOCKETCONNECTION, {
        autoConnect: false,
        reconnection: false,
        upgrade: true,
        randomizationFactor: 0.5,
        transports: ["websocket", "polling"]
    });



    const socketConnect = async () => {
        debugger;
        try {
            if (!socket) {
                console.error("Socket instance is not initialized!");
                return;
            }

            socket.auth = {
                user: userId,
                source: source,
                token: `Bearer ${Cookies.get('jwt_access_token')}`
            };
            await socket.connect();
            console.log("Connected to socket server");

            socket.emit("join", { user: userId, source: source }, (response) => {
                console.log("Join event response:", response);
            });

            // Handle connection errors
            socket.on("connect_error", (err) => {
                console.error("Socket connection error:", err.message);
            });

        } catch (error) {
            console.error("Error connecting to socket:", error);
        }
    };

    useEffect(() => {
        if (currentRPSUserDetails) {
            if (currentRPSUserDetails.RPSUserID) {  // Simplified check
                if (!socket.connected) {  // Prevent duplicate connections
                    socketConnect();
                }
            }
        }

        // Handle disconnection
        socket.on("disconnect", (reason) => {
            console.log(`Socket disconnected. Reason: ${reason}`);
        });

        // Handle reconnection attempts
        socket.on("reconnect_attempt", (attemptNumber) => {
            console.log(`Reconnection attempt #${attemptNumber}`);
        });

        socket.on("reconnect_failed", () => {
            console.log("All reconnection attempts failed. Switching to manual reconnection.");
        });


        socket.on('receiveNCICResponseData', resData => {
            debugger;
            let data = JSON.parse(decrypt(resData));
            dispatch(setNCICSearchResult(null));
            if (data.searchType === "NCICLogin") {
                if (data.data.NCICMessageResponse.includes("LOGON ACCEPTED")) {
                    dispatch(showMessage({
                        message: "LOGON ACCEPTED", autoHideDuration: 1500,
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
                        message: "LOGON ACCEPTED", autoHideDuration: 1500,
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
                        message: "Message Accepted", autoHideDuration: 1500,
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
                        message: `${data.data.NCICMessageResponse}`, autoHideDuration: 1500,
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

    const handleClose = (event, reason) => {
        setOpen(false);
    };

    const handleActionClick = () => {
        ncicResultRef.current.openNCICResult(searchData)
        setOpen(false);
    };

    return (
        <>

            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="NCICResultDialog" />} onReset={() => { }}>
                <NCICResultDialog ref={ncicResultRef} />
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

export default NCICSocketIoInitilization;