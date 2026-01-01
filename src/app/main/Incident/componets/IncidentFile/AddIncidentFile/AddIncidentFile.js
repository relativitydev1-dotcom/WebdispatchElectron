import "./AddIncidentFile.css";
import { useDispatch, useSelector } from "react-redux";
import makeStyles from "@mui/styles/makeStyles";
import React, {
    forwardRef,
    useRef,
    useImperativeHandle,
    useEffect,
    useState,
} from "react";
import {
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Grid,
    Button,
    IconButton,
    Icon,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";

import {
    uploadFileObject,
    getSavedFileObj,
    uploadFileObjList,
} from "../../../../store/incidentFileUploadSlice";
import { showMessage } from "app/store/fuse/messageSlice";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { newUserAudit } from "src/app/main/store/userAuditSlice";
import { IncidentAuditHistory } from "src/app/main/store/incidentSlice";
import MultiFileUpload from "src/app/main/SharedComponents/SharedFormFields/MultiFileUpload";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";

const useStyles = makeStyles((theme) => ({
    closeButton: {
        color: theme.palette.grey[500],
        float: "right",
        padding: 0,
    },
    dialogActions: {
        position: "sticky",
        bottom: 0,
        zIndex: 1,
        padding: "8px 24px",
        borderTop: "1px solid rgba(0, 0, 0, 0.12)",
    },
}));

const AddIncidentFile = forwardRef((props, ref) => {
    const classes = useStyles();
    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");

    const { control, setValue, handleSubmit } = useForm({ mode: "onChange" });

    const user = useSelector(({ auth }) => auth.user);
    const selectedIncidentCall = useSelector(
        ({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall
    );

    const [open, setOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [dialogTitle, setDialogTitle] = useState("");
    const [buttonType, setButtonType] = useState("Save");
    const [attachmentList, setAttachmentList] = useState([]);
    const formRef = useRef(null);
    const inputRef = useRef(null);
    const formDataRef = useRef(new FormData());

    // Expose the dialog open method to parent
    useImperativeHandle(ref, () => ({
        handleClickOpen(title, data = null, type = "Save") {
            setButtonType(type);
            setEditData(data);
            setDialogTitle(title);
            setOpen(true);
        },
    }));

    useEffect(() => {
        if (editData) {
            setValue("description", editData.description || "");
        }
    }, [editData, setValue]);

    useEffect(() => {
        dispatch(
            newUserAudit({
                activity: "Access File Upload/Preview",
                user: user,
                appName: "Incident",
            })
        );
    }, [dispatch, user]);

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        }
    }, [open]);

    const handleClose = () => {
        setOpen(false);
        clearForm();
        dispatch(uploadFileObject(null));
    };

    const clearForm = () => {
        setValue("description", "");
        setEditData(null);
        formDataRef.current = new FormData();
        setAttachmentList([]);
    };

    const setAttachmentsToFormData = (files) => {
        const formData = new FormData();
        files.forEach((file) => formData.append("files", file));
        formDataRef.current = formData;
    };

    const showError = (message) => {
        dispatch(
            showMessage({
                message,
                autoHideDuration: 5000,
                anchorOrigin: { vertical: "top", horizontal: "center" },
                variant: "warning",
            })
        );
    };

    const onSubmit = (model) => {
        const formData = formDataRef.current;
        const hasFiles = formData && [...formData.entries()].length > 0;

        if (!hasFiles) {
            return showError(t("Pleaseselectfile"));
        }

        const data = {
            incidentId: selectedIncidentCall._id,
            description: model.description,
            code: props.code,
        };

        const incidentHistory = {
            incidentId: selectedIncidentCall._id,
            changeFrom: "File Add",
            changedBy: user.data.fullName,
            email: user.data.email,
            userId: user.data.id,
            incidentFieldChanged: ["description"],
            incidentOldValue: [],
            incidentCurrentValue: [model.description],
            code: props.code,
            action: "add",
        };

        dispatch(uploadFileObjList(formData, user, selectedIncidentCall._id, data));
        dispatch(IncidentAuditHistory(incidentHistory));
        handleClose();
    };

    return (
        <Dialog
            fullWidth
            maxWidth="md"
            open={open}
            onClose={handleClose}
            aria-labelledby="incident-file-dialog-title"
        >
            <DialogTitle
                id="incident-file-dialog-title"
                style={{ display: "flex", justifyContent: "space-between" }}
            >
                <div>{`${dialogTitle} ${t("Incident")} ${t("file")}`}</div>
                <IconButton onClick={handleClose} className={classes.closeButton}>
                    <Icon>close</Icon>
                </IconButton>
            </DialogTitle>

            <form ref={formRef} onSubmit={handleSubmit(onSubmit)}>
                <DialogContent dividers>
                    <Grid container spacing={1}>
                        <FormTextField
                            name="description"
                            label={t("description")}
                            control={control}
                            multiline
                            rows={3}
                            inputRef={inputRef}
                            gridProps={{ xs: 12 }}
                        />

                        <MultiFileUpload
                            onFilesChange={setAttachmentsToFormData}
                            gridProps={{ xs: 12 }}
                            name="Attachment"
                            attachments={attachmentList}
                        />
                    </Grid>
                </DialogContent>

                <DialogActions className={classes.dialogActions}>
                    <Button type="submit" variant="contained" color="primary">
                        {t(buttonType.toLowerCase())}
                    </Button>
                    <Button onClick={handleClose} variant="contained" color="primary">
                        {t("close")}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
});

export default AddIncidentFile;
