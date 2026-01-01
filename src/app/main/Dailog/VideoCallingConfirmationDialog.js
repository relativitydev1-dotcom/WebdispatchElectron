import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

import { useTranslation } from 'react-i18next';
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import CallIcon from '@mui/icons-material/Call';
import CallEndIcon from '@mui/icons-material/CallEnd';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import VideoCallDialog from './VideoCallDialog';
import useSound from 'use-sound';
import history from '@history';
import { VideoCallData, updateSocketSelectedCall } from '../store/dispatchCallSlice';


const VideoCallingConfirmationDialog = forwardRef((props, ref) => {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = useState(false);
    const [isVideoCallingOpen, setisVideoCallingOpen] = useState(false);
    const videoCallRef = useRef();
    const videoCallData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.videoCallData);
    let boopSfx = "https://relativity-live.s3.us-east-2.amazonaws.com/Settings/Notification.mp3"
    const [videoCallPlay, { stop }] = useSound(boopSfx, { loop: true });

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openConfimationDialog() {
            videoCallPlay()
            handleClickOpen()
        }
    }))

    const handleClose = () => {
        stop()
        setOpen(false);
        //localStorage.removeItem('videoCallChannelName')
        dispatch(VideoCallData([]));
    };

    const handleAccept = () => {
        history.push("/mobileDispatchNew")
        setisVideoCallingOpen(true)
        stop()
    };

    useEffect(() => {
        if (isVideoCallingOpen) {
            const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
            setOpen(false);
            if (videoCallData.rpsUserIdList.includes(currentRPSUserDetails.RPSUserID.toString())) {
                dispatch(updateSocketSelectedCall(videoCallData.selectedCall))
                setisVideoCallingOpen(false)
                videoCallRef.current.openVideoCall(videoCallData.selectedCall, [])
            }
        }
    }, [isVideoCallingOpen])


    const formRef = useRef(null);


    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth='xs'
                open={open}
                // onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <DialogContent dividers>
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                        <Button startIcon={<CallIcon />}
                            onClick={handleAccept}
                            color="primary"
                            style={{ background: "green" }}
                            variant="contained"
                            className="m-4"
                        >
                            Accept
                        </Button>
                        <Button startIcon={<CallEndIcon />}
                            onClick={handleClose}
                            color="primary"
                            style={{ background: "red" }}
                            variant="contained"
                            className="m-4"
                        >
                            Reject
                        </Button>
                    </div>
                </DialogContent>
                {isVideoCallingOpen &&
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="VideoCallDialog" />} onReset={() => { }}>
                        <VideoCallDialog ref={videoCallRef} />
                    </ErrorBoundary>
                }
            </Dialog>
        </div>
    );
});
export default VideoCallingConfirmationDialog;