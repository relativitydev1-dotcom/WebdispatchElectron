import React, { forwardRef, useRef, useImperativeHandle, useEffect } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import SelectDropDown from '../SharedComponents/SelectDropDownControl/SelectDropDown';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import { Controller, useForm } from 'react-hook-form';

const defaultValues = {
    unit: '',
    officer: '',
    from: '',
    startMileage: '',
    endMileage: '',
    lastName: '',
    firstName: '',
    middleName: '',
};

const AddTransportCall = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const [transportID, settransportID] = React.useState(null);
    const lstDispatchTransportTo = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.lstDispatchTransportTo);
    const formRef = useRef(null);
    const inputRef = useRef(null);
    const DispatchUserCurrentStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserCurrentStatus);
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        defaultValues
    });

    const ClearAll = () => {
        settransportID(null);
        setValue("unit", "");
        setValue("officer", "");
        setValue("from", "");
        setValue("startMileage", "");
        setValue("endMileage", "");
        setValue("lastName", "");
        setValue("firstName", "");
        setValue("middleName", "");
    }

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openTransportCall() {
            handleClickOpen();
            setValue("unit", DispatchUserCurrentStatus.unitID);
            setValue("officer", currentRPSUserDetails.RPSName);
        }
    }))

    const handleClose = () => {
        ClearAll();
        setOpen(false);
    };

    const onSubmit = (model) => {
        const transport = {
            transportID: transportID,
            unit: model.unit,
            officer: model.officer,
            from: model.from,
            startMileage: model.startMileage,
            endMileage: model.endMileage,
            lastName: model.lastName,
            firstName: model.firstName,
            middleName: model.middleName,
        }
        handleClose();
    };

    const handleChangeTranportDestination = (value) => {
        settransportID(value);
    }

    useEffect(() => {
            if (open) {
                setTimeout(() => {
                    if (inputRef.current) {
                        inputRef.current.focus();
                    }
                }, 200);
            }
        }, [open, inputRef]);

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth='md'
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
                disableEnforceFocus
            >
                <IconButton
                    onClick={handleClose}
                    aria-label="show more"
                    className='flex justify-end mr-15 ml-[96%]'
                >
                    <Icon>close</Icon>
                </IconButton>
                <DialogTitle id="responsive-dialog-title">{t('transportCall')}</DialogTitle>
                <DialogContent dividers>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        ref={formRef}
                        autoSave={false}
                        autoComplete={false}
                    >
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="unit"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("unit")}
                                            variant="outlined"
                                            inputRef={inputRef}
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="officer"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("officer")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="from"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("from")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} className="pb-8">
                                <Controller
                                    name="startMileage"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="number"
                                            label={t("startingMileage")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} className="pb-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Destination" />} onReset={() => { }}>
                                    <SelectDropDown
                                        value="transportID"
                                        label="transportDescription"
                                        inputLable={t("destination")}
                                        data={lstDispatchTransportTo}
                                        parentHandleChange={handleChangeTranportDestination}
                                        defaultValue={transportID}
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} className="pb-8">
                                <Controller
                                    name="endMileage"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="number"
                                            label={t("endingMileage")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <label className="headingCss">{t("transporting")}</label>
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="lastName"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("lastName")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="firstName"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("firstName")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="middleName"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("middleName")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </form>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} color="primary" autoFocus variant="contained">
                        {t('save')}
                    </Button>
                    <Button autoFocus onClick={handleClose} color="primary" variant="contained">
                        {t('cancel')}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});
export default AddTransportCall;