import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Grid from "@mui/material/Grid";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import SelectDropDown from "../../SharedComponents/SelectDropDownControl/SelectDropDown";
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

const ArrestCircumstancess = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const [open, setOpen] = React.useState(false);

    const handleClickOpen1 = () => {
        setOpen(true);
    };

    const formRef = useRef(null);
    useImperativeHandle(ref, () => ({
        handleClickOpenArrestCircumstancesDialog() {
            ClearAll();
            handleClickOpen1();
        },
    }));

    const arrestTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestTypes);
    const arrestZoneList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestZoneList);
    const arrestOfficerList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestOfficerList);
    const arrestLocationTypes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.arrestLocationTypes);

    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({ mode: "onChange", });
    const { isValid, dirtyFields, errors } = formState;

    const [officerID, setOfficerID] = React.useState("");
    const [arrestTypeID, setArrestTypeID] = React.useState("");
    const [locationTypeID, setLocationTypeID] = React.useState("");
    const [zoneID, setZoneID] = React.useState("");
    const [dir, setDir] = React.useState("");
    const [type, setType] = React.useState("");
    const [postDir, setPostDir] = React.useState("");
    const [state, setState] = React.useState("");
    const [address, setAddress] = React.useState("Address");
    const [arrestDateTime, setArrestDateTime] = React.useState(new Date());
    const [selectedTime, setSelectedTime] = React.useState(new Date());
    const [note, setNotes] = React.useState({});

    const handleClose = () => {
        setOpen(false);
        setNotes({});
    };

    const ClearAll = () => {
        setValue("WarrantNumber", "");
        setValue("Number", "");
        setValue("Street", "");
        setValue("Apt", "");
        setValue("Zip", "");
        setValue("Ext", "");
        setValue("City", "");
        setNotes({});
        setOfficerID("");
        setArrestTypeID("");
        setLocationTypeID("");
        setZoneID("");
        setDir("");
        setType("");
        setPostDir("");
        setState("");
        setAddress("Address");
        setArrestDateTime(new Date());
        setSelectedTime(new Date());
    }

    const handleChangeOfficer = (value) => { setOfficerID(value) }
    const handleChangeArrestType = (value) => { setArrestTypeID(value) }
    const handleChangeLocationType = (value) => { setLocationTypeID(value) }
    const handleChangeZoneType = (value) => { setZoneID(value) }
    const handleChangeDir = (value) => { setDir(value) }
    const handleChangeType = (value) => { setType(value) }
    const handleChangePostDir = (value) => { setPostDir(value) }
    const handleChangeState = (value) => { setState(value) }
    const handleArrestDateTime = (event) => { setArrestDateTime(event) }
    const handleTimeChange = (event) => { setSelectedTime(event) }

    const handleAddressChange = (event) => {
        setAddress(event.target.value);
        setValue('address', event.target.value);
    };

    const onSubmit = (model) => {
        ClearAll();
        handleClose();
    };

    return (
        <>
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <DialogTitle id="responsive-dialog-title">
                    {t("arrestDetails")}
                </DialogTitle>
                <DialogContent dividers>
                    <form
                        onSubmit={handleSubmit(onSubmit)}
                        ref={formRef}
                    >
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                {t("arrestCircumstances")}
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                        <SelectDropDown
                                            value="officerID"
                                            label="name"
                                            inputLable={t("ArrestingOfficer")}
                                            data={arrestOfficerList}
                                            parentHandleChange={handleChangeOfficer}
                                            defaultValue={officerID} />
                                    </Grid>
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                        <DesktopDatePicker
                                            name="ArrestDateTime"
                                            label={t('arrestDate')}
                                            inputFormat="MM/dd/yyyy"
                                            defaultDate={" "}
                                            value={arrestDateTime}
                                            onChange={handleArrestDateTime}
                                            renderInput={(field) => <TextField  {...field} />}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                        <TimePicker
                                            renderInput={(params) => (
                                                <TextField {...params} />
                                            )}
                                            label={t("arrestTime")}
                                            // ampm={false}
                                            openTo="hours"
                                            format="HH:mm"
                                            value={selectedTime}
                                            onChange={handleTimeChange}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                        <SelectDropDown
                                            value="arrestTypeID"
                                            label="arrestTypeDescription"
                                            inputLable={t("arrestType")}
                                            data={arrestTypes}
                                            parentHandleChange={handleChangeArrestType}
                                            defaultValue={arrestTypeID} />
                                    </Grid>
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                        <Controller
                                            name="WarrantNumber"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("warrantNumber")}
                                                    variant="outlined"
                                                />
                                            )}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                {t("arrestLocation")}
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                        <SelectDropDown
                                            value="locationTypeID"
                                            label="locationTypeDescription"
                                            inputLable={t("locationType")}
                                            data={arrestLocationTypes}
                                            parentHandleChange={handleChangeLocationType}
                                            defaultValue={locationTypeID} />
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                        <SelectDropDown
                                            value="zoneID"
                                            label="zoneName"
                                            inputLable={t("zone")}
                                            data={arrestZoneList}
                                            parentHandleChange={handleChangeZoneType}
                                            defaultValue={zoneID} />
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                        <FormControl component="fieldset">
                                            {/* <FormLabel component="legend">{t("Marital Status")}</FormLabel> */}
                                            <RadioGroup
                                                row aria-label="address"
                                                name="address"
                                                value={address}
                                                onChange={handleAddressChange}
                                            >
                                                <FormControlLabel value="Address" control={<Radio />} label={t("address")} />
                                                <FormControlLabel value="DefinedLocation" control={<Radio />} label={t("definedLocation")} />
                                                <FormControlLabel value="Intersection" control={<Radio />} label={t("interSection")} />
                                                <FormControlLabel value="LatitudeLongitude" control={<Radio />} label={t("latitudeLongitude")} />
                                                <FormControlLabel value="Freeform" control={<Radio />} label={t("freeform")} />
                                            </RadioGroup>
                                        </FormControl>
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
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
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                        <SelectDropDown
                                            value="officerID"
                                            label="name"
                                            inputLable={t("dir")}
                                            data={arrestTypes}
                                            parentHandleChange={handleChangeDir}
                                            defaultValue={dir} />
                                    </Grid>
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                        <Controller
                                            name="Street"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("street")}
                                                    variant="outlined"
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                        <SelectDropDown
                                            value="officerID"
                                            label="name"
                                            inputLable={t("type")}
                                            data={arrestTypes}
                                            parentHandleChange={handleChangeType}
                                            defaultValue={type} />
                                    </Grid>
                                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                        <SelectDropDown
                                            value="officerID"
                                            label="name"
                                            inputLable={t("postDir")}
                                            data={arrestTypes}
                                            parentHandleChange={handleChangePostDir}
                                            defaultValue={postDir} />
                                    </Grid>
                                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                        <Controller
                                            name="Apt"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("apt")}
                                                    variant="outlined"
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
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
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                        <Controller
                                            name="Ext"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("ext")}
                                                    variant="outlined"
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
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
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                        <SelectDropDown
                                            value="officerID"
                                            label="name"
                                            inputLable={t("state")}
                                            data={arrestTypes}
                                            parentHandleChange={handleChangeState}
                                            defaultValue={state} />
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                {t("narrative")}
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                        <CKEditor
                                            editor={ClassicEditor}
                                            data={note}
                                            onReady={(editor) => {
                                                editor.editing.view.focus();
                                                editor.ui.getEditableElement("main").editor = editor;
                                            }}
                                            onChange={(event, editor) => {
                                                const data = editor.getData();
                                                setNotes(data);
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                        <div className="float-right">
                            <Button
                                autoFocus
                                onClick={handleClose}
                                color="primary"
                                variant="contained"
                                className="m-4"
                            >
                                {t("cancel")}
                            </Button>
                            <Button
                                type="submit"
                                color="primary"
                                autoFocus
                                variant="contained"
                                className="m-4"
                            >
                                {t("save")}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
});

export default ArrestCircumstancess;