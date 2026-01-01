import React, { forwardRef, useRef, useImperativeHandle } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from '@mui/material/Grid';
import { useTranslation } from 'react-i18next';
import FormControl from "@mui/material/FormControl";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import InputLabel from '@mui/material/InputLabel';
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import { PostNonCallStatus, getNonCallStatus, updateNonCallStatus } from '../store/dispatchCallSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { TextField } from '@mui/material';
import { showMessage } from 'app/store/fuse/messageSlice';
import { isEmptyOrNull } from '../utils/utils';
import moment from 'moment';

const StatusChangeDialog = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);
    const [open, setOpen] = React.useState(false);
    const [statusValue, setStatusValue] = React.useState('');
    const [isAddressShow, setAddressShow] = React.useState(false);
    const [isAddressRequired, setAddressRequired] = React.useState(false);
    const [address, setAddress] = React.useState("");
    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
    });

    const nonCallStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.nonCallStatus);

    const handleClickOpen = () => {
        dispatch(getNonCallStatus());
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openStatusChange(data) {
            handleClickOpen()
            if (data.nonCallStatus !== -1) {
                const filterData = nonCallStatus.filter(x => x.mUnitStatusID === data.nonCallStatus)
                if (filterData[0].mLocationRequirement === 0) {
                    setAddressShow(false)
                }
                else if (filterData[0].mLocationRequirement === 1) {
                    setAddressShow(true)
                }
                else if (filterData[0].mLocationRequirement === 2) {
                    setAddressShow(true)
                    setAddressRequired(true)
                }
            }
            else {
                setAddressShow(false)
            }
            setStatusValue(data.nonCallStatus)
        }
    }))

    const handleClose = () => {
        setOpen(false);
        clear();
    };

    const formRef = useRef(null);

    const handleAddressChange = (event) => {
        setAddress(event.target.value)
    }

    const handleStatusChange = (event) => {
        setStatusValue(event.target.value)
        const data = nonCallStatus.filter(x => x.mUnitStatusID === event.target.value)
        if (data[0].mLocationRequirement === 0) {
            setAddressShow(false)
        }
        else if (data[0].mLocationRequirement === 1) {
            setAddressShow(true)
        }
        else if (data[0].mLocationRequirement === 2) {
            setAddressShow(true)
            setAddressRequired(true)
        }
    };

    function onSubmit(model) {
        if (isAddressRequired) {
            if (isEmptyOrNull(address)) {
                return dispatch(showMessage({
                    message: `You must enter the location Address.`, autoHideDuration: 3000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'center'
                    },
                    variant: 'warning',
                }));
            }
        }
        if (statusValue !== 0 && statusValue !== "0" && statusValue !== "") {
            let status = {
                "statusID": statusValue,
                "statusDateTime": `${moment().format('MM-DD-YYYY')} ${new Date().getHours()}:${new Date().getMinutes()}:${new Date().getSeconds()}`,
                "notes": model.notes,
                "addressStyle": 1,
                "latitude": 0,
                "longitude": 0,
                "AddressFreeForm": address
            }
            const data = nonCallStatus.filter(x => x.mUnitStatusID === statusValue);
            dispatch(PostNonCallStatus(status, user, data[0].mName));
            handleClose();
        }
        else {
            dispatch(showMessage({
                message: `You must select the Non Call Status.`, autoHideDuration: 1500,
                anchorOrigin: {
                    vertical: 'top',
                    horizontal: 'right'
                },
                variant: 'warning',
            }));
        }
    }

    function clear() {
        reset({
            notes: "",
        });
        setAddress("")
        setStatusValue('');
        setAddressRequired(false);
        setAddressShow(false);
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
                <IconButton onClick={handleClose} aria-label="show more" className="closeButton">
                    <Icon>close</Icon>
                </IconButton>
                <DialogTitle id="responsive-dialog-title">{t('statusChange')}</DialogTitle>
                <DialogContent dividers>
                    <form
                        ref={formRef}
                        // className="flex flex-col justify-center w-full"
                        autoComplete="off"
                        onSubmit={handleSubmit(onSubmit)}
                    >
                        <Grid container spacing={1} className="mb-4 mt-4">
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <FormControl className="mt-8 w-full" >
                                    <InputLabel id="demo-simple-select-label">{t('nonCallStatus')}</InputLabel>
                                    <Select
                                        labelId="demo-simple-select-label"
                                        id="demo-simple-select"
                                        value={statusValue}
                                        color="action"
                                        label={t('nonCallStatus')}
                                        onChange={handleStatusChange}
                                        inputProps={{ 'aria-label': 'Without label' }}
                                    >
                                        {nonCallStatus.map((element) => (
                                            <MenuItem key={element.mUnitStatusID} value={element.mUnitStatusID}>{element.mName}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Controller
                                    type="text"
                                    name="notes"
                                    value={address}
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            label={t('narrative')}
                                            type="text"
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>

                            {isAddressShow === true &&
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                    <TextField
                                        id="outlined-multiline-flexible"
                                        label={t('LOCATION')}
                                        multiline
                                        value={address}
                                        onChange={handleAddressChange}
                                        rows={4}
                                        inputProps={{
                                            maxLength: 300
                                        }}
                                        helperText="Maximum 300 characters allowed."
                                    />
                                </Grid>
                            }

                        </Grid>
                        <DialogActions>
                            <Button type="submit" color="primary" autoFocus variant="contained">
                                {t('SAVE')}
                            </Button>
                            <Button autoFocus onClick={handleClose} color="primary" variant="contained">
                                {t('CANCEL')}
                            </Button>
                        </DialogActions>
                    </form>
                </DialogContent>

            </Dialog>
        </div>
    );
});
export default StatusChangeDialog;








