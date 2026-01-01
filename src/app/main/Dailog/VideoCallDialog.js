import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import { useTranslation } from 'react-i18next';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import VideoCall from '../components/VideoPlayer/VideoCall';
import { getAgoraRtcToken, setAgoraTokenFailed, setAgoraisAgoraTokenFail } from '../store/dispatchCallSlice';

const VideoCallDialog = forwardRef((props, ref) => {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = useState(false);
    const [selectedCallData, setSelectedCallData] = useState(null);
    const selectedData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
    const user = useSelector(({ auth }) => auth.user);
    const agoraToken = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.agoraToken);
    const isAgoraTokenSucess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.isAgoraTokenSucess);

    const handleClickOpen = () => {
        setOpen(true);
    };

    // Dev
    const appId = '43529388e183438a837da2ef1b734053';
    // Live
    //const appId = 'a1c8228e133e48ce97d79732a585c9d9';
    const uid = null;

    useImperativeHandle(ref, () => ({
        openVideoCall(selectedCall, callUnits) {
            dispatch(setAgoraTokenFailed(null));
            setSelectedCallData(selectedCall);
            dispatch(getAgoraRtcToken(selectedCall.callID.toString(), 0, callUnits, selectedCall, user.socketApiUrl));
        }
    }))

    useEffect(() => {
        if (isAgoraTokenSucess) {
            handleClickOpen();
            dispatch(setAgoraisAgoraTokenFail());
        }
    }, [isAgoraTokenSucess]);

    const handleClose = () => {
        setOpen(false);
    };

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth='xl'
                open={open}
                disableBackdropClick
                disableEscapeKeyDown
                aria-labelledby="responsive-dialog-title"
            >
                <DialogContent dividers>
                    <div>
                        {agoraToken !== null &&
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="VideoCall" />} onReset={() => { }}>
                                <VideoCall dialogClose={handleClose} isDialog={open} appId={appId}
                                    channel={selectedData.callID.toString()}
                                    token={agoraToken} uid={uid} selectedCallData={selectedData} user={user} />
                            </ErrorBoundary>
                        }
                    </div>
                </DialogContent>
                <DialogActions>
                </DialogActions>
            </Dialog>
        </div>
    );
});

export default VideoCallDialog;