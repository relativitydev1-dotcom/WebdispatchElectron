
import React, { 
    forwardRef, useRef, 
    useImperativeHandle, 
    useEffect, useState, 
    useCallback, useMemo 
} from "react";
import "./AddIncidentOrganisationDialog.css";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import MuiDialogTitle from "@mui/material/DialogTitle";
import MuiDialogContent from "@mui/material/DialogContent";
import MuiDialogActions from "@mui/material/DialogActions";
import { Controller, useForm } from "react-hook-form";
import withStyles from "@mui/styles/withStyles";
import Typography from "@mui/material/Typography";
import { 
    TextField, FormControl, 
    InputLabel, Select, MenuItem, 
    FormGroup, FormControlLabel, Checkbox, 
} from "@mui/material";
import { IncidentAuditHistory } from "../../../../store/incidentSlice";
import Grid from "@mui/material/Grid";
import { 
    checkHistory, checkValueEmptyOrNull, 
    getHighlightStyle, isEmptyOrNull, sanitizeProperty 
} from "../../../../utils/utils";
import { makeStyles } from "@mui/styles";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import {
    UpdateOrganisation,
    saveOrganisation,
    saveMasterOrganization,
    updateMasterOrganization
} from "../../../../store/incidentOrganisationSlice";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import CommonOrganizationReactAutoComplete from "src/app/main/SharedComponents/CommonOrganizationReactAutoComplete/CommonOrganizationReactAutoComplete";

const styles = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
    },
    closeButton: {
        position: "absolute",
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
});

const DialogTitle = withStyles(styles)((props) => {
    const { children, classes, onClose, ...other } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography variant="h6">{children}</Typography>
            {onClose ? (
                <IconButton
                    aria-label="close"
                    className={classes.closeButton}
                    onClick={onClose}
                >
                    <CloseIcon />
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
});

const DialogContent = withStyles((theme) => ({
    root: {
        padding: theme.spacing(2),
        width: "auto",
        height: "auto",
    },
}))(MuiDialogContent);

const DialogActions = withStyles((theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(1),
    },
}))(MuiDialogActions);

const useStyles = makeStyles((theme) => ({
    formControl: {
        // margin: theme.spacing(1),
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
}));

const contactTypes = [{ id: 1, name: "Type 1" }, { id: 2, name: "Type 2" }, { id: 3, name: "Type 3" }, { id: 4, name: "Type 4" }];

let oldData;

const AddIncidentOrganisationDialog = forwardRef((props, ref) => {
    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({ mode: "onChange" });
    const { t } = useTranslation("languageConfig");
    const dispatch = useDispatch();
    const classes = useStyles();
    const [open, setOpen] = React.useState(false);
    const [dialogtitle, setdialogtitle] = React.useState("");
    const [buttonType, setbuttonType] = React.useState("Save");
    const [editData, setEditData] = React.useState("");
    const [editFlag, setEditFlag] = React.useState(false);
    const [uniqueID, setUniqueID] = React.useState(null);
    const [type, setType] = useState("");
    const [contactType, setContactType] = useState(null);
    const [victimInvolvementData, setVictimInvolvementData] = useState();
    const [organizationType, setOrganizationType] = useState(null);
    const [isVictim, setIsVictim] = useState(true);
    const [masterOrganizationEditId, setMasterOrganizationEditId] = useState('');

    const formRef = useRef(null);
    const inputRef = useRef(null);
    const [isSaveButtonFocused, setIsSaveButtonFocused] = React.useState(false);
    const [isCloseButtonFocused, setIsCloseButtonFocused] = React.useState(false);
    const navbarTheme = useSelector(selectNavbarTheme);
    const backgroundColor = navbarTheme?.palette?.secondary?.main;
    const color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
    const highlightStyle = useMemo(() => getHighlightStyle(backgroundColor, color), [backgroundColor, color]);

    const selectedIncidentCall = useSelector(
        ({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall
    );
    const user = useSelector(
        ({ auth }) => auth.user
    );
    const ndxData = useSelector(
        ({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData
    );

    useImperativeHandle(ref, () => ({
        handleClickOpen(dialogtitle, data, type) {
            setdialogtitle(dialogtitle);
            setEditData(data);
            setbuttonType(type === undefined ? "Save" : type);
            handleClickOpen1();
        },
    }));

    useEffect(() => {
        if (editData !== null && editData !== undefined && editData.length !== 0) {
            setEditControlValue(editData);
            setEditFlag(true)
        }
    }, [editData]);

    const setEditControlValue = (data) => {
        setUniqueID(
            !isEmptyOrNull(data.OrganisationKey) ? data.OrganisationKey : null
        );
        setValue("BusinessName", data?.BusinessName);

        const organizationTypeObj = ndxData && ndxData?.NDX_OrganizationCategoryCodeType.find(x => x.Description === data.OrganisationType);
        setOrganizationType(organizationTypeObj ?? null);

        setValue("Notes", data?.Notes);
        setValue("Number", (data?.Number || data?.StreetNumber));
        setValue("Suffix", data?.Suffix);
        setValue("Predir", (data?.Predir || data?.Dir));
        setValue("Street", (data?.Street || data?.StreetName));
        setValue("StreetType", data?.StreetType);
        setValue("PostDir", data?.PostDir);
        setValue("Building", data?.Building);
        setValue("UnitType", data?.UnitType);
        setValue("UnitID", data?.UnitID);
        setValue("City", data?.City);
        setValue("State", data?.State);
        setValue("Zip", data?.Zip);

        setValue("contactName", data?.ContactName);
        setValue("title", data?.title);
        setValue("Phone", (data?.Phone || data?.PhoneNumber));
        setValue("email", data?.email);
        setValue("type", data?.type);

        const contactType = contactTypes.find((x) => x.name === data.contactType);
        setContactType(contactType ?? null);

        setIsVictim(data.isVictim ?? true);

        if (editFlag === false) {
            oldData = {
                BusinessName: data?.BusinessName,
                StreetNumber: data?.StreetNumber,
                Dir: data?.Dir,
                StreetName: data?.StreetName,
                StreetType: data?.StreetType,
                City: data?.City,
                State: data?.State,
                Zip: data?.Zip,
                PhoneNumber: data?.PhoneNumber,
            }
        }
    };

    const setControlValue = (data) => {
        setValue("BusinessName", data.BusinessName);
        setValue("OrganisationType", data.OrganisationType);
        setValue("Notes", data.Notes);
        setValue("Number", data.Number);
        setValue("Suffix", data.Suffix);
        setValue("Predir", data.Predir);
        setValue("Street", data.Street);
        setValue("StreetType", data.StreetType);
        setValue("PostDir", data.PostDir);
        setValue("Building", data.Building);
        setValue("UnitType", data.UnitType);
        setValue("UnitID", data.UnitID);
        setValue("City", data.City);
        setValue("State", data.State);
        setValue("Zip", data.Zip);
        setValue("contactName", data?.ContactName);
        setValue("title", data.title);
        setValue("Phone", data.Phone);
        setValue("email", data.email);
        setValue("type", data.type);
    };

    const ClearAll = () => {
        setValue("OrganisationKey", "");
        setValue("BusinessName", "");
        setOrganizationType(null);
        setValue("Notes", "");
        setValue("Number", "");
        setValue("Suffix", "");
        setValue("Predir", "");
        setValue("Street", "");
        setValue("StreetType", "");
        setValue("PostDir", "");
        setValue("Building", "");
        setValue("UnitType", "");
        setValue("UnitID", "");
        setValue("City", "");
        setValue("State", "");
        setValue("Zip", "");
        setValue("contactName", "");
        setValue("title", "");
        setValue("Phone", "");
        setValue("email", "");
        setValue("type", "");
        setUniqueID(null);
        setIsVictim(true);
        setContactType(null);
        setMasterOrganizationEditId('');
    };

    const onSubmit = (model) => {
        let uniqueId =
            editFlag === false
                ? Date.now().toString(36) + Math.random().toString(36).substring(2)
                : uniqueID;
        const OrganizationDetails = {
            OrganisationKey: uniqueId,
            BusinessName: sanitizeProperty(model.BusinessName),
            OrganisationType: isEmptyOrNull(organizationType) ? null : organizationType?.Description,
            Notes: sanitizeProperty(model.Notes),
            Number: sanitizeProperty(model.Number),
            Suffix: sanitizeProperty(model.Suffix),
            Predir: sanitizeProperty(model.Predir),
            Street: sanitizeProperty(model.Street),
            StreetType: sanitizeProperty(model.StreetType),
            PostDir: sanitizeProperty(model.PostDir),
            Building: sanitizeProperty(model.Building),
            UnitType: sanitizeProperty(model.UnitType),
            UnitID: sanitizeProperty(model.UnitID),
            City: sanitizeProperty(model.City),
            State: sanitizeProperty(model.State),
            Zip: sanitizeProperty(model.Zip),
            ContactName: sanitizeProperty(model.contactName),
            title: sanitizeProperty(model.title),
            Phone: sanitizeProperty(model.Phone),
            email: sanitizeProperty(model.email),
            type: sanitizeProperty(type),
            involvementType: victimInvolvementData
                ? `${victimInvolvementData.rank}-${victimInvolvementData.name}`
                : "3-VICTIM",
            incidentId: selectedIncidentCall._id,
            code: props.code,
            isEdit: false,
            contactType: isEmptyOrNull(contactType) ? null : contactType?.name,
            isVictim: sanitizeProperty(isVictim),
        };

        // Master Organization Details
        const newData = {
            BusinessName: model.BusinessName,
            StreetNumber: model.Number,
            Dir: model.Predir,
            StreetName: model.Street,
            StreetType: model.StreetType,
            City: model.City,
            State: model.State,
            Zip: model.Zip,
            PhoneNumber: model.Phone,
        }

        const MasterOrganizationDetails = {
            ...newData,
        }

        if (masterOrganizationEditId) {
            if (JSON.stringify(oldData) !== JSON.stringify(newData)) {
                MasterOrganizationDetails.id = masterOrganizationEditId;
                dispatch(updateMasterOrganization(MasterOrganizationDetails));
            }
        } else if (editFlag === false) {
            dispatch(saveMasterOrganization(MasterOrganizationDetails));
        }


        //For adding incident audit
        let incidentHistory = {};
        let newvalue = {
            BusinessName: sanitizeProperty(model.BusinessName),
            OrganisationType: isEmptyOrNull(organizationType) ? null : organizationType?.Description,
            Notes: sanitizeProperty(model.Notes),
            Number: sanitizeProperty(model.Number),
            Suffix: sanitizeProperty(model.Suffix),
            Predir: sanitizeProperty(model.Predir),
            Street: sanitizeProperty(model.Street),
            StreetType: sanitizeProperty(model.StreetType),
            PostDir: sanitizeProperty(model.PostDir),
            Building: sanitizeProperty(model.Building),
            UnitType: sanitizeProperty(model.UnitType),
            UnitID: sanitizeProperty(model.UnitID),
            City: sanitizeProperty(model.City),
            State: sanitizeProperty(model.State),
            Zip: sanitizeProperty(model.Zip),
            name: sanitizeProperty(model.name),
            title: sanitizeProperty(model.title),
            Phone: sanitizeProperty(model.Phone),
            email: sanitizeProperty(model.email),
            type: sanitizeProperty(type),
            isVictim: sanitizeProperty(isVictim),
        };
        incidentHistory = {
            incidentId: selectedIncidentCall._id,
            changeFrom: "Organization Add",
            changedBy: user.data.fullName,
            email: user.data.email,
            userId: user.data.id,
            incidentFieldChanged: Object.keys(newvalue),
            incidentOldValue: [],
            incidentCurrentValue: Object.values(newvalue),
            code: props.code,
            action: "add",
        };

        if (editFlag) {
            if (editData != null || editData != undefined) {
                let oldvalue = {
                    BusinessName: editData.BusinessName,
                    OrganisationType: editData.OrganisationType,
                    Notes: editData.Notes,
                    Number: editData.Number,
                    Suffix: editData.Suffix,
                    Predir: editData.Predir,
                    Street: editData.Street,
                    StreetType: editData.StreetType,
                    PostDir: editData.PostDir,
                    Building: editData.Building,
                    UnitType: editData.UnitType,
                    UnitID: editData.UnitID,
                    City: editData.City,
                    State: editData.State,
                    Zip: editData.Zip,
                    name: editData.name,
                    title: editData.title,
                    Phone: editData.Phone,
                    email: editData.email,
                    type: editData.type,
                    isVictim: editData.isVictim,
                };
                var incidenthistory = checkHistory(oldvalue, newvalue);
                incidentHistory = {
                    incidentId: selectedIncidentCall._id,
                    changeFrom: "Organization Edit",
                    changedBy: user.data.fullName,
                    email: user.data.email,
                    userId: user.data.id,
                    incidentFieldChanged:
                        Object.keys(incidenthistory).length !== 0
                            ? Object.keys(incidenthistory)
                            : [],
                    incidentOldValue:
                        Object.keys(incidenthistory).length !== 0
                            ? Object.values(incidenthistory).map((change) => change.oldValue)
                            : [],
                    incidentCurrentValue:
                        Object.keys(incidenthistory).length !== 0
                            ? Object.values(incidenthistory).map((change) => change.newValue)
                            : [],
                    code: props.code,
                    action: "edit",
                };
            }
        }

        if (buttonType === "Save") {
            dispatch(saveOrganisation(OrganizationDetails, user));
        } else {
            dispatch(UpdateOrganisation(OrganizationDetails, user));
        }
        dispatch(IncidentAuditHistory(incidentHistory));
        setOpen(false);
        ClearAll();
        uniqueId = "";
    };

    const handleClickOpen1 = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setEditData(null)
        ClearAll();
    };

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                if (inputRef.current) {
                    inputRef.current.focus();
                }
            }, 100);
        }
    }, [open]);

    const handleContactIdTypeChange = (event, newValue) => {
        if (newValue) {
            setContactType(newValue);
        } else {
            setContactType(null);
        }
    };

    const handleOrganizationTypeChange = (event, newValue) => {
        if (newValue) {
            setOrganizationType(newValue);
        } else {
            setOrganizationType(null);
        }
    }

    const handleVictimCheckChange = (event) => {
        setIsVictim(event.target.checked);
    }

    const handleOnClear = () => {
        ClearAll();
    }

    const handleOnSelect = (item) => {
        setMasterOrganizationEditId(item?._id);
        setEditControlValue(item);
    }

    return (
        <Dialog
            fullWidth={true}
            maxWidth="md"
            open={open}
            onClose={handleClose}
            aria-labelledby="responsive-dialog-title"
        >
            <DialogTitle id="responsive-dialog-title">
                <div className="display justify-between">
                    <div>
                        {dialogtitle} {t("incidentOrganization")}
                    </div>
                    <div>
                        <IconButton onClick={handleClose} aria-label="show more">
                            <Icon>close</Icon>
                        </IconButton>
                    </div>
                </div>
            </DialogTitle>
            <form
                onSubmit={handleSubmit(onSubmit)}
                ref={formRef}
                autoSave={false}
                autoComplete={false}
            >
                <DialogContent dividers style={{ height: '700px', overflow: 'auto', }}>
                    <Grid container spacing={1}>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                            <Grid container spacing={1} className="mb-8">
                                {
                                    buttonType === "Save" && (
                                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                            <CommonOrganizationReactAutoComplete
                                                onSelect={handleOnSelect}
                                                handleClear={handleOnClear}
                                            />
                                        </Grid>
                                    )
                                }
                                <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                    <Controller
                                        name="BusinessName"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("businessName")}
                                                variant="outlined"
                                                inputRef={inputRef}
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                    <CommonAutoComplete
                                        parentCallback={handleOrganizationTypeChange}
                                        options={ndxData?.NDX_OrganizationCategoryCodeType || []}
                                        value={organizationType}
                                        fieldName={t('organizationType')}
                                        optionLabel={"Description"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={8} xl={12}>
                                    <Controller
                                        name="Notes"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("narrative")}
                                                validations={{
                                                    minLength: 4,
                                                }}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={8} xl={12}>
                                    <Typography className="font-semibold mb-4 mt-10 ml-5 text-15">{t("primaryLocation")}:</Typography>
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                                    <Controller
                                        name="Number"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("number")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="Suffix"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("suffix")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="Predir"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("preDir")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                                    <Controller
                                        name="Street"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("streetName")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="StreetType"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("streetType")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="PostDir"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("postDir")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                                    <Controller
                                        name="Building"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("building")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="UnitType"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("unitType")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="UnitID"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("unitID")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={3} xl={6}>
                                    <Controller
                                        name="City"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("city")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="State"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("state")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>
                                    <Controller
                                        name="Zip"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("zip")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={8} xl={12}>
                                    <Typography className="font-semibold mb-4 mt-10 ml-5 text-15">{t("primaryContact")}:</Typography>
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                    <Controller
                                        name="contactName"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("name")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                    <Controller
                                        name="title"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("title")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={2} xl={6}>

                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_OrganisationContactType" />} onReset={() => { }}>
                                        <div >
                                            <CommonAutoComplete
                                                parentCallback={handleContactIdTypeChange}
                                                options={contactTypes || []}
                                                value={contactType}
                                                fieldName={t("type")}
                                                optionLabel={"name"}
                                                onKeyDown={handleKeyDown}
                                            />
                                        </div>
                                    </ErrorBoundary>

                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={4} xl={6}>
                                    <Controller
                                        name="Phone"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("phoneNumber")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                    <Controller
                                        name="email"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("email")}
                                                variant="outlined"
                                                InputLabelProps={{
                                                    shrink: Boolean(field.value)
                                                }}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={8} xl={12}>
                                    <Typography className="font-semibold mb-4 mt-10 ml-5 text-15">
                                        {t("involvementTags")}:
                                    </Typography>
                                </Grid>
                                <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                    <FormGroup>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={isVictim}
                                                    onChange={handleVictimCheckChange}
                                                />
                                            }
                                            label={t("victim")}
                                        />
                                    </FormGroup>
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
                    <Button
                        id="saveOrganisation"
                        type="submit"
                        color="primary"
                        autoFocus
                        variant="contained"
                        style={isSaveButtonFocused ? highlightStyle : {}}
                        onFocus={() => setIsSaveButtonFocused(true)}
                        onBlur={() => setIsSaveButtonFocused(false)}
                    >
                        {t("save")}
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
                        {t("cancel")}
                    </Button>
                </DialogActions>
            </form>
        </Dialog >
    );
});

export default AddIncidentOrganisationDialog;
