import Tooltip from '@mui/material/Tooltip';
import clsx from 'clsx';
import IconButton from '@mui/material/IconButton';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import OnDutySetting from 'src/app/main/Dailog/OnDutySetting';
import CircularProgressLoader from 'src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader';
import { GetOnDutyLists, PutOffDuty, setOnDutyListSuccess } from 'src/app/main/store/dispatchCallSlice';
import ConfirmationDialog from './ConfirmationDialog';
import { useTranslation } from 'react-i18next';

const OnDutyButton = (props) => {
    const dispatch = useDispatch();
    const OnDutySettingRef = useRef();
    const user = useSelector(({ auth }) => auth.user);
    const isloading = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.isloading);
    const OnDutyListSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.OnDutyListSuccess);
    const { t } = useTranslation('languageConfig');

    const [open, setOpen] = useState(false);
    const [isOndutyButton, setIsOnDutyButton] = useState(false);

    function onDutyOffDutyClick() {
        if (props.DispatchUserCurrentStatus.onDuty) {
            if (props.DispatchUserCurrentStatus.callAssigned) {
                setOpen(true);
            }
            else {
                dispatch(PutOffDuty(false, user))
            }
        }
        else {
            setIsOnDutyButton(true);
            dispatch(GetOnDutyLists())
        }
    }

    useEffect(() => {
        if (OnDutyListSuccess && isOndutyButton) {
            OnDutySettingRef.current.openOnDutySetting(props.DispatchUserCurrentStatus, "", false)
            dispatch(setOnDutyListSuccess(false));
            setIsOnDutyButton(false)
        }
    }, [OnDutyListSuccess, isOndutyButton])

    const passOnDutyChildData = (value, status) => {
    }

    const handleClose = (value) => {
        if (value === true) {
            dispatch(PutOffDuty(false, user))
        }
        setOpen(false);
    }

    return (
        <>
            {isloading === true && <CircularProgressLoader loading={isloading} />}
            <Tooltip title={t("onOffDuty")} placement="bottom">
                <IconButton
                    onClick={onDutyOffDutyClick}
                    className={clsx('w-40 h-40', props.className)}
                    size="large"
                >
                    <FuseSvgIcon color={props.DispatchUserCurrentStatus.onDuty === true ? "green" : "red"}>material-outline:settings_power</FuseSvgIcon>
                </IconButton>
            </Tooltip>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="OnDutySetting" />} onReset={() => { }}>
                <OnDutySetting ref={OnDutySettingRef} passChildData={passOnDutyChildData} />
            </ErrorBoundary>
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog" />} onReset={() => { }}>
                <ConfirmationDialog
                    id="ringtone-menu"
                    keepMounted
                    open={open}
                    text={"You are currently in active on a current dispatch call, do you want to clear/remove yourself from Call?"}
                    onClose={handleClose}
                >
                </ConfirmationDialog>
            </ErrorBoundary>
        </>
    );
};

export default OnDutyButton;
