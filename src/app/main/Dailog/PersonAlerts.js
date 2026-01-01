import React, { forwardRef, useRef, useImperativeHandle, useEffect } from 'react';
import { useDispatch, useSelector } from "react-redux";
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useTranslation } from 'react-i18next';
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import { clearPersonDetails, setPersonAlerts } from '../store/personSlice';
import { Box } from '@mui/system';
import { Backdrop, Paper, Typography } from '@mui/material';
import FuseLoading from '@fuse/core/FuseLoading';
import { makeStyles } from '@mui/styles';

const useStyles = makeStyles((theme) => ({
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}))

const PersonAlerts = forwardRef((props, ref) => {
    const classes = useStyles(props);
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [open, setOpen] = React.useState(false);
    const [loading, setLoading] = React.useState(false);

    const isloading = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.isloading);
    const personLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.personLoader);
    const personAlerts = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.personAlerts);

    const handleClickOpen = () => {
        setOpen(true);
    };

    useEffect(() => {
        if (personLoader) {
            setLoading(personLoader);
        } else {
            setLoading(isloading);
        }
    }, [personLoader, isloading]);

    useImperativeHandle(ref, () => ({
        openPersonAlerts() {
            handleClickOpen()
        }
    }))

    const handleClose = () => {
        setOpen(false);
        dispatch(setPersonAlerts(null));
        if (props.isLocalSearch) {
            dispatch(clearPersonDetails());
        }
    };

    const renderValue = (key, value, level) => {
        const paddingLeft = level * 16;

        if (Array.isArray(value)) {
            return (
                <Box key={key} sx={{ pl: paddingLeft, mb: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold">{key?.toUpperCase()}:</Typography>
                    {value.length === 0 ? (
                        <Typography variant="body2" sx={{ pl: 2 }}>No Data available</Typography>
                    ) : (
                        value.map((item, index) => (
                            <Paper key={index} sx={{ p: 2, my: 1, backgroundColor: "#f9f9f9" }}>
                                {typeof item === 'object'
                                    ? renderObject(item, level + 1)
                                    : <Typography variant="body2">{item}</Typography>}
                            </Paper>
                        ))
                    )}
                </Box>
            );
        } else if (typeof value === 'object' && value !== null) {
            return (
                <Box key={key} sx={{ pl: paddingLeft, mb: 1 }}>
                    <Typography variant="subtitle2" fontWeight="bold">{key}:</Typography>
                    <Box sx={{ pl: 2 }}>{renderObject(value, level + 1)}</Box>
                </Box>
            );
        } else {
            return (
                <Box key={key} sx={{ display: 'flex', pl: paddingLeft, mb: 0.5 }}>
                    <Typography variant="body2" fontWeight="bold" sx={{ mr: 1 }}>{key}:</Typography>
                    <Typography variant="body2">{value !== "" ? value.toString() : "-"}</Typography>
                </Box>
            );
        }
    };

    const renderObject = (obj, level) => {
        return Object.entries(obj).map(([key, value]) => renderValue(key, value, level));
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
                <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                    <div>
                        {t("personAlert")}
                    </div>
                    <div style={{ display: "flex" }}>
                        <div>
                            <IconButton
                                onClick={handleClose}
                                aria-label="show more"
                            >
                                <Icon>close</Icon>
                            </IconButton>
                        </div>
                    </div>
                </DialogTitle>
                <DialogContent dividers>
                    <Backdrop className={classes.backdrop} open={loading}>
                        <FuseLoading variant="determinate" />
                    </Backdrop>
                    {!personAlerts || Object.keys(personAlerts).length === 0 ? (
                        <Typography>No Alerts Found</Typography>
                    ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {renderObject(personAlerts)}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button
                        autoFocus
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                    >
                        {t("close")}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
});

export default PersonAlerts;