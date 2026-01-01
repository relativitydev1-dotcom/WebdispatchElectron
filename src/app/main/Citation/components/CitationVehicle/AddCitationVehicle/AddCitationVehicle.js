import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { TextField } from "@mui/material";
import Grid from "@mui/material/Grid";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import { makeStyles } from "@mui/styles";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { CreateCitationVehicle, UpdateCitationVehicle, getVehicleHistory, clearVehicleHistoryData } from "../../../../store/citationVehicleSlice";
import { useDispatch } from "react-redux";
import "./AddCitationVehicle.css";
import { checkValueEmptyOrNull, checkDifferentObject, isEmptyOrNull } from "src/app/main/utils/utils";
import { Controller, useForm } from "react-hook-form";
import { ClearRecentData } from "../../../../store/citationSlice";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import UserRecentEntities from "../../../../SharedComponents/UserRecentEntities/UserRecentEntities";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Typography from '@mui/material/Typography';
import UserEntityHistory from "../../../../SharedComponents/UserEntityHistory/UserEntityHistory";
import VehicleSearchReactAutoComplete from "src/app/main/SharedComponents/SharedFormFields/VehicleSearchReactAutoComplete";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";
import FreeFormAutocomplete, { handleSelectKeyDownFreeForm } from "src/app/main/SharedComponents/FreeFormAutoComplete/FreeFormAutoComplete";
import { Box } from "@mui/system";
import PersonSearchReactAutoComplete from "src/app/main/SharedComponents/SharedFormFields/PersonSearchReactAutoComplete";
import CommonAddressReactAutoComplete from "src/app/main/SharedComponents/CommonAddressReactAutoComplete/CommonAddressReactAutoComplete";
import CommonAutocomplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import { getRecentUsedEntities } from "../../../../store/personCitationSlice";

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

let OldData;

const AddCitationVehicle = forwardRef((props, ref) => {
    const { control, setValue, formState, handleSubmit, reset, trigger, setError, watch } = useForm({
        mode: "onChange",
    });
    const { isValid, dirtyFields, errors } = formState;
    const { t } = useTranslation("languageConfig");
    const dispatch = useDispatch();
    const classes = useStyles();

    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const user = useSelector(({ auth }) => auth.user);
    const SetRecentSelectedVehicleEntityData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.SetRecentSelectedVehicleEntityData);
    const RecentVehicleUsedEntities = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.SetRecentVehicleEntityData);
    const vehicleHistoryData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicleCitation.SetVehicleHistoryData);
    const vehicleMakeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleMakeList);
    const vehicleColorList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleColorList);
    const vehicleModelsList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleModelsAllList);
    const tagStateList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.TagStateList);
    const vehicleYearsList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleYearsList);

    const [open, setOpen] = React.useState(false);
    const [VehicleIdValue, setVehicleIdValue] = React.useState(null);
    const [driverIdValue, setDriverIdValue] = React.useState(null);
    const [ownerIdValue, setOwnerIdValue] = React.useState(null);
    const [recentGridWidth, setRecentGridWidth] = React.useState(0);
    const [formGridWidth, setFormGridWidth] = React.useState(12);
    const [dialogtitle, setDialogTitle] = React.useState("");
    const [displayData, setDisplayData] = React.useState([]);
    const [year, setYear] = React.useState(null);
    const [make, setMake] = React.useState(null);
    const [vehicleModel, setVehicleModel] = React.useState(null);
    const [primaryColor, setPrimaryColor] = React.useState(null);
    const [secondaryColor, setSecondaryColor] = React.useState(null);
    const [tagState, setTagState] = React.useState(null);
    const [sameAsOwner, setSameAsOwner] = React.useState({ checkedA: false, });
    const [modelList, setModelList] = React.useState([]);
    const [uniqueID, setUniqueID] = React.useState(null);

    const formRef = useRef(null);
    const searchInputRef = useRef(null);
    const vehicleYearRef = useRef(null);
    const primaryColorRef = useRef(null);
    const secondaryColorRef = useRef(null);
    const makeRef = useRef(null);
    const modelRef = useRef(null);
    const STRef = useRef(null);
    const tagNumberRef = useRef(null);

    const handleYear = (event, value) => { setYear(value) };
    const handleMake = (event, value) => { setMake(value); };
    const handleVehicleModel = (event, value) => { setVehicleModel(value) };
    const handlePrimaryColor = (event, value) => { setPrimaryColor(value) };
    const handleSecondaryColor = (event, value) => { setSecondaryColor(value) };
    const handleTagState = (event, value) => { setTagState(value) };

    useEffect(() => {
        if (make) {
            const filteredModelList = vehicleModelsList && vehicleModelsList.filter(x => x.makeID === make.makeID);
            setModelList(filteredModelList);
        } else {
            setVehicleModel(null);
            setModelList([]);
        }
    }, [make]);

    useEffect(() => {
        if (tagState) {
            if (tagNumberRef.current) {
                const inputElement = tagNumberRef.current.querySelector('input'); // Find the input element
                if (inputElement) inputElement.focus();
            }
        }
    }, [tagState])

    useEffect(() => {
        if (RecentVehicleUsedEntities.length > 0) {
            setFormGridWidth(7);
            setRecentGridWidth(5);
        }
    }, [RecentVehicleUsedEntities]);

    useImperativeHandle(ref, () => ({
        handleClickOpen(DialogTitle) {
            setDialogTitle(DialogTitle);
            handleClickOpenVehicle();
        },
    }));

    const handleClickOpenVehicle = () => {
        dispatch(getRecentUsedEntities(props.code))
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        ClearAll();
    };

    useEffect(() => {
        if (SetRecentSelectedVehicleEntityData.length > 0) {
            const recent = SetRecentSelectedVehicleEntityData[0].data.entity;
            setControlValues(recent);
            dispatch(clearVehicleHistoryData());
            dispatch(getVehicleHistory(recent.vehicleId));
        }
    }, [SetRecentSelectedVehicleEntityData]);

    const handleChange = (event) => {
        setSameAsOwner({ ...sameAsOwner, [event.target.name]: event.target.checked });
        if (event.target.checked === false) {
            setControlDriverValues({});
            setDriverAddressControlValue({});
        } else {
            const obj = {
                FirstName: watch("FirstName"),
                MiddleName: watch("MiddleName"),
                LastName: watch("LastName"),
                DEmail: watch("Email"),
                DPhoneNumber: watch("Number"),
                Suffix: watch("Suffix"),
                Add_Number: watch("Add_Number"),
                AddNum_Suf: watch("AddNum_Suf"),
                St_PreDir: watch("St_PreDir"),
                St_Name: watch("St_Name"),
                St_PosTyp: watch("St_PosTyp"),
                St_PosDir: watch("St_PosDir"),
                Building: watch("Building"),
                DAddr_Type: watch("PlaceType"),
                Unit: watch("Unit"),
                Floor: watch("Floor"),
                DPost_City: watch("Post_Comm"),
                State: watch("State"),
                County: watch("County"),
                DZip_Code: watch("Post_Code"),
                DPlus_4: watch("PostCodeEx"),
                DLNumber: watch("DLNumber")
            }
            setControlDriverValues(obj);
            setDriverAddressControlValue(obj);
        }
    };

    const ClearAll = () => {
        setYear(null);
        setMake(null);
        setVehicleModel(null);
        setPrimaryColor(null);
        setSecondaryColor(null);
        setTagState(null);
        setValue("TagNumber", "");
        setValue("LastName", "");
        setValue("MiddleName", "");
        setValue("FirstName", "");
        setValue("Email", "");
        setValue("Number", "");
        setValue("Suffix", "");
        setValue("DLNumber", "");
        setValue("Notes", "");
        setValue("DLastName", "");
        setValue("DMiddleName", "");
        setValue("DFirstName", "");
        setValue("DEmail", "");
        setValue("DNumber", "");
        setValue("DSuffix", "");
        setValue("DDLNumber", "");
        setValue("Vin", "")
        setSameAsOwner({ checkedA: false });
        setOwnerAddressControlValue({});
        setDriverAddressControlValue({});
        dispatch(clearVehicleHistoryData());
        setVehicleIdValue(null);
        dispatch(ClearRecentData([]));
    };

    const formatData = (prefix = "", keys, data) => {
        return keys.reduce((acc, key) => ({ ...acc, [`${prefix}${key}`]: checkValueEmptyOrNull(data[`${prefix}${key}`]) }), {});
    };

    const generateAddressData = (prefix, data) => {
        return formatData(prefix, ["Add_Number", "AddNum_Suf", "St_PreDir", "St_Name", "St_PosTyp", "St_PosDir", "Building", "PlaceType", "Unit", "Floor", "Post_Comm", "State", "County", "Post_Code", "PostCodeEx", "addressId", "DLNumber"], data);
    }

    const onSubmit = async (model) => {
        const uniqueId = uniqueID ?? Date.now().toString(36) + Math.random().toString(36).substring(2);

        const OwnerAddressData = generateAddressData("", model);
        const OwnerInfoData = {
            OwnerPersonId: ownerIdValue,
            FName: checkValueEmptyOrNull(model.FirstName),
            MName: checkValueEmptyOrNull(model.MiddleName),
            LName: checkValueEmptyOrNull(model.LastName),
            Email: checkValueEmptyOrNull(model.Email),
            PhoneNumber: checkValueEmptyOrNull(model.Number),
            Suffix: checkValueEmptyOrNull(model.Suffix),
            DLNumber: checkValueEmptyOrNull(model.DLNumber),
            ...OwnerAddressData,
        }

        const DriverAddressData = generateAddressData("D", model);
        const DriverInfoData = {
            DriverPersonId: driverIdValue,
            DFName: checkValueEmptyOrNull(model.DFirstName),
            DMName: checkValueEmptyOrNull(model.DMiddleName),
            DLName: checkValueEmptyOrNull(model.DLastName),
            DEmail: checkValueEmptyOrNull(model.DEmail),
            DPhoneNumber: checkValueEmptyOrNull(model.DNumber),
            DSuffix: checkValueEmptyOrNull(model.DSuffix),
            DDLNumber: checkValueEmptyOrNull(model.DDLNumber),
            ...DriverAddressData,
        }

        //Vehicle data
        const NewData = {
            modelYear: year?.year ?? null,
            makeDesc: make?.makeDesc ?? null,
            modelDesc: vehicleModel?.modelDesc ?? null,
            vehicleColor1: primaryColor?.description ?? null,
            vehicleColor2: secondaryColor?.description ?? null,
            tagState: tagState?.state ?? null,
            tagNumber: checkValueEmptyOrNull(model.TagNumber),
            vin: checkValueEmptyOrNull(model.Vin),
        }

        const VehicleData = {
            vehicleId: VehicleIdValue,
            vehicleKey: uniqueId,
            ...NewData,
            ownerInformation: OwnerInfoData,
            driverInformation: DriverInfoData,
            Notes: checkValueEmptyOrNull(model.Notes),
            citationId: selectedCitationCall._id,
            code: props.code,
            isEdit: false,
        };

        let vehicleHistorySaved;

        if (VehicleIdValue || OldData) {
            const vehicleHistory = await checkDifferentObject(OldData, NewData);

            if (JSON.stringify(OldData) !== JSON.stringify(NewData)) {
                VehicleData.isEdit = true;
            }

            vehicleHistorySaved = {
                fieldChanged: Object.keys(vehicleHistory),
                oldValues: Object.values(vehicleHistory),
                modifiedBy: user.data.fullName,
                modifiedByEmail: user.data.email,
                modifiedByUserId: user.data.id,
            };
        }

        //editFlag is for the citation vehicle edit or add
        //isEdit is for the vehicle details edited or added
        dispatch(CreateCitationVehicle(VehicleData, vehicleHistorySaved));

        handleClose();
    };

    const [expanded, setExpanded] = React.useState(false);

    const handleExpandChange = panel => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    const setControlValues = (data) => {
        setUniqueID(!isEmptyOrNull(data.vehicleKey) ? data.vehicleKey : null);
        setVehicleIdValue(data._id ?? data.vehicleId);
        if (data.modelYear !== undefined && data.modelYear !== "" && data.modelYear !== null) {
            let modelYear;
            modelYear = vehicleYearsList.find((x) => x.year.toString() === data.modelYear);
            if (modelYear === undefined) {
                modelYear = { _id: 'local', year: data.modelYear }
            }
            setYear(modelYear ?? null);
        }
        if (data.makeDesc !== undefined && data.makeDesc !== "" && data.makeDesc !== null) {
            let makeDesc;
            makeDesc = vehicleMakeList.find((x) => x.makeDesc === data.makeDesc);
            if (makeDesc === undefined) {
                makeDesc = { _id: 'local', makeDesc: data.makeDesc }
            }
            setMake(makeDesc);
        }
        if (data.vehicleColor1 !== undefined && data.vehicleColor1 !== "" && data.vehicleColor1 !== null) {
            let vehicleColor1;
            vehicleColor1 = vehicleColorList.find((x) => x.description === data.vehicleColor1);
            if (vehicleColor1 === undefined) {
                vehicleColor1 = { _id: 'local', description: data.vehicleColor1 }
            }
            setPrimaryColor(vehicleColor1);
        }
        if (data.vehicleColor2 !== undefined && data.vehicleColor2 !== "" && data.vehicleColor2 !== null) {
            let vehicleColor2;
            vehicleColor2 = vehicleColorList.find((x) => x.description === data.vehicleColor2);
            if (vehicleColor2 === undefined) {
                vehicleColor2 = { _id: 'local', description: data.vehicleColor2 }
            }
            setSecondaryColor(vehicleColor2);
        }
        if (data.modelDesc !== undefined && data.modelDesc !== "" && data.modelDesc !== null) {
            let modelDesc;
            modelDesc = vehicleModelsList.find((x) => x.modelDesc === data.modelDesc);
            if (modelDesc === undefined) {
                modelDesc = { _id: 'local', modelDesc: data.modelDesc }
            }
            setVehicleModel(modelDesc);
        }

        setTagState(tagStateList.find((x) => x.state === data?.tagState) ?? null);
        setValue("Vin", data?.vin ?? "");
        setValue("TagNumber", data?.tagNumber ?? "");
        setValue("Notes", data?.Notes ?? "");

        const ownerInfo = data?.ownerInformation;
        setOwnerIdValue(ownerInfo?.OwnerPersonId ?? "");
        setValue("DLNumber", ownerInfo?.DLNumber ?? "");
        setValue("LastName", ownerInfo?.LName ?? "");
        setValue("MiddleName", ownerInfo?.MName ?? "");
        setValue("FirstName", ownerInfo?.FName ?? "");
        setValue("Suffix", ownerInfo?.Suffix ?? "");
        checkOwnerInfo(ownerInfo);
        setOwnerAddressControlValue(ownerInfo);

        const driverInfo = data?.driverInformation;
        setDriverIdValue(driverInfo?.DriverPersonId ?? "");
        setValue("DDLNumber", driverInfo?.DDLNumber ?? "");
        setValue("DLastName", driverInfo?.DLName ?? "");
        setValue("DMiddleName", driverInfo?.DMName ?? "");
        setValue("DFirstName", driverInfo?.DFName ?? "");
        setValue("DSuffix", driverInfo?.DSuffix ?? "");
        checkDriverInfo(driverInfo);
        setDriverAddressControlValue(driverInfo);

        OldData = {
            modelYear: data?.modelYear,
            makeDesc: data?.makeDesc,
            modelDesc: data?.modelDesc,
            tagNumber: data?.tagNumber,
            vehicleColor1: data?.vehicleColor1,
            vehicleColor2: data?.vehicleColor2,
            tagState: data?.tagState,
            vin: data?.vin ?? "",
        };
    };

    const checkOwnerInfo = (data) => {
        if (Object.keys(data).length > 0 && data.Emails?.length > 0) {
            setValue("Email", data?.Emails[0]?.Value);
        } else if (Object.keys(data).length > 0 && data.Email) {
            setValue("Email", data.Email);
        } else {
            setValue("Email", "");
        }

        if (Object.keys(data).length > 0 && data.PhoneNumbers?.length > 0) {
            setValue("Number", data?.PhoneNumbers[0]?.Value);
        } else if (Object.keys(data).length > 0 && data.PhoneNumber) {
            setValue("Number", data?.PhoneNumber);
        } else {
            setValue("Number", "");
        }
    }

    const checkDriverInfo = (data) => {
        if (Object.keys(data).length > 0 && data.Emails?.length > 0) {
            setValue("DEmail", data?.Emails[0]?.Value);
        } else if (Object.keys(data).length > 0 && data.DEmail) {
            setValue("DEmail", data.DEmail);
        } else {
            setValue("DEmail", "");
        }
        if (Object.keys(data).length > 0 && data.PhoneNumbers?.length > 0) {
            setValue("DNumber", data?.PhoneNumbers[0]?.Value);
        } else if (Object.keys(data).length > 0 && data.DPhoneNumber) {
            setValue("DNumber", data?.DPhoneNumber);
        } else {
            setValue("DNumber", "");
        }
    }

    const setControlOwnerValue = (data = {}) => {
        setOwnerIdValue(data?._id ?? "");
        setValue("LastName", data?.LastName ?? "");
        setValue("MiddleName", data?.MiddleName ?? "");
        setValue("FirstName", data?.FirstName ?? "");
        setValue("Suffix", data?.Suffix ?? "");
        checkOwnerInfo(data);
    };

    const setControlDriverValues = (data = {}) => {
        setDriverIdValue(data?._id ?? "");
        setValue("DLastName", data?.LastName ?? "");
        setValue("DMiddleName", data?.MiddleName ?? "");
        setValue("DFirstName", data?.FirstName ?? "");
        setValue("DSuffix", data?.Suffix ?? "");
        setValue("DDLNumber", data.DLNumber);
        checkDriverInfo(data);
    };

    const setOwnerAddressControlValue = (ownerData = {}) => {
        setValue("Add_Number", ownerData.Add_Number ?? "");
        setValue("AddNum_Suf", ownerData.AddNum_Suf ?? "");
        setValue("St_PreDir", ownerData.St_PreDir ?? "");
        setValue("St_Name", ownerData.St_Name ?? "");
        setValue("St_PosTyp", ownerData.St_PosTyp ?? "");
        setValue("St_PosDir", ownerData.St_PosDir ?? "");
        setValue("Building", ownerData.Building ?? "");
        setValue("PlaceType", ownerData.PlaceType ?? ownerData.Addr_Type ?? "");
        setValue("Unit", ownerData.Unit ?? "");
        setValue("Floor", ownerData.Floor ?? "");
        setValue("Post_Comm", ownerData.Post_Comm ?? ownerData.Post_City ?? "");
        setValue("State", ownerData.State ?? "");
        setValue("County", ownerData.County ?? "");
        setValue("Post_Code", ownerData.Post_Code ?? ownerData.Zip_Code ?? "");
        setValue("PostCodeEx", ownerData.PostCodeEx ?? ownerData.Plus_4 ?? "");
        setValue("addressId", ownerData._id ?? "");
    };

    const setDriverAddressControlValue = (data = {}) => {
        const getPrefixedValue = (key, defaultValue = "") => {
            return data[key] ?? data[`D${key}`] ?? defaultValue;
        };

        setValue("DAdd_Number", getPrefixedValue("Add_Number"));
        setValue("DAddNum_Suf", getPrefixedValue("AddNum_Suf"));
        setValue("DSt_PreDir", getPrefixedValue("St_PreDir"));
        setValue("DSt_Name", getPrefixedValue("St_Name"));
        setValue("DSt_PosTyp", getPrefixedValue("St_PosTyp"));
        setValue("DSt_PosDir", getPrefixedValue("St_PosDir"));
        setValue("DBuilding", getPrefixedValue("Building"));
        setValue("DPlaceType", getPrefixedValue("PlaceType", getPrefixedValue("DAddr_Type")));
        setValue("DUnit", getPrefixedValue("Unit"));
        setValue("DFloor", getPrefixedValue("Floor"));
        setValue("DPost_Comm", getPrefixedValue("Post_Comm", getPrefixedValue("DPost_City")));
        setValue("DState", getPrefixedValue("State"));
        setValue("DCounty", getPrefixedValue("County"));
        setValue("DPost_Code", getPrefixedValue("Post_Code", getPrefixedValue("DZip_Code")));
        setValue("DPostCodeEx", getPrefixedValue("PostCodeEx", getPrefixedValue("DPlus_4")));
        setValue("DaddressId", getPrefixedValue("_id"));
    };

    const getChildDataChange = (data) => {
        data.tagNumber = data.tagNumber.split(",")[0].trim();
        dispatch(clearVehicleHistoryData());
        dispatch(getVehicleHistory(data._id));
        setControlValues(data);
    };

    const getOwnerDataChange = (data) => {
        setControlOwnerValue(data);
        setOwnerAddressControlValue(data.ResidenceAddress);
    };

    const getDriverDataChange = (data) => {
        setControlDriverValues(data)
        setDriverAddressControlValue(data.ResidenceAddress);
    };

    const handleOnSelect = (item) => {
        getChildDataChange(item);
    };

    const handleOnClear = () => {
        setDisplayData([]);
        ClearAll();
        
    };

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

    const handleOnOwnerClearAddress = () => {
        setOwnerAddressControlValue({});
    };

    const handleOnOwnerSelectAddress = (data) => {
        setOwnerAddressControlValue(data);
    };

    const handleOnDriverSelectAddress = (data) => {
        setDriverAddressControlValue(data);
    };

    const handleOnDriverClearAddress = () => {
        setDriverAddressControlValue({});
    };

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="lg"
                open={open}
                disableEnforceFocus // Prevent automatic focus management
                disableRestoreFocus // Prevent restoring focus to previously focused element
                aria-labelledby="responsive-dialog-title"
                autoSave={false}
                autoComplete={false}
            >
                <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                    <div>
                        {dialogtitle} {t("vehicleEntry")}
                    </div>
                    <div className="display">
                        <div>
                            <IconButton onClick={handleClose} aria-label="show more">
                                <Icon>close</Icon>
                            </IconButton>
                        </div>
                    </div>
                </DialogTitle>
                <form onSubmit={handleSubmit(onSubmit)} ref={formRef}>
                    <DialogContent dividers>
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={formGridWidth} md={formGridWidth} lg={formGridWidth} xl={formGridWidth} className="mb-4 mt-0">
                                <Grid item xs={12} sm={9} md={9} lg={9} xl={9} style={{ paddingLeft: "0px" }}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="VehicleSearchReactAutoComplete" />} onReset={() => { }}>
                                        <div ref={searchInputRef}>
                                            <VehicleSearchReactAutoComplete
                                                onSelect={handleOnSelect}
                                                handleClear={handleOnClear}
                                                code={props.code}
                                            />
                                        </div>
                                    </ErrorBoundary>
                                </Grid>

                                <Grid container spacing={1} className="mt-4">
                                    <FormTextField
                                        name="Notes"
                                        label={t("narrative")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />
                                </Grid>

                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="FreeFormAutocomplete_Year" />} onReset={() => { }}>
                                            <div ref={vehicleYearRef}>
                                                <FreeFormAutocomplete
                                                    parentCallback={handleYear}
                                                    options={vehicleYearsList || []}
                                                    value={year}
                                                    fieldName={t("year")}
                                                    optionLabel={"year"}
                                                    onKeyDown={handleSelectKeyDownFreeForm}
                                                />
                                            </div>
                                        </ErrorBoundary>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="FreeFormAutocomplete_primaryColor" />} onReset={() => { }}>
                                            <div ref={primaryColorRef} >
                                                <FreeFormAutocomplete
                                                    value={primaryColor}
                                                    parentCallback={handlePrimaryColor}
                                                    options={vehicleColorList || []}
                                                    fieldName={t("primaryColor")}
                                                    optionLabel={"description"}
                                                    onKeyDown={handleSelectKeyDownFreeForm}
                                                />
                                            </div>
                                        </ErrorBoundary>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="FreeFormAutocomplete_primaryColor" />} onReset={() => { }}>
                                            <div ref={secondaryColorRef}>
                                                <FreeFormAutocomplete
                                                    value={secondaryColor}
                                                    parentCallback={handleSecondaryColor}
                                                    options={vehicleColorList || []}
                                                    fieldName={t("secondaryColor")}
                                                    optionLabel={"description"}
                                                    onKeyDown={handleSelectKeyDownFreeForm}
                                                />
                                            </div>
                                        </ErrorBoundary>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="FreeFormAutocomplete_primaryColor" />} onReset={() => { }}>
                                            <div ref={makeRef}>
                                                <FreeFormAutocomplete
                                                    value={make}
                                                    parentCallback={handleMake}
                                                    options={vehicleMakeList || []}
                                                    fieldName={t("make")}
                                                    optionLabel={"makeDesc"}
                                                    onKeyDown={handleSelectKeyDownFreeForm}
                                                />
                                            </div>
                                        </ErrorBoundary>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="FreeFormAutocomplete_primaryColor" />} onReset={() => { }}>
                                            <div ref={modelRef}>
                                                <FreeFormAutocomplete
                                                    value={vehicleModel}
                                                    parentCallback={handleVehicleModel}
                                                    options={modelList || []}
                                                    fieldName={t("model")}
                                                    optionLabel={"modelDesc"}
                                                    onKeyDown={handleSelectKeyDownFreeForm}
                                                />
                                            </div>
                                        </ErrorBoundary>
                                    </Grid>

                                    <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_postDir" />} onReset={() => { }}>
                                            <div ref={STRef}>
                                                <CommonAutocomplete
                                                    parentCallback={handleTagState}
                                                    options={tagStateList || []}
                                                    value={tagState}
                                                    fieldName={t("st")}
                                                    optionLabel={"state"}
                                                    onKeyDown={handleKeyDown}
                                                />
                                            </div>
                                        </ErrorBoundary>
                                    </Grid>
                                    <FormTextField
                                        name="TagNumber"
                                        label={t("tag")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />
                                    <FormTextField
                                        name="Vin"
                                        label={t("vin")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />
                                </Grid>

                                <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                    <Box sx={{ display: "flex", alignItems: "center", height: "100%" }}>
                                        <Typography variant="subtitle2">
                                            {t("ownerInformation")}:
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={1} className="mb-4 mt-4">
                                    </Grid>
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={9} md={9} lg={9} xl={9}>
                                        <ErrorBoundary
                                            FallbackComponent={(props) => <ErrorPage {...props} componentName="PersonSearchReactAutoComplete" />} onReset={() => { }}>
                                            <PersonSearchReactAutoComplete
                                                onSelect={getOwnerDataChange}
                                                handleClear={handleOnClear}
                                                code={props.code}
                                            />
                                        </ErrorBoundary>
                                    </Grid>
                                    <FormTextField
                                        name="FirstName"
                                        label={t("firstName")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />
                                    <FormTextField
                                        name="MiddleName"
                                        label={t("middleName")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />
                                    <FormTextField
                                        name="LastName"
                                        label={t("lastName")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}
                                    />
                                    <FormTextField
                                        name="Email"
                                        label={t("email")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
                                    />
                                    <FormTextField
                                        name="Number"
                                        label={t("number")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                    />
                                    <FormTextField
                                        name="Suffix"
                                        label={t("suffix")}
                                        control={control}
                                        required={false}
                                        gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                    />

                                    {/*Owner Adddress fields */}
                                    <Grid container spacing={1} className="ml-2 mb-8 mt-4">
                                        <Grid item xs={12} sm={9} md={9} lg={9} xl={9}>
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CommonAddressReactAutoComplete" />} onReset={() => { }}>
                                                <CommonAddressReactAutoComplete
                                                    onSelect={handleOnOwnerSelectAddress}
                                                    handleClear={handleOnOwnerClearAddress}
                                                />
                                            </ErrorBoundary>
                                        </Grid>
                                    </Grid>
                                    <Grid container spacing={1} className="ml-2 mb-8">
                                        <FormTextField
                                            name="Add_Number"
                                            label={t("addrNumber")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="AddNum_Suf"
                                            label={t("numSuffix")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="St_PreDir"
                                            label={t("preDirection")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="St_Name"
                                            label={t("streetName")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="St_PosTyp"
                                            label={t("streetType")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="St_PosDir"
                                            label={t("postDirection")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                    </Grid>
                                    <Grid container spacing={1} className="ml-2 mb-8">
                                        <FormTextField
                                            name="PlaceType"
                                            label={t("unitType")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="Unit"
                                            label={t("unitID")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="Building"
                                            label={t("buildingName")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                        />
                                        <FormTextField
                                            name="Floor"
                                            label={t("floor")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                    </Grid>
                                    <Grid container spacing={1} className="ml-2 mb-8">
                                        <FormTextField
                                            name="Post_Comm"
                                            label={t("cityName")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                        />
                                        <FormTextField
                                            name="State"
                                            label={t("state")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="County"
                                            label={t("county")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
                                        />
                                        <FormTextField
                                            name="Post_Code"
                                            label={t("zip")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                        <FormTextField
                                            name="PostCodeEx"
                                            label={t("zipPlus4")}
                                            control={control}
                                            required={false}
                                            gridProps={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }}
                                        />
                                    </Grid>
                                    {/* End of address fields */}
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                        <Box sx={{ display: "flex", alignItems: "center", height: "100%" }}>
                                            <Typography variant="subtitle2">
                                                {t("driverInformation")}:
                                            </Typography>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={2.5} lg={2.5} xl={2.5}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={sameAsOwner.checkedA}
                                                    onChange={handleChange}
                                                    name="checkedA"
                                                />
                                            }
                                            label={t("sameAsOwner")}
                                        />
                                    </Grid>
                                </Grid>
                                <Grid item xs={12} sm={9} md={9} lg={9} xl={9} style={{ paddingLeft: "0px" }}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="PersonSearchReactAutoComplete" />} onReset={() => { }}>
                                        <PersonSearchReactAutoComplete
                                            onSelect={getDriverDataChange}
                                            handleClear={handleOnClear}
                                            code={props.code}
                                        />
                                    </ErrorBoundary>
                                </Grid>
                                <Grid container spacing={1} className="mb-4 mt-4">
                                    <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                                        <Controller
                                            name="DFirstName"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("firstName")}
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: Boolean(field.value) }}
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                                        <Controller
                                            name="DMiddleName"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("middleName")}
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: Boolean(field.value) }}
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                                        <Controller
                                            name="DLastName"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("lastName")}
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: Boolean(field.value) }}
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                        <Controller
                                            name="DEmail"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("email")}
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: Boolean(field.value) }}
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                        <Controller
                                            name="DNumber"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("number")}
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: Boolean(field.value) }}
                                                />
                                            )}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                        <Controller
                                            name="DSuffix"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("suffix")}
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: Boolean(field.value) }}
                                                />
                                            )}
                                        />
                                    </Grid>
                                    {/*Driver Adddress fields */}
                                    <Grid container spacing={1} className="ml-2 mb-8 mt-4">
                                        <Grid item xs={12} sm={9} md={9} lg={9} xl={9}>
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CommonAddressReactAutoComplete" />} onReset={() => { }}>
                                                <CommonAddressReactAutoComplete
                                                    onSelect={handleOnDriverSelectAddress}
                                                    handleClear={handleOnDriverClearAddress}
                                                />
                                            </ErrorBoundary>
                                        </Grid>
                                    </Grid>
                                    <Grid container spacing={1} className="ml-2 mb-8">
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DAdd_Number"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        autoComplete="off"
                                                        className="w-full"
                                                        type="text"
                                                        label={t("addrNumber")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DAddNum_Suf"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        autoComplete="off"
                                                        type="text"
                                                        label={t("numSuffix")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DSt_PreDir"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        autoComplete="off"
                                                        type="text"
                                                        label={t("preDirection")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DSt_Name"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("streetName")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DSt_PosTyp"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("streetType")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DSt_PosDir"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("postDirection")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                    </Grid>
                                    <Grid container spacing={1} className="ml-2 mb-8">
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DPlaceType"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("unitType")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DUnit"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("unitID")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                            <Controller
                                                name="DBuilding"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("buildingName")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DFloor"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("floor")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                    </Grid>
                                    <Grid container spacing={1} className="ml-2 mb-8">
                                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                            <Controller
                                                name="DPost_Comm"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("cityName")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DState"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("state")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                            <Controller
                                                name="DCounty"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("county")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DPost_Code"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("zip")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="DPostCodeEx"
                                                control={control}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="text"
                                                        label={t("zipPlus4")}
                                                        variant="outlined"
                                                        InputLabelProps={{ shrink: Boolean(field.value) }}
                                                    />
                                                )}
                                            />
                                        </Grid>
                                    </Grid>
                                    {/* End of address fields */}

                                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                        <Controller
                                            name="DDLNumber"
                                            control={control}
                                            render={({ field }) => (
                                                <TextField
                                                    {...field}
                                                    className="w-full"
                                                    type="text"
                                                    label={t("dlNumber")}
                                                    variant="outlined"
                                                    InputLabelProps={{ shrink: Boolean(field.value) }}
                                                />
                                            )}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>
                            {
                                RecentVehicleUsedEntities.length > 0 &&
                                <Grid item xs={12} sm={recentGridWidth} md={recentGridWidth} lg={recentGridWidth} xl={recentGridWidth}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="UserRecentEntities_Vehicle" />} onReset={() => { }} >
                                        <UserRecentEntities vehicle={RecentVehicleUsedEntities} vehicleSelected={handleOnSelect} />
                                    </ErrorBoundary>
                                </Grid>
                            }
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
                            type="submit"
                            color="primary"
                            autoFocus
                            variant="contained"
                        >
                            {t("save")}
                        </Button>
                        <Button
                            autoFocus
                            onClick={handleClose}
                            color="primary"
                            variant="contained"
                        >
                            {t("cancel")}
                        </Button>
                    </DialogActions>
                </form>
                {vehicleHistoryData.length > 0 &&
                    <Accordion
                        expanded={expanded}
                        onChange={handleExpandChange('panel1')}
                        TransitionProps={{ unmountOnExit: true }}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls="panel1a-content"
                            id="panel1a-header"
                        >
                            <DialogTitle style={{ height: '40px' }} id="responsive-dialog-title">
                                <div>
                                    {t("vehicleChangeHistory")}
                                </div>
                            </DialogTitle>
                        </AccordionSummary>
                        <AccordionDetails expandIcon={<ExpandMoreIcon />}>
                            <Typography className="modelContentDiv">
                                <DialogContent dividers>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="UserEntityHistory" />} onReset={() => { }} >
                                        <UserEntityHistory userEntityHistoryData={vehicleHistoryData} />
                                    </ErrorBoundary>
                                </DialogContent>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                }
            </Dialog>
        </div >
    );
});

export default AddCitationVehicle;