import React, { forwardRef, useState, useRef, useImperativeHandle } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import TrafficStopDisposition from "../components/TrafficStopDialog/TrafficStopDisposition/TrafficStopDisposition";
import CallDispositionOption from "../Dailog/CallDispositionOption";
import { CloseSecurityCheckCall } from "../store/dispatchCallSlice";
import Loader from "../SharedComponents/Loader/Loader";

const useStyles = makeStyles((theme) => ({
    formControl: {
        margin: theme.spacing(1),
        minWidth: 120,
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    input: {
        display: "none",
    },
}));

const AddCallDisposition = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const classes = useStyles();
    const dispatch = useDispatch();

    const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.loader);

    const [open, setOpen] = useState(false);
    const [saveClick, setSaveClick] = useState(false);
    const [callId, setCallId] = useState(null);
    const [callType, setCallType] = useState(null);

    // Reset the dialog state when it closes
    const handleClose = () => {
        setOpen(false);
        setCallId(null);
        setCallType(null);
        setSaveClick(false);
    };

    const handleOpen = () => setOpen(true);

    useImperativeHandle(ref, () => ({
        openAddCallDisposition(selectedCall) {
            setCallId(selectedCall?.callID || null);
            setCallType(selectedCall?.callType || null);
            setOpen(true);
            handleOpen();
            return new Promise((resolve) => {
                // Open the dialog
                this.setState({ showDialog: true, selectedCall, onSave: () => resolve(true), onCancel: () => resolve(false) });
            });
        },
    }));

    const onEverythingClicked = async () => {
        let data = {
            "CallID": callId,
            "DispEverything10n4": 1,
            "DispOther": 0
        }
        dispatch(CloseSecurityCheckCall(data));
        handleClose();
    }

    const handleSave = () => {
        setSaveClick(true);
    };

    return (
        <Dialog
            fullWidth
            maxWidth="md"
            open={open}
        >
            <DialogTitle id="responsive-dialog-title">
                {t("callDisposition")}
            </DialogTitle>
            <DialogContent dividers>
                <Grid container spacing={2} className="mb-4 mt-4">
                    <ErrorBoundary
                        FallbackComponent={(props) => (
                            <ErrorPage {...props} componentName="CallDispositionOption" />
                        )}
                    >
                        {callType?.toLowerCase() === "traffic stop"
                            ? (<TrafficStopDisposition
                                handleClose={handleClose}
                                callID={callId}
                                aria-labelledby="traffic-stop-disposition"
                            />)
                            : callType?.toLowerCase() === "security check"
                                ?
                                (
                                    <>
                                        <Loader loading={loader} />
                                        <Grid container spacing={1}>
                                            <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                                <Button color="secondary"
                                                    onClick={onEverythingClicked}
                                                    autoFocus
                                                    variant="contained"
                                                    fullWidth
                                                    className="m-4 dialogButtonCls" >
                                                    {t('everything10To4')}
                                                </Button>
                                            </Grid>
                                        </Grid>
                                    </>
                                )
                                : (
                                    <CallDispositionOption saveClick={saveClick} handleClose={handleClose} callID={callId} />
                                )
                        }
                    </ErrorBoundary>
                </Grid>
            </DialogContent>
            <DialogActions>
                {callType?.toLowerCase() !== "traffic stop" && callType?.toLowerCase() !== "security check" &&
                    < Button type="submit" autoFocus onClick={handleSave} className="m-4 dialogButtonCls" color="primary" variant="contained">
                        {t('save')}
                    </Button>
                }
                <Button type="submit" autoFocus onClick={handleClose} className="m-4 dialogButtonCls" color="primary" variant="contained">
                    {t('cancel')}
                </Button>
            </DialogActions>
        </Dialog >
    );
});


export default AddCallDisposition;