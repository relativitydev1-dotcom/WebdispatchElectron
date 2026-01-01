import React, { forwardRef, useRef, useImperativeHandle, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import { useTranslation } from "react-i18next";
import Icon from "@mui/material/Icon";
import "./dialogStyle.css";
import { ErrorBoundary } from 'react-error-boundary';
import CallInfo from '../components/CallInfo';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';

const DispatchCallResults = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = React.useState(false);
    const dispatchCallResultData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.dispatchCallResultData);

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openNCICResult1() {
            handleClickOpen();
        },
    }));

    const handleClose = () => {
        setOpen(false);
    };


    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <IconButton
                    onClick={handleClose}
                    aria-label="show more"
                    className="closeButton"
                >
                    <Icon>close</Icon>
                </IconButton>
                <DialogTitle id="responsive-dialog-title">
                    {t("dispatchCalls")}
                </DialogTitle>

                <DialogContent dividers>
                    {dispatchCallResultData && dispatchCallResultData.map(((item, index) => (
                        <div key={index} onClick={() => props.showSelectedCall(item, true)}>
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                                <CallInfo value={item} ></CallInfo>
                            </ErrorBoundary>
                        </div>
                    )))
                    }
                    <DialogActions>
                        <Button
                            autoFocus
                            onClick={handleClose}
                            color="primary"
                            variant="contained"
                        >
                            {t("close")}
                        </Button>
                        <Button
                            onClick={handleClose}
                            type="submit"
                            color="primary"
                            autoFocus
                            variant="contained"
                        >
                            {t("okay")}
                        </Button>
                    </DialogActions>
                </DialogContent>
            </Dialog>
        </div>
    );
});

export default DispatchCallResults;