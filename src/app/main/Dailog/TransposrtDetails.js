import React, { forwardRef, useRef, useImperativeHandle } from 'react';
import { useDispatch, useSelector } from "react-redux";
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Formsy from 'formsy-react';
import Grid from '@mui/material/Grid';
import { useTranslation } from 'react-i18next';
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import TextField from '@mui/material/TextField';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import SelectDropDown from '../SharedComponents/SelectDropDownControl/SelectDropDown';
import { UpdateMobileUnitStatus } from '../store/dispatchCallSlice';
import { showMessage } from 'app/store/fuse/messageSlice';
import { isEmptyOrNull } from '../utils/utils';
import moment from 'moment';
import CommonAutoComplete, { handleKeyDown } from '../SharedComponents/CommonAutoComplete/CommonAutoComplete';

const TransportDetails = forwardRef((props, ref) => {

    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = React.useState(false);
    const [data, setData] = React.useState(false);
    const [mileage, setMileage] = React.useState();
    const [transportID, settransportID] = React.useState(null);

    const lstDispatchTransportTo = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.lstDispatchTransportTo);
    const user = useSelector(({ auth }) => auth.user);

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openTransportingStatusChange(callID, status, userID) {
            handleClickOpen()
            setData({ callId: callID, status: status, userid: userID })
            if (status === "Transport Destination") {
                let data = lstDispatchTransportTo.filter(x => x.transportDescription === localStorage.getItem("transportDest"))
                if (data.length > 0) {
                    settransportID(data[0])
                }
                else {
                    settransportID(null)
                }

            }
            else {
                settransportID(null)
            }
        }
    }))

    const handleClose = () => {
        setOpen(false);
        setMileage()
        settransportID(null)
    };

    const formRef = useRef(null);

    const handleChange = (event) => {
        setMileage(event.target.value)
    };

    const mileageRegex = /^\d{1,6}\.\d$/;

    function validateMileage(mileage) {
        return mileageRegex.test(mileage);
    }

    const saveClick = () => {
        if (transportID === null || transportID === 0) {
            return ShowMessage("Please select a destination for this transport.")
        }
        if (isEmptyOrNull(mileage)) {
            return ShowMessage("Please enter the mileage.")
        }
        if (transportID && validateMileage(mileage)) {
            if (data.status === "Transport Destination") {
                if (parseFloat(localStorage.getItem("transportBegin")) < parseFloat(mileage)) {
                    updateCallStatus()
                    handleClose();
                }
                else {
                    ShowMessage("Mileage must to be larger than the beginning mileage.")
                }
            }
            else {
                updateCallStatus()
                handleClose();
            }
        }
        else {
            ShowMessage("Mileage mask should be upto six digits plus one decimal place.")
        }
    };

    const ShowMessage = (message) => {
        dispatch(showMessage({
            message: message, autoHideDuration: 5000,
            anchorOrigin: {
                vertical: 'top',
                horizontal: 'center'
            },
            variant: 'warning',
        }));
    }

    const updateCallStatus = async () => {
        let status = {
            CallID: data.callId,
            UserID: data.userid,
            DestinationID: isEmptyOrNull(transportID) ? null : transportID?.transportID,
            Mileage: mileage,
            Time: `${moment().format('MM-DD-YYYY')} ${new Date().getHours()}:${new Date().getMinutes()}:${new Date().getSeconds()}`,
            CallUnitID: localStorage.getItem("callUnitID"),
            Status: data.status
        }
        dispatch(UpdateMobileUnitStatus(status, user));
    }

    const handleChangeTranportDestination = (value, newValue) => {
        if(newValue) {
            settransportID(newValue);
        }
    }

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth='md'
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <div>
                    <IconButton
                        onClick={handleClose}
                        aria-label="show more"
                        className='flex justify-end mr-14 ml-[94%] float-right'
                        style={{ color: "black" }}
                    >
                        <Icon>close</Icon>
                    </IconButton>
                    <DialogTitle id="responsive-dialog-title">{t('transportingDetails')}</DialogTitle>
                </div>
                <DialogContent dividers>
                    <Formsy
                        ref={formRef}
                    >
                        <Grid container spacing={1}>
                            {data.status === "Transport Destination" &&
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-8">
                                    <span className='font-bold'>{t("StartMileage")}: {parseFloat(localStorage.getItem("transportBegin"))} </span>
                                </Grid>
                            }
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Destination" />} onReset={() => { }}>
                                    <CommonAutoComplete
                                        parentCallback={handleChangeTranportDestination}
                                        options={lstDispatchTransportTo || []}
                                        value={transportID}
                                        fieldName={t('destination')}
                                        optionLabel={"transportDescription"}
                                        onKeyDown={handleKeyDown}
                                        disabled={data?.status === "Transport Destination" ? true : false}
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-8">
                                <TextField
                                    id="outlined-number"
                                    type="number"
                                    // label="Mileage"
                                    label={t("mileage")}
                                    value={mileage}
                                    onChange={handleChange}
                                />
                            </Grid>

                        </Grid>
                    </Formsy>
                </DialogContent>
                <DialogActions>
                    <Button onClick={saveClick} color="primary" autoFocus variant="contained">
                        {t('ok')}
                    </Button>
                    <Button onClick={handleClose} color="primary" autoFocus variant="contained">
                        {t('cancel')}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});
export default TransportDetails;