import React, { forwardRef, useRef, useImperativeHandle, useEffect } from 'react';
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
import { changeAlertData, initialData } from '../store/dispatchCallAlertsSlice';
import dispatchCall from '../../../DispatchAlertCall.json'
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


const Alert = forwardRef((props, ref) => {
    const user = useSelector(({ auth }) => auth.user.data);
    const navbarTheme = useSelector(selectNavbarTheme);
    const alertData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCallAlerts.alertData);
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const [data, setData] = React.useState('00:00:00:00');
    //let boopSfx = user.AlertSoundUrl !== null || user.AlertSoundUrl !== undefined ? user.AlertSoundUrl : ""
    let boopSfx = "https://relativity-live.s3.us-east-2.amazonaws.com/Settings/Notification.mp3"

    const [alertSoundPlay, { stop }] = useSound(boopSfx, { loop: true });

    const handleClickOpen1 = () => {
        setOpen(true);
        alertSoundPlay();
        localStorage.setItem("isAlertDialog", true);
    };

    useImperativeHandle(ref, () => ({
        handleClickOpen() {
            handleClickOpen1()
        }
    }))

    const handleClose = () => {
        stop();
        setOpen(false);
        localStorage.setItem("isAlertDialog", false);
        dispatch(initialData(dispatchCall))

    };

    const formRef = useRef(null);

    // Define the call date
    const callDate = new Date("Fri Aug 04 2023 15:40:03 GMT+0530 (India Standard Time)");
    // Display the live time difference as a timer in console log
    function updateTimer() {
        const currentDate = new Date();
        const timeDifference = currentDate - callDate;

        if (timeDifference <= 0) {
            // console.log("Timer expired.");
            return;
        }

        const seconds = Math.floor(timeDifference / 1000) % 60;
        const minutes = Math.floor(timeDifference / (1000 * 60)) % 60;
        const hours = Math.floor(timeDifference / (1000 * 60 * 60)) % 24;
        const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));

        const formattedTimer = `${days.toString().padStart(2, '0')}:${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        setData(formattedTimer)
    }

    useEffect(() => {
        updateTimer();
        const timerInterval = setInterval(updateTimer, 1000);

        return () => {
            clearInterval(timerInterval);
        };
    }, []);

    useEffect(() => {
        if (alertData.length == 0) {
            setOpen(false);
            stop();
            localStorage.setItem("isAlertDialog", false);

            //dispatch(initialData([]))
            handleClose()
        }
    }, [alertData]);


    const Acknowledge = (event) => {
        dispatch(changeAlertData(event));
    };

    const EnRoute = (event) => {
        dispatch(changeAlertData(event));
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
                            <Badge badgeContent={alertData.length == 0 ? "0" : alertData.length} color="primary">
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
                    {alertData.length > 0 &&
                        <Card className="m-24">
                            <div className="text-center w-full">
                                <Typography variant="h5" style={{ color: "red", paddingTop: "3%" }} className="leading-tight pb-16">
                                    {data}
                                </Typography>
                            </div>
                            <CardContent style={{ padding: "20px" }}>
                                <div className="mb-20">
                                    <Typography style={fw_80} className="leading-tight">{alertData[0].CallType}</Typography>
                                </div>
                                <div className="mb-20">
                                    <Typography style={fw_8} className="leading-tight">{alertData[0].StreetAddress} {alertData[0].City}, {alertData[0].State}</Typography>
                                </div>
                                <div className="mb-20">
                                    <Typography style={fw_8} className="leading-tight">UNITS - {alertData[0].UnitList}</Typography>
                                </div>
                                <div className="mb-20">
                                    <Typography style={fw_8} className="leading-tight">{moment(new Date(alertData[0].CallDateTime)).format("MM/DD/YYYY, HH:mm:ss")}</Typography>
                                </div>


                            </CardContent>
                            <div style={{ justifyContent: "center" }} className='flex flex-row w-full m-16'>
                                <Button style={{ fontSize: "15px", padding: "20px" }} color="secondary" onClick={() => Acknowledge(alertData[0])} autoFocus variant="contained">
                                    {t('ACKNOWLEDGE')}
                                </Button>
                                <Button style={{ fontSize: "15px", padding: "20px" }} className='ml-8' onClick={() => EnRoute(alertData[0])} color="primary" autoFocus variant="contained">
                                    {t('ENROUTE')}
                                </Button>
                            </div>

                        </Card>
                    }
                </DialogContent>
            </Dialog>
        </div>
    );
});
export default Alert;