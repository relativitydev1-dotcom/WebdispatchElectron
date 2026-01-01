import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState, useCallback, useMemo } from "react";
import "./AddIncidentCommunicationLogs.css";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import Button from "@mui/material/Button";
import { newUserAudit } from "src/app/main/store/userAuditSlice";
import { Controller, useForm } from "react-hook-form";
import Grid from "@mui/material/Grid";
import { getCommunicationLog } from "src/app/main/store/communicationLogsSlice";
import { useParams } from "react-router";
import { TextField, FormControl, InputLabel, Select, MenuItem, } from "@mui/material";
import { UpdateCommunication, saveCommunication } from "src/app/main/store/incidentCommunicationSlice";
import { checkHistory, getHighlightStyle, isEmptyOrNull } from "src/app/main/utils/utils";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import { getNDXData, IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { showMessage } from "app/store/fuse/messageSlice";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";

const AddIncidentCommunicationLogs = forwardRef((props, ref) => {
    const { control, setValue, handleSubmit, } = useForm({
        mode: "onChange",
    });
    const communicationLogsOption = {
        id: 1,
        title: "Custom"
    }
    const { t } = useTranslation("languageConfig");
    const dispatch = useDispatch();
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
    const user = useSelector(({ auth }) => auth.user);
    const [open, setOpen] = React.useState(false);
    const [dialogtitle, setdialogtitle] = React.useState("");
    const [buttonType, setbuttonType] = React.useState("Save");
    const [uniqueID, setUniqueID] = React.useState(null);
    const [editData, setEditData] = React.useState("");
    const [title, settitle] = React.useState("");
    const [customTitle, setCustomTitle] = useState('');
    const [isCustom, setIsCustom] = useState(false);
    const routeParams = useParams();

    const formRef = useRef(null);
    const [isSaveButtonFocused, setIsSaveButtonFocused] = React.useState(false);
    const [isCloseButtonFocused, setIsCloseButtonFocused] = React.useState(false);
    const navbarTheme = useSelector(selectNavbarTheme);
    const backgroundColor = navbarTheme?.palette?.secondary?.main;
    const color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
    const highlightStyle = useMemo(() => getHighlightStyle(backgroundColor, color), [backgroundColor, color]);
    const inputRef = useRef(null);

    const ndxData = useSelector(
        ({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData
    );

    useImperativeHandle(ref, () => ({
        handleClickOpen(dialogtitle, data, type) {
            setEditData(data);
            setdialogtitle(dialogtitle);
            setbuttonType(type === undefined ? "Save" : type);
            handleClickOpen1();
        },
    }));

    useEffect(() => {
        dispatch(getNDXData("communicationlog"));
    }, []);

    useEffect(() => {
        if (editData !== null && editData !== undefined) {
            setControlValue(editData);
        }
    }, [editData]);

    const setControlValue = (data) => {
        const title = ndxData?.communicationlog?.find(x => x.title === data.title);
        settitle(title ?? null);
        setValue("with", data?.with ?? "");
        setValue("notes", data?.notes ?? "");
        setCustomTitle(data?.customTitle)
        setUniqueID(data?.key)
    }

    const ClearAll = () => {
        setValue('with', '');
        setValue('notes', '');
        settitle(null);
        setCustomTitle("");
        setIsCustom(false);
        setEditData(null)
    }

    const ShowErroMessage = (message) => {
        dispatch(showMessage({
            message: message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
        }));
    }

    const onSubmit = (model) => {
        let uniqueId = buttonType === "Save" ? Date.now().toString(36) + Math.random().toString(36).substring(2) : uniqueID;
        const data = {
            incidentId: selectedIncidentCall._id,
            with: model.with,
            title: title == null ? customTitle : title.title,
            notes: model.notes,
            key: uniqueId,
            code: props.code,
            customTitle: customTitle
        }

        //For adding incident audit 
        let incidentHistory = {}

        let newvalue = {
            with: model.with,
            title: title == null ? customTitle : title.title,
            notes: model.notes,
        };

        incidentHistory = {
            incidentId: selectedIncidentCall._id,
            changeFrom: "Communication Add",
            changedBy: user.data.fullName,
            email: user.data.email,
            userId: user.data.id,
            incidentFieldChanged: Object.keys(newvalue),
            incidentOldValue: [],
            incidentCurrentValue: Object.values(newvalue),
            code: props.code,
            action: "add"
        };

        if (buttonType != "Save") {
            if (editData != null || editData != undefined) {
                let oldvalue = {
                    with: editData.with,
                    title: editData.title,
                    notes: editData.notes,
                };

                var incidenthistory = checkHistory(oldvalue, newvalue);
                incidentHistory = {
                    incidentId: selectedIncidentCall._id,
                    changeFrom: "Communication Edit",
                    changedBy: user.data.fullName,
                    email: user.data.email,
                    userId: user.data.id,
                    incidentFieldChanged: Object.keys(incidenthistory).length !== 0 ? Object.keys(incidenthistory) : [],
                    incidentOldValue: Object.keys(incidenthistory).length !== 0 ? Object.values(incidenthistory).map(change => change.oldValue) : [],
                    incidentCurrentValue: Object.keys(incidenthistory).length !== 0 ? Object.values(incidenthistory).map(change => change.newValue) : [],
                    code: props.code,
                    action: "edit"
                };
            }
        }

        if (!isEmptyOrNull(data.title)) {
            if (buttonType === "Save") {
                dispatch(saveCommunication(data, user));
            } else {
                dispatch(UpdateCommunication(data, user));
            }
            dispatch(IncidentAuditHistory(incidentHistory));
            handleClose();
        } else {
            ShowErroMessage(t('pleaseSelectLogType'));
        }
    }

    const handleClickOpen1 = () => {
        setOpen(true);
    };

    const handleClose = (event, reason) => {
        if (reason && reason === "backdropClick") return;
        setOpen(false);
        setUniqueID(null)
        ClearAll();
    };

    useEffect(() => {
        dispatch(
            newUserAudit({
                activity: "Access Communication Logs",
                user: user,
                appName: "Incident",
            })
        );
    }, []);

    const handleCommunicationLogChange = (event, newValue) => {
        if (newValue) {
            const value = newValue.title;
            if (value === 'Custom') {
                setIsCustom(true);
                settitle(newValue);
            } else {
                setIsCustom(false);
                setCustomTitle("");
                settitle(newValue);
            }
        }
    };

    const handleCustomInputChange = (event) => {
        setCustomTitle(event.target.value);
    };

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                if (inputRef.current) {
                    inputRef.current.focus(); // Focus the input field
                }
            }, 100);
        }
    }, [open]);


    return (
        <Dialog
            fullWidth={true}
            maxWidth="md"
            open={open}
            onClose={handleClose}
            aria-labelledby="responsive-dialog-title"
        >
            <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                <div>
                    {dialogtitle} {"Incident"} {t("communicationLogs")}
                </div>
                <div>
                    <IconButton onClick={handleClose} aria-label="show more">
                        <Icon>close</Icon>
                    </IconButton>
                </div>
            </DialogTitle>
            <form ref={formRef} onSubmit={handleSubmit(onSubmit)}>
                <DialogContent dividers>
                    <Grid container spacing={1}>
                        <Grid container spacing={1} >
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: "10px" }}>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '10px' }}>
                                    <FormControl className="mb-0 w-full">
                                        <CommonAutoComplete
                                            value={title || null}
                                            parentCallback={handleCommunicationLogChange}
                                            options={ndxData?.communicationlog || []}
                                            fieldName={t("logType")}
                                            optionLabel={"title"}
                                            onKeyDown={handleKeyDown}
                                            ref={inputRef}
                                        />
                                        {isCustom && (
                                            <TextField
                                                value={customTitle}
                                                onChange={handleCustomInputChange}
                                                placeholder="Enter log Type"
                                                className="w-full"
                                                variant="outlined"
                                                margin="normal"
                                            />
                                        )}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: "10px" }}>
                                    <Controller
                                        name="with"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("communicationWith")}
                                                variant="outlined"
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: "10px" }}>
                                    <Controller
                                        name="notes"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                id="outlined-multiline-flexible"
                                                label={t("narrative")}
                                                multiline
                                                rows={4}
                                                type="text"
                                                variant="outlined"
                                                style={{ width: "100%" }}
                                            />
                                        )}
                                    />
                                </Grid>
                            </Grid>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions
                    style={{
                        position: "sticky",
                        bottom: 0,
                        zIndex: 1,
                        padding: "8px 24px",
                        borderTop: "1px solid rgba(0, 0, 0, 0.12)",
                    }}
                >
                    <Button id="saveCommunication" variant="contained" color="primary" type="submit"
                        style={isSaveButtonFocused ? highlightStyle : {}}
                        onFocus={() => setIsSaveButtonFocused(true)}
                        onBlur={() => setIsSaveButtonFocused(false)}
                    >
                        {t(buttonType.toLowerCase())}
                    </Button>

                    <Button
                        autoFocus
                        onClick={handleClose}
                        color="primary"
                        variant="contained"
                        style={isCloseButtonFocused ? highlightStyle : {}}
                        onFocus={() => setIsCloseButtonFocused(true)}
                        onBlur={() => setIsCloseButtonFocused(false)}
                    >
                        {t("close")}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
});

export default AddIncidentCommunicationLogs;