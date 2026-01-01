import React, { forwardRef, useRef, useImperativeHandle, useEffect, } from "react";
import { useDispatch } from "react-redux";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import "./AddCitation.css";
import { createCitation, updateCitation } from "../../../store/citationSlice";
import { useForm } from "react-hook-form";
import { ErrorBoundary } from 'react-error-boundary';
import DisplayLabelsForIncidentAddress from "src/app/main/SharedComponents/DisplayLabelsForIncidentAddress/DisplayLabelsForIncidentAddress"
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import Tooltip from '@mui/material/Tooltip';
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import FormTextField from 'src/app/main/SharedComponents/SharedFormFields/FormTextField'
import CommonAddressReactAutoComplete from "src/app/main/SharedComponents/CommonAddressReactAutoComplete/CommonAddressReactAutoComplete";
import SaveCancelButtonGroup from 'src/app/main/SharedComponents/SharedFormFields/SaveCancelButtonGroup'
import { sanitizeProperty } from "src/app/main/utils/utils";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import CommonButton from "../../../SharedComponents/CommonButton/CommonButton";

const AddCitation = forwardRef((props, ref) => {
    const user = useSelector(({ auth }) => auth.user);

    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
        mode: "onChange",
    });

    const [open, setOpen] = React.useState(false);
    const [citationIdValue, setCitationIdValue] = React.useState(null);
    const [dialogtitle, setdialogtitle] = React.useState("");
    const [editButtonFlag, setEditButtonFlag] = React.useState(false);
    const [editButtonData, setEditButtonData] = React.useState(null);
    const [dataForHistory, setDataForHistory] = React.useState(null);
    const [addressId, setAddressId] = React.useState("");

    const inputRef = useRef(null);
    const formRef = useRef(null);
    const searchInputRef = useRef(null);
    const navbarTheme = useSelector(selectNavbarTheme);

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                if (searchInputRef.current) {
                    const inputElement = searchInputRef.current.querySelector('input'); // Find the input element
                    if (inputElement) inputElement.focus();
                }
            }, 100);
        }
    }, [open]);

    const handleClickOpen1 = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        ClearAll();
    };

    useImperativeHandle(ref, () => ({
        handleClickOpen(type, data) {
            setdialogtitle(type);
            handleClickOpen1();
            if (data !== null) {
                setControlValues(data);
                setEditButtonFlag(true);
                setDataForHistory(data);
                setCitationIdValue(data?._id);
            }
        },
    }));

    const setControlValues = (data) => {
        setEditButtonData(data);
        setValue("Add_Number", data.Add_Number);
        setValue("AddNum_Suf", data.AddNum_Suf);
        setValue("St_PreDir", data.St_PreDir);
        setValue("St_Name", data.St_Name);
        setValue("St_PosTyp", data.St_PosTyp);
        setValue("St_PosDir", data.St_PosDir);
        setValue("PlaceType", data.PlaceType);
        setValue("Building", data.Building);
        setValue("Unit", data.Unit);
        setValue("Floor", data.Floor);
        setValue("Post_Comm", data.Post_Comm);
        setValue("State", data.State);
        setValue("Post_Code", data.Post_Code);
        setValue("PostCodeEx", data.PostCodeEx);
        setValue("Latitude", data.Latitude);
        setValue("Longitude", data.Longitude);
        //When selecting an address from the search,
        // the addressId is set to the _id of the selected address
        setAddressId(data.addressId !== undefined ? data.addressId : data._id);
    };

    const ClearAll = () => {
        setValue("Add_Number", "");
        setValue("AddNum_Suf", "");
        setValue("St_PreDir", "");
        setValue("St_Name", "");
        setValue("St_PosTyp", "");
        setValue("St_PosDir", "");
        setValue("PlaceType", "");
        setValue("Unit", "");
        setValue("Floor", "");
        setValue("Post_Comm", "");
        setValue("State", "");
        setValue("Post_Code", "");
        setValue("Building", "");
        setValue("PostCodeEx", "");
        setValue("Latitude", "");
        setValue("Longitude", "");
        setEditButtonFlag(false);
        setEditButtonData(null);
        setDataForHistory(null);
        setCitationIdValue(null);
    };

    const getSanitizedData = (model) => {
        return {
            Add_Number: sanitizeProperty(model?.Add_Number),
            AddNum_Suf: sanitizeProperty(model?.AddNum_Suf),
            St_PreDir: sanitizeProperty(model?.St_PreDir),
            St_Name: sanitizeProperty(model?.St_Name),
            St_PosTyp: sanitizeProperty(model?.St_PosTyp),
            St_PosDir: sanitizeProperty(model?.St_PosDir),
            PlaceType: sanitizeProperty(model?.PlaceType),
            Building: sanitizeProperty(model?.Building),
            Unit: sanitizeProperty(model?.Unit),
            Floor: sanitizeProperty(model?.Floor),
            Post_Comm: sanitizeProperty(model?.Post_Comm),
            State: sanitizeProperty(model?.State),
            Post_Code: sanitizeProperty(model?.Post_Code) ? model.Post_Code.toString() : null,
            PostCodeEx: sanitizeProperty(model?.PostCodeEx) ? model.PostCodeEx.toString() : null,
            Latitude: sanitizeProperty(model?.Latitude),
            Longitude: sanitizeProperty(model?.Longitude),
            addressId: model?.addressId !== undefined ? model?.addressId : model?._id !== undefined ? model?._id : addressId,
        }
    };

    const onSubmit = async (model) => {
        const newValue = getSanitizedData(model);
        const incidentData = {
            citationId: citationIdValue,
            reportedBy: user.data.email,
            reportedById: user.data.id,
            auditHistory: null,
            submissionLog: null,
            code: props.code,
            ...newValue, // Spread sanitized fields into the incident data
        };

        // Dispatch actions based on button type
        if (citationIdValue === null) {
            dispatch(createCitation(incidentData, user, newValue));
        } else {
            dispatch(updateCitation(incidentData, user.data.id));
        }

        // close the form
        handleClose();
    };

    const KeyEnterPress = () => {
        const handleKeyDown = (event) => {
            if (event.ctrlKey && (event.key === 'Enter' || event.code === 'NumpadEnter')) {
                let x = document.getElementById('saveIncident')
                x.click()
            }
            else if (event.code === 'Enter') {
                event.preventDefault();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    };

    const displayTextBoxes = () => {
        setEditButtonFlag(true);
    };

    const hideTextBoxes = () => {
        setEditButtonFlag(false);
    };

    useEffect(() => {
        if (editButtonFlag && inputRef.current) {
            inputRef.current.focus();
        }
    }, [editButtonFlag]);

    const handleOnSelect = (item) => {
        setEditButtonFlag(false);
        setControlValues(item);
        setAddressId(item._id);
    };

    const handleOnClear = () => {
        ClearAll();
    };

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                aria-labelledby="responsive-dialog-title"
                onKeyPress={KeyEnterPress}
            >
                <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                    <div>
                        {dialogtitle} {t("location")}
                    </div>
                    <div>
                        <IconButton onClick={handleClose} aria-label="show more">
                            <Icon>close</Icon>
                        </IconButton>
                    </div>
                </DialogTitle>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    ref={formRef}
                    autoSave={false}
                    autoComplete={false}
                >
                    <DialogContent dividers style={{ height: '510px', overflow: 'auto', }}>
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid container spacing={1} className="mb-12">
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                        <div ref={searchInputRef}>
                                            <CommonAddressReactAutoComplete
                                                onSelect={handleOnSelect}
                                                handleClear={handleOnClear}
                                            />
                                        </div>
                                    </Grid>
                                </Grid>
                                {editButtonFlag ?
                                    <>
                                        <Grid container spacing={1} className="mb-8">
                                            <FormTextField name="Add_Number" label={t("addrNumber")}
                                                control={control} required={false}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                            />

                                            <FormTextField name="AddNum_Suf"
                                                label={t("numSuffix")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                            />

                                            <FormTextField name="St_PreDir"
                                                label={t("preDirection")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                            />

                                            <FormTextField name="St_Name"
                                                label={t("streetName")} control={control} required={false}
                                                gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                            />

                                            <FormTextField name="St_PosTyp" label={t("streetType")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />

                                            {dataForHistory === null &&
                                                <Grid item xs={12} sm={1} md={1} lg={1} xl={1}>
                                                    <Tooltip title="Close" placement="right">
                                                        <IconButton onClick={hideTextBoxes} aria-label="show more">
                                                            <Icon>close</Icon>
                                                        </IconButton>
                                                    </Tooltip>
                                                </Grid>
                                            }
                                        </Grid>
                                        <Grid container spacing={1} className="mb-8">
                                            <FormTextField name="Building" label={t("building")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                            <FormTextField name="PlaceType" label={t("unitType")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                            <FormTextField name="Unit" label={t("unitID")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                            <FormTextField name="Floor" label={t("floor")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                            <FormTextField name="St_PosDir" label={t("postDirection")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                        </Grid>
                                        <Grid container spacing={1} className="mb-8">
                                            <FormTextField name="Post_Comm" label={t("cityName")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                            <FormTextField name="State" label={t("state")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                            <FormTextField name="Post_Code" label={t("zip")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                            <FormTextField name="PostCodeEx" label={t("zipPlus4")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} />
                                        </Grid>
                                        <Grid container spacing={1} className="mb-8">
                                            <FormTextField name="Latitude" label={t("latitude")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }} />
                                            <FormTextField name="Longitude" label={t("longitude")} control={control}
                                                gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }} />
                                        </Grid>
                                    </>
                                    :
                                    <div className="flex flex-row justify-between pt-16">
                                        <ErrorBoundary
                                            FallbackComponent={(props) =>
                                                <ErrorPage {...props} componentName="DisplayLabelsForIncidentAddress" />} onReset={() => { }} >
                                            <DisplayLabelsForIncidentAddress editButtonData={editButtonData} />
                                        </ErrorBoundary>
                                        {editButtonData !== null &&
                                            <div className="flex flex-row">
                                                <SaveCancelButtonGroup
                                                    onCancel={handleClose}
                                                    saveText={t("save")}
                                                    cancelText={t("cancel")}
                                                    saveButtonId="save"
                                                    cancelButtonId="cancel"
                                                />
                                                <ErrorBoundary
                                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="CommonButton_Edit" />} onReset={() => { }} >
                                                    <CommonButton styleClass="m-4" btnName={t("edit")} parentCallback={displayTextBoxes} color="primary" />
                                                </ErrorBoundary>
                                            </div>
                                        }
                                    </div>
                                }
                            </Grid>
                        </Grid>
                    </DialogContent>
                    {!editButtonFlag && editButtonData == null &&
                        <DialogActions
                            style={{
                                position: "sticky",
                                bottom: 0,
                                zIndex: 1,
                                padding: "8px 24px",
                            }}
                        >
                            <Button
                                id="saveIncident"
                                type="submit"
                                color="primary"
                                autoFocus
                                variant="contained"
                                className="m-4"
                                onClick={displayTextBoxes}
                            >
                                {t("addNewCitation")}
                            </Button>
                        </DialogActions>
                    }
                    {editButtonFlag &&
                        <DialogActions
                            style={{
                                position: "sticky",
                                bottom: 0,
                                zIndex: 1,
                                padding: "8px 24px",
                            }}
                        >
                            <SaveCancelButtonGroup
                                onCancel={handleClose}
                                saveText={t("save")}
                                cancelText={t("cancel")}
                                saveButtonId="save"
                                cancelButtonId="cancel"
                            />
                        </DialogActions>
                    }
                </form>
            </Dialog>
        </div >
    );
});

export default AddCitation;