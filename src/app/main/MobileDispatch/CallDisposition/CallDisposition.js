import React, { forwardRef, useState, useRef, useImperativeHandle } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { useTranslation } from "react-i18next";
import { ErrorBoundary } from "react-error-boundary";
import TrafficStopDisposition from '../../components/TrafficStopDialog/TrafficStopDisposition/TrafficStopDisposition'
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";

const CallDisposition = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');

    const [open, setOpen] = useState(false);
    const [callId, setCallId] = useState(null);

    // Reset the dialog state when it closes
    const handleClose = () => {
        setOpen(false);
        setCallId(null);
    };

    const handleOpen = () => setOpen(true);

    useImperativeHandle(ref, () => ({
        openCallDisposition(callId) {
            setCallId(callId);
            handleOpen();
        },
    }));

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
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="TrafficStopDisposition_MobileDispatch" />} onReset={() => { }}>
                    <TrafficStopDisposition handleClose={handleClose} callID={callId}></TrafficStopDisposition>
                </ErrorBoundary>
            </DialogContent>
            <DialogActions>
                <Button type="submit" autoFocus onClick={handleClose} className="m-4 dialogButtonCls" color="primary" variant="contained">
                    {t('cancel')}
                </Button>
            </DialogActions>
        </Dialog >
    );
});

export default CallDisposition;