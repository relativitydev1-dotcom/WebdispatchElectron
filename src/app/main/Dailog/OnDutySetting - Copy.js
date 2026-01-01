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
import { Autocomplete, TextField } from '@mui/material';
import { makeStyles } from "@mui/styles";
import { isUndefinedOrNull } from '../utils/utils';



const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    listbox: {
        maxHeight: 80,
        overflowY: 'auto',
    },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
    paperHeight: {
        maxHeight: 500, // Set the maximum height for the dropdown
        zIndex: 1300,   // Set a high z-index to appear above other elements
    },

}));

const OnDutySetting = forwardRef((props, ref) => {
    const classes = useStyles();
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');

    const [open, setOpen] = React.useState(false);
    const [fromCallFlag, setFromCallFlag] = React.useState(false);
    const [isTrafficCall, setIsTrafficCall] = React.useState(false);
    const [jobID, setJobID] = React.useState(null);
    const [status, setStatus] = React.useState();
    const [unitId, setUnitID] = React.useState(null);

    const user = useSelector(({ auth }) => auth.user);
    const OnDutyList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.OnDutyList);
    const isloading = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.isloading);
    const PutOnDutySuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.PutOnDutySuccess);
    const unitList = OnDutyList === null ? [] :
        (OnDutyList.listUnitNames.length > 0 ? OnDutyList.listUnitNames.filter(unit => unit.unitName !== "").sort((a, b) => a.unitName.localeCompare(b.unitName)) : []);

    useEffect(() => {
        if (OnDutyList !== null) {
            let unitID = null;
            if (OnDutyList !== null) {
                if (OnDutyList.persUnitModel.ownedUnitID !== 0) {
                    unitID = OnDutyList.persUnitModel;
                }
            }
            setUnitID(unitID);
        }
    }, [OnDutyList]);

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
            unitID: isUndefinedOrNull(unitId.unitID) ? unitId.ownedUnitID : unitId.unitID,
            shiftJobID: isUndefinedOrNull(jobID) ? null : jobID.jobID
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

    const handleChangUnitName = (event, value) => {
        setUnitID(value)
    }

    const handleChangShiftJob = (event, value) => {
        setJobID(value)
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
                        <Grid container spacing={1} className="pb-25">
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-10">
                                {/* <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_UnitName" />} onReset={() => { }}>
                                    <SelectDropDown
                                        value="unitID"
                                        label="unitName"
                                        inputLable={t("UnitName")}
                                        data={
                                            OnDutyList === null ? [] :
                                                (OnDutyList.listUnitNames.length > 0 ? OnDutyList.listUnitNames.filter(unit => unit.unitName !== "").sort((a, b) => a.unitName.localeCompare(b.unitName)) : [])
                                        }
                                        parentHandleChange={handleChangUnitName}
                                        defaultValue={unitId}
                                        status={""}
                                    />
                                </ErrorBoundary> */}
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_UnitName" />} onReset={() => { }}>
                                    <Autocomplete
                                        disablePortal
                                        id="combo-box-demo"
                                        value={unitId}
                                        onChange={handleChangUnitName}
                                        options={unitList}
                                        classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                        getOptionLabel={(option) => option.unitName}
                                        onKeyDown={(event) => {
                                            // Only handle Tab key specifically
                                            if (event.key === 'Tab') {
                                                const listboxNode = document.querySelector('[role="listbox"]');

                                                // Ensure the dropdown is open and get the active option
                                                if (listboxNode) {
                                                    const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');

                                                    if (activeOption) {
                                                        // Find the selected option
                                                        const selectedItem = unitList.find(option =>
                                                            option.unitName === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                        );

                                                        if (selectedItem) {
                                                            // Trigger selection
                                                            handleChangUnitName(null, selectedItem);
                                                        }
                                                    }
                                                }
                                                // Allow the default behavior (move to the next input field)
                                            }
                                        }}
                                        renderInput={(params) =>
                                            <TextField {...params} label={t("UnitName")}
                                                InputProps={{
                                                    ...params.InputProps,
                                                    disableUnderline: true, // Optionally customize the input's underline
                                                }}
                                            />
                                        }
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-10">
                                {/* <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_ShiftJob" />} onReset={() => { }}>
                                    <SelectDropDown
                                        value="jobID"
                                        label="jobName"
                                        inputLable={t("ShiftJob")}
                                        data={OnDutyList === null ? [] : OnDutyList.listShiftJobs}
                                        parentHandleChange={handleChangShiftJob}
                                        defaultValue={jobID}
                                        status={""}
                                    />
                                </ErrorBoundary> */}
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_ShiftJob" />} onReset={() => { }}>
                                    <Autocomplete
                                        disablePortal
                                        id="combo-box-demo"
                                        value={jobID}
                                        onChange={handleChangShiftJob}
                                        options={OnDutyList === null ? [] : OnDutyList.listShiftJobs}
                                        classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                        getOptionLabel={(option) => option.jobName}
                                        onKeyDown={(event) => {
                                            // Only handle Tab key specifically
                                            if (event.key === 'Tab') {
                                                const listboxNode = document.querySelector('[role="listbox"]');

                                                // Ensure the dropdown is open and get the active option
                                                if (listboxNode) {
                                                    const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');

                                                    if (activeOption) {
                                                        // Find the selected option
                                                        const selectedItem = OnDutyList.listShiftJobs.find(option =>
                                                            option.jobName === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                        );

                                                        if (selectedItem) {
                                                            // Trigger selection
                                                            handleChangShiftJob(null, selectedItem);
                                                        }
                                                    }
                                                }
                                                // Allow the default behavior (move to the next input field)
                                            }
                                        }}
                                        renderInput={(params) =>
                                            <TextField {...params} label={t("ShiftJob")}
                                                InputProps={{
                                                    ...params.InputProps,
                                                    disableUnderline: true, // Optionally customize the input's underline
                                                }}
                                            />
                                        }
                                    />
                                </ErrorBoundary>
                            </Grid>
                        </Grid>
                    </Formsy>
                </DialogContent>
                <DialogActions>
                    <Button onClick={saveClick} color="primary" style={{ width: '50px' }} autoFocus variant="contained">
                        {t('Ok')}
                    </Button>
                    <Button onClick={handleClose} color="primary" style={{ width: '70px' }} autoFocus variant="contained">
                        {t('CANCEL')}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});
export default OnDutySetting;