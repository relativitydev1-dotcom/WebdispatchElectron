import React, { forwardRef, useRef, useImperativeHandle, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useTranslation } from 'react-i18next';
import Typography from "@mui/material/Typography";
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import HistoryToggleOffIcon from '@mui/icons-material/HistoryToggleOff';
import Badge from '@mui/material/Badge';
import useSound from 'use-sound';
import { changeAlertData, ClearCallAlertData, initialData, RemoveCallAlertData, updateAlertLogs } from '../store/dispatchCallAlertsSlice';
import moment from "moment";
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';

const fw_8 = {
    fontWeight: '500',
    fontSize: '17px'
};

const fw_80 = {
    fontWeight: '800',
    fontSize: '24px'
}

const fw_800 = {
    fontWeight: '800',
    fontSize: '32px',
    color: "white"
}

const CallAlert = forwardRef((props, ref) => {
    const dispatch = useDispatch();
    const navbarTheme = useSelector(selectNavbarTheme);
    const { t } = useTranslation('languageConfig');
    const CallAlertData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCallAlerts.CallAlertData);
    // Sound management improvements
    const [soundUrl, setSoundUrl] = React.useState(() => localStorage.getItem('alertAudioFileUrl'));
    const [isPlaying, setIsPlaying] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    // Enhanced sound hook with more control
    const [play, { stop, sound }] = useSound(soundUrl || '', {
        loop: true,
        volume: 0.5,
        onplay: () => setIsPlaying(true),
        onpause: () => setIsPlaying(false),
        onend: () => setIsPlaying(false)
    });

    // Manage sound playback more robustly
    const startSound = useCallback(() => {
        if (!isPlaying && soundUrl) {
            play();
        }
    }, [play, isPlaying, soundUrl]);

    const stopSound = useCallback(() => {
        if (isPlaying) {
            stop();
            setIsPlaying(false);
        }
    }, [stop, isPlaying]);

    // Reset sound when component unmounts or alert data changes
    useEffect(() => {
        // Stop sound if no alerts
        if (CallAlertData.length === 0) {
            stopSound();
        }

        // Update sound URL if changed in localStorage
        const currentSoundUrl = localStorage.getItem('alertAudioFileUrl');
        if (currentSoundUrl !== soundUrl) {
            setSoundUrl(currentSoundUrl);
        }
    }, [CallAlertData, soundUrl, stopSound]);

    const handleClickOpen1 = () => {
        setOpen(true);
        if (CallAlertData) {
            const body = {
                object: CallAlertData[0],
                success: true,
                error: null,
                eventType: "AlertDisplayed",
            }
            dispatch(updateAlertLogs(body));
        }
        startSound();
    };

    // Imperative handle for external sound control

    useImperativeHandle(ref, () => ({
        handleClickOpen(data) {
            localStorage.setItem("isAlertDialog", true);
            handleClickOpen1()
        }
    }))

    const handleClose = () => {
        stopSound();
        dispatch(ClearCallAlertData());
    };

    useEffect(() => {
        if (CallAlertData.length === 0) {
            setOpen(false);
            stopSound();
            localStorage.setItem("isAlertDialog", false);
        }
    }, [CallAlertData]);

    const AvailableClick = (callid) => {
        dispatch(RemoveCallAlertData(callid))
        const body = {
            object: CallAlertData[0],
            success: true,
            error: null,
            eventType: "AlertAccepted",
        }
        dispatch(updateAlertLogs(body));
    };

    const UnAvailableClick = (callid) => {
        const body = {
            object: CallAlertData[0],
            success: true,
            error: null,
            eventType: "AlertRejected",
        }
        dispatch(updateAlertLogs(body));
    };

    return (
        <div >
            <Dialog
                fullWidth={true}
                maxWidth='md'
                open={open}
                // onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <div className='flex flex-row justify-between pr-16'>
                    <div className='flex flex-row'>
                        <DialogTitle id="responsive-dialog-title">{t('INCOMINGCALL')}</DialogTitle>
                        <div style={{ alignItems: "center", display: "flex" }}>
                            <Badge badgeContent={CallAlertData.length == 0 ? "0" : CallAlertData.length} color="primary">
                                <HistoryToggleOffIcon color="primary" />
                            </Badge>
                        </div>
                    </div>
                    <IconButton
                        onClick={handleClose}
                        aria-label="show more"
                    >
                        <Icon>close</Icon>
                    </IconButton>
                </div>
                <DialogContent style={{ backgroundColor: navbarTheme.palette.primary.main }} dividers>
                    <div className="text-center w-full">
                        <Typography style={fw_800} className="leading-tight">
                            {t('INCOMINGCALL')}
                        </Typography>
                    </div>

                    {CallAlertData.length > 0 && CallAlertData.map((value, index) => (
                        <Card className="m-24">
                            <div className="text-center w-full">
                                <Typography variant="h5" style={{ color: "red", paddingTop: "3%" }} className="leading-tight pb-16">
                                    {(() => {
                                        if (value?.callCategory?.toLowerCase() === "fire") {
                                            return <Typography style={fw_8} className="leading-tight">🔥 Fire Alert 🔥</Typography>;
                                        } else if (value.callCategory === "medical") {
                                            return <Typography style={fw_8} className="leading-tight">🚑 EMS Alert 🚑</Typography>;
                                        } else {
                                            return <Typography style={fw_8} className="leading-tight">🛠️ Call for Service 🛠️</Typography>;
                                        }
                                    })()}
                                </Typography>
                            </div>
                            <CardContent style={{ padding: "20px" }}>
                                <div className="mb-20">
                                    <Typography style={fw_80} className="leading-tight">{moment(new Date(value.time)).format("MM/DD/YYYY, HH:mm:ss")}-{value.callType}</Typography>
                                </div>
                                <div className="mb-20">
                                    <Typography style={fw_8} className="leading-tight">{value.callLocation}</Typography>
                                </div>
                            </CardContent>
                            <div style={{ justifyContent: "center" }} className='flex flex-row w-full m-16'>
                                <Button style={{ fontSize: "15px", padding: "20px" }} color="secondary" onClick={() => AvailableClick(value.callId)} autoFocus variant="contained">
                                    {t('AVAILABLE')}
                                </Button>
                                <Button style={{ fontSize: "15px", padding: "20px" }} className='ml-8' onClick={() => UnAvailableClick(value.callId)} color="primary" autoFocus variant="contained">
                                    {t('UNAVAILABLE')}
                                </Button>
                            </div>

                        </Card>
                    ))}
                </DialogContent>
            </Dialog>
        </div>
    );
});
export default CallAlert;