import React, { forwardRef, useRef, useImperativeHandle, useEffect } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { Controller, useForm } from 'react-hook-form';
import { TextField } from '@mui/material';
import { showMessage } from "app/store/fuse/messageSlice";
import { isEmptyOrNull } from "../utils/utils";

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
}));

const AddNcicToken = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const classes = useStyles();
    const [open, setOpen] = React.useState(false);
    const dispatch = useDispatch();
    const vehicles = useSelector(
        ({ dispatchCallReducer }) => dispatchCallReducer.vehicle.vehicledata
    );

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        // defaultValues,
        // resolver: yupResolver(schema),
    });

    const { isValid, dirtyFields, errors } = formState;

    const [token, setToken] = React.useState("");



    const ClearAll = () => {
        setToken("");

    };

    const handleClickOpenNcicToken = () => {
        setOpen(true);
        setToken("");
    };

    function ShowErroMessage(message) {
        dispatch(showMessage({
            message: message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
        }));
    }

    const handleClose = () => {
        setOpen(false);
        setToken("");
    };

    const formRef = useRef(null);

    useImperativeHandle(ref, () => ({
        openNcicDialog() {
            ClearAll();
            handleClickOpenNcicToken();
        },
    }));


    const onClick = () => {
        // check token is validate or not
        // pass token with search api
        if (!isEmptyOrNull(token)) {
            props.passToken(token)
            handleClose()
        } else {
            ShowErroMessage("Please  Enter a NCIC Token")
        }
    }

    const handleChange = (event) => {
        setToken(event.target.value)
    }


    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <DialogTitle id="responsive-dialog-title">
                    {t("ncicToken")}
                </DialogTitle>
                <DialogContent dividers>
                    <form ref={formRef}>
                        <Grid container spacing={1}>
                            <Grid container spacing={1} className="mb-4 mt-4">
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                    <Controller
                                        name="ncictoken"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("token")}
                                                value={token}
                                                onChange={handleChange}
                                                variant="outlined"
                                                required
                                            />
                                        )}
                                    />
                                </Grid>
                            </Grid>
                        </Grid>
                    </form>
                </DialogContent>
                <DialogActions>
                    <Button
                        autoFocus
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                    >
                        {t("cancel")}
                    </Button>
                    <Button
                        onClick={onClick}
                        color="primary"
                        autoFocus
                        variant="contained"
                    >
                        {t("ok")}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});

export default AddNcicToken;
