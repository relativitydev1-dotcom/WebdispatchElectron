import React, { forwardRef, useRef, useImperativeHandle, useEffect } from 'react';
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
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import SelectDropDown from '../SharedComponents/SelectDropDownControl/SelectDropDown';
import { GetOnDutyLists, PutOnDutys, PutyOnDutyAndStartTrafficAndSecurityCheckCall } from '../store/dispatchCallSlice';
import { showMessage } from 'app/store/fuse/messageSlice';
import CircularProgressLoader from '../SharedComponents/CircularProgressLoader/CircularProgressLoader';
import CommonAutoComplete, { handleKeyDown } from '../SharedComponents/CommonAutoComplete/CommonAutoComplete';

const OnDutySetting = forwardRef((props, ref) => {

    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = React.useState(false);
    const [fromCallFlag, setFromCallFlag] = React.useState(false);
    const [isTrafficCall, setIsTrafficCall] = React.useState(false);
    const [jobID, setJobID] = React.useState(null);
    const [status, setStatus] = React.useState();
    const user = useSelector(({ auth }) => auth.user);
    const OnDutyList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.OnDutyList);
    const isloading = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.isloading);
    const PutOnDutySuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.PutOnDutySuccess);

    const [unitId, setUnitID] = React.useState(null);

    let OnDutyListOptions = [];
    if (OnDutyList && OnDutyList.listUnitNames?.length > 0) {
        OnDutyListOptions = OnDutyList.listUnitNames.filter(unit => unit.unitName !== "").sort((a, b) => a.unitName.localeCompare(b.unitName));
    } else {
        OnDutyListOptions = [];
    }

    useEffect(() => {
        if (OnDutyList !== null) {
            let unitID = null;
            if (OnDutyList !== null) {
                if (OnDutyList.persUnitModel.ownedUnitID !== 0) {
                    unitID = OnDutyList.persUnitModel;
                }
                else {
                    unitID = null;
                }
            }
            setUnitID(unitID);
        }
    }, [OnDutyList])

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openOnDutySetting(data, status, fromCallFlag, isTrafficCall) {
            setStatus(status);
            setFromCallFlag(fromCallFlag);
            setIsTrafficCall(isTrafficCall);
            handleClickOpen()
        }
    }))

    const handleClose = () => {
        setOpen(false);
        setFromCallFlag(false);
        setIsTrafficCall(false);
        setUnitID(null);
        setJobID(null);
    };

    useEffect(() => {
        handleClose();
    }, [isloading])

    useEffect(() => {
        if (PutOnDutySuccess) {
            props.passChildData(PutOnDutySuccess, status)
        }

    }, [PutOnDutySuccess])
    const formRef = useRef(null);

    const saveClick = () => {
        let data = {
            unitID: unitId.unitID,
            shiftJobID: jobID.jobID
        };
        if (fromCallFlag) {
            dispatch(PutyOnDutyAndStartTrafficAndSecurityCheckCall(data, user, isTrafficCall, unitId));
        } else {
            dispatch(PutOnDutys(data, user))
        }
        handleClose();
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


    const handleChangUnitName = (value, newValue) => {
        if (newValue) {
            setUnitID(newValue);
        } else {
            setUnitID(null);
        }
    }

    const handleChangShiftJob = (value, newValue) => {
        if(newValue) {
            setJobID(newValue);
        } else {
            setJobID(null);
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
                    <DialogTitle id="responsive-dialog-title">{t('putOnDuty')}</DialogTitle>
                </div>
                <DialogContent dividers>
                    {isloading === true && <CircularProgressLoader loading={isloading} />}
                    <Formsy
                        ref={formRef}
                    >
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_UnitName" />} onReset={() => { }}>
                                    <CommonAutoComplete
                                        parentCallback={handleChangUnitName}
                                        options={OnDutyListOptions || []}
                                        value={unitId}
                                        fieldName={t('unitName')}
                                        optionLabel={"unitName"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_ShiftJob" />} onReset={() => { }}>
                                    <CommonAutoComplete
                                        parentCallback={handleChangShiftJob}
                                        options={OnDutyList?.listShiftJobs || []}
                                        value={jobID}
                                        fieldName={t('shiftJob')}
                                        optionLabel={"jobName"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </ErrorBoundary>
                            </Grid>

                        </Grid>
                    </Formsy>
                </DialogContent>
                <DialogActions>
                    <Button onClick={saveClick} color="primary" style={{ width: '50px' }} autoFocus variant="contained">
                        {t('ok')}
                    </Button>
                    <Button onClick={handleClose} color="primary" style={{ width: '70px' }} autoFocus variant="contained">
                        {t('cancel')}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});
export default OnDutySetting;