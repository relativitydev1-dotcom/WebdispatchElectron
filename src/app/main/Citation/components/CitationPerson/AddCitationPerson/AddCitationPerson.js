import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { Controller, useForm } from "react-hook-form";
import { TextField } from "@mui/material";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import "./AddCitationPerson.css";
import { makeStyles } from "@mui/styles";
import { createCitationPerson, getPersonHistory, clearPersonhistory, getRecentUsedEntities } from "../../../../store/personCitationSlice";
import { getTypes } from "src/app/main/store/incidentSlice";
import IconButton from '@mui/material/IconButton';
import Icon from '@mui/material/Icon';
import { checkDifferentObject, checkValueEmptyOrNull, sanitizeProperty, isEmptyOrNull } from "src/app/main/utils/utils";
import UserRecentEntities from 'src/app/main/SharedComponents/UserRecentEntities/UserRecentEntities';
import UserEntityHistory from "src/app/main/SharedComponents/UserEntityHistory/UserEntityHistory";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Typography from '@mui/material/Typography';
import CommonAutocomplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import CommonAddressReactAutoComplete from "src/app/main/SharedComponents/CommonAddressReactAutoComplete/CommonAddressReactAutoComplete";
import PersonSearchReactAutoComplete from "src/app/main/SharedComponents/SharedFormFields/PersonSearchReactAutoComplete";
import DrivingLicenses from "src/app/main/SharedComponents/DrivingLicenses/DrivingLicenses";
import { setAddressValidated } from "src/app/main/store/PersonIncidentSlice";
import CommonButton from "src/app/main/SharedComponents/CommonButton/CommonButton";
import DisplayLables from "src/app/main/SharedComponents/DisplayLables/DisplayLables";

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

let controlEnterFlag = true;
let selectedOldPersonObjValue = [];
let SelectedAddress;
let OfficeAddress = null;

const AddCitationPerson = forwardRef((props, ref) => {
    const { t } = useTranslation("languageConfig");
    const dispatch = useDispatch();

    const searchInputRef = useRef(null);
    const searchByNameRef = useRef(null);
    const searchGlobalInputRef = useRef(null);
    const lastNameInputRef = useRef(null);
    const formRef = useRef(null);
    const classes = useStyles();

    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
        mode: "onChange"
    });

    const [open, setOpen] = React.useState(false);
    const [editData, setEditData] = React.useState(null);
    const [personIdValue, setPersonIdValue] = React.useState(null);
    const [addressId, setAddressId] = React.useState(null);
    const [dialogtitle, setdialogtitle] = React.useState("");
    const [sexValue, setSexValue] = useState(null);
    const [ethnicityValue, setEthnicityValue] = useState(null);
    const [raceValue, setRaceValue] = useState(null);
    const [eyeColorValue, setEyeColorValue] = useState(null);
    const [hairColor, setHairColor] = useState(null);
    const [idTypeValue, setidTypeValue] = React.useState(null);
    const [emailTypeValue, setEmailTypeValue] = React.useState(null);
    const [phoneNumberTypeTypeValue, setPhoneNumTypeValue] = React.useState(null);
    const [toggleValue, setToggleValue] = React.useState(false);
    const [selectedAddressEntity, setSelectedAddressEntity] = React.useState(null);
    const [date, setDate] = useState(null);
    const [searchData, setSearchData] = React.useState(null);
    const [uniqueID, setUniqueID] = React.useState(null);
    const [addressSelectedFromAutoComplete, setAddressSelectedFromAutoComplete] = React.useState(null);
    const [tabValue, setTabValue] = React.useState(2);
    const [isAddressValidated, setIsAddressValidated] = React.useState(false);
    const [editButtonFlag, setButtonEditFlag] = React.useState(false);

    const onChangeSex = (event, value) => { setSexValue(value); };
    const onChangeEthnicity = (event, value) => { setEthnicityValue(value); };
    const onChangeRace = (event, value) => { setRaceValue(value); };
    const onChangeHairColor = (event, value) => { setHairColor(value); };
    const onChangeEyeColorValue = (event, value) => { setEyeColorValue(value); };

    const handleClickOpen1 = () => {
        setOpen(true);
        dispatch(getRecentUsedEntities(props.code));
    };

    const handleClose = () => {
        setOpen(false);
        ClearAll();
    };

    useImperativeHandle(ref, () => ({
        handleClickOpen(dialogtitle, data, type) {
            setEditData(data);
            setdialogtitle(dialogtitle);
            setAddressId(null)
            ClearAll();
            handleClickOpen1();
        },
    }));

    const user = useSelector(({ auth }) => auth.user);
    const ndxData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData);
    const selectedGlobalSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.selectedGlobalSearchData);
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const globalPersonData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.globalPersonData);
    const incident = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.dropdownTypes);
    const personHistoryData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.personCitation.personHistoryData);
    const RecentPersonUsedEntities = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.SetRecentPersonEntityData);
    const RecentAddressUsedEntities = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.SetRecentAddressEntityData);

    useEffect(() => {
        if (editData !== null && editData !== undefined && editData.length !== 0) {
            setButtonEditFlag(true);
            setControlValue(editData);
        }
    }, [editData]);

    const setSearchedData = (searchData) => {
        setControlValue(searchData);
        dispatch(getPersonHistory(searchData?._id ?? searchData?.personId));
        OfficeAddress = searchData?.OfficeAddress ?? null;
    };

    useEffect(() => {
        if (searchData !== null && searchData !== undefined) {
            setSearchedData(searchData);
        }
    }, [searchData]);

    useEffect(() => {
        if (selectedGlobalSearchData?.length > 0) {
            setSearchedData(selectedGlobalSearchData[0]);
        }
    }, [selectedGlobalSearchData]);

    useEffect(() => {
        if (selectedAddressEntity !== null && searchData !== null) {
            setSearchData({
                ...searchData,
                ResidenceAddress: selectedAddressEntity
            });
        } else if (selectedAddressEntity !== null) {
            // If searchData is null but we have an address, create new object
            setSearchData({
                ResidenceAddress: selectedAddressEntity
            });
        }
    }, [selectedAddressEntity]);

    useEffect(() => {
        if (tabValue === 2) {
            if (searchData?.itemFrom === "Local") {
                setSearchedData(searchData);
            }
            if (searchInputRef.current) {
                const input = searchInputRef.current.querySelector("input");
                if (input) {
                    input.focus();
                }
            }
        }
        if (tabValue === 3) {
            if (searchData?.itemFrom === "Global") {
                setSearchedData(searchData);
            }
            if (searchGlobalInputRef.current) {
                const input = searchGlobalInputRef.current.querySelector("input");
                if (input) {
                    input.focus();
                }
            }
        }
        if (tabValue === 4) {
            clearFormValues();
            if (lastNameInputRef.current) {
                lastNameInputRef.current.focus();
            }
        }
    }, [tabValue]);

    const onChangePhoneType = (event, newValue) => {
        setPhoneNumTypeValue(newValue);
    };

    const onChangeEmailType = (event, newValue) => {
        setEmailTypeValue(newValue);
    };

    const onChangeIdType = (event, newValue) => {
        setidTypeValue(newValue);
    };

    const setPersonAddressControlValue = (data = {}) => {
        setValue("addUniqueId", data.uniqueId ?? "");
        setValue("Add_Number", data.Add_Number ?? "");
        setValue("AddNum_Suf", data.AddNum_Suf ?? "");
        setValue("St_PreDir", data.St_PreDir ?? "");
        setValue("St_Name", data.St_Name ?? "");
        setValue("St_PosTyp", data.St_PosTyp ?? "");
        setValue("St_PosDir", data.St_PosDir ?? "");
        setValue("Building", data.Building ?? "");
        setValue("PlaceType", data.PlaceType ?? data.Addr_Type ?? "");
        setValue("Unit", data.Unit ?? "");
        setValue("Floor", data.Floor ?? "");
        setValue("Post_Comm", data.Post_Comm ?? data.Post_City ?? "");
        setValue("State", data.State ?? "");
        setValue("County", data.County ?? "");
        setValue("Post_Code", data.Post_Code ?? data.Zip_Code ?? "");
        setValue("PostCodeEx", data.PostCodeEx ?? data.Plus_4 ?? "");
        setAddressId(data._id ?? "");
        if (data._id) {
            SelectedAddress = {
                _id: data._id,
                Add_Number: sanitizeProperty(data.Add_Number),
                AddNum_Suf: sanitizeProperty(data.AddNum_Suf),
                St_PreDir: sanitizeProperty(data.St_PreDir),
                St_Name: sanitizeProperty(data.St_Name),
                St_PosTyp: sanitizeProperty(data.St_PosTyp),
                St_PosDir: sanitizeProperty(data.St_PosDir),
                Building: sanitizeProperty(data.Building),
                PlaceType: sanitizeProperty(data.PlaceType ?? data.Addr_Type),
                Unit: sanitizeProperty(data.Unit),
                Floor: sanitizeProperty(data.Floor),
                Post_Comm: sanitizeProperty(data.Post_Comm ?? data.Post_City),
                State: sanitizeProperty(data.State),
                County: sanitizeProperty(data.County),
                Post_Code: sanitizeProperty(data.Post_Code ?? data.Zip_Code),
                PostCodeEx: sanitizeProperty(data.PostCodeEx ?? data.Plus_4),
            };
        }
    };

    const handleDate = (event) => {
        setDate(event);
        if (!event) return '';
        const diff = new Date() - new Date(event);
        const ageInYears = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
        setValue("Age", ageInYears.toString());
    }

    const setControlValue = (data) => {
        if (
            (tabValue === 2 && data?.itemFrom === "Local") ||
            (tabValue === 3 && data?.itemFrom === "Global") ||
            (tabValue === 5 && data?.itemFrom === "Recent")
        ) {
            setCommonPersonValues(data);
        }
        // If we're in manual entry tab or wrong search tab, clear the form
        else if (
            tabValue === 4 ||
            (tabValue === 2 && data?.itemFrom === "Local") ||
            (tabValue === 3 && data?.itemFrom === "Global") ||
            (tabValue === 5 && data?.itemFrom === "Recent")
        ) {
            clearFormValues();
        }
    };

    const setCommonPersonValues = (data) => {
        selectedOldPersonObjValue = data;
        setUniqueID(!isEmptyOrNull(data.PersonKey) ? data.PersonKey : null);
        setPersonIdValue(data.PersonUniqueId ?? data._id ?? data.personId);
        setValue("LastName", checkValueEmptyOrNull(data.LastName));
        setValue("FirstName", checkValueEmptyOrNull(data.FirstName));
        setValue("MiddleName", checkValueEmptyOrNull(data.MiddleName));
        setValue("Suffix", checkValueEmptyOrNull(data.Suffix));
        if (data.DateOfBirth !== "" && data.DateOfBirth !== null && data.DateOfBirth !== undefined) {
            setDate(sanitizeProperty(new Date(data.DateOfBirth)));
        }
        setValue("Age", checkValueEmptyOrNull(data.Age));
        setRaceValue(ndxData?.NDX_RACCodeType?.find((x) => x.Code === data.Race) ?? null);
        setSexValue(ndxData?.NDX_SEXCodeType?.find((x) => x.Code === data.Sex) ?? null);
        setEthnicityValue(ndxData?.NDX_EthnicityCodeType?.find((x) => x.Code === data.Ethnicity) ?? null);
        setEyeColorValue(ndxData?.NDX_EYECodeType?.find((x) => x.Code === data?.Eyes) ?? null);
        setHairColor(ndxData?.NDX_HAIRCodeType?.find((x) => x.Code === data?.Hair) ?? null);
        setValue("Height", checkValueEmptyOrNull(data.Height));
        setValue("Weight", checkValueEmptyOrNull(data.Weight));

        const idTypeObj = incident.IdData && incident.IdData.find(x => x.name === data.IdType);
        setidTypeValue(checkValueEmptyOrNull(idTypeObj));

        const emailTypeObj = incident.EmailData && incident.EmailData.find(x => x.name === data.EmailType);
        setEmailTypeValue(checkValueEmptyOrNull(emailTypeObj));

        const phoneTypeObj = incident.PhoneData && incident.PhoneData.find(x => x.name === data.PhoneNumberType);
        setPhoneNumTypeValue(checkValueEmptyOrNull(phoneTypeObj));

        setValue("PhoneNumber", checkValueEmptyOrNull(data.PhoneNumber));
        setValue("IdNumber", checkValueEmptyOrNull(data.IdNumber));
        setValue("Email", checkValueEmptyOrNull(data.Email));

        // Handle Address Data
        const addressData = data?.ResidenceAddress;
        setPersonAddressControlValue(addressData);
    };

    const clearFormValues = () => {
        setValue("LastName", "");
        setValue("FirstName", "");
        setValue("MiddleName", "");
        setValue("Suffix", "");
        setDate(null);
        setValue("DateOfBirth", "");
        setValue("Age", "");
        setValue("Race", "");
        setValue("Sex", "");
        setValue("Ethnicity", "");
        setValue("Height", "");
        setValue("Weight", "");
        setValue("Hair", "");
        setValue("Eyes", "");
        setValue("PhoneNumber", "");
        setValue("IdNumber", "");
        setValue("Email", "");
        setValue("Add_Number", "");
        setValue("AddNum_Suf", "");
        setValue("St_PreDir", "");
        setValue("St_Name", "");
        setValue("St_PosTyp", "");
        setValue("St_PosDir", "");
        setValue("Building", "");
        setValue("Addr_Type", "");
        setValue("Unit", "");
        setValue("Floor", "");
        setValue("Post_City", "");
        setValue("State", "");
        setValue("Zip_Code", "");
        setValue("Plus_4", "");
        setidTypeValue("");
        setEmailTypeValue("");
        setPhoneNumTypeValue("");
        SelectedAddress = {};
        setAddressId(null);
        setPersonAddressControlValue({});
        setButtonEditFlag(false);
        setRaceValue(null);
        setSexValue(null);
        setEthnicityValue(null);
        setHairColor(null);
        setEyeColorValue(null);
    };

    const ClearAll = () => {
        clearFormValues();
        setSearchData(null);
        SelectedAddress = {};
        setAddressId(null);
        setUniqueID(null);
        setAddressSelectedFromAutoComplete(null);
        dispatch(clearPersonhistory());
        setSelectedAddressEntity(null);
        selectedOldPersonObjValue = null;
        setTabValue(2);
        dispatch(setAddressValidated({ validate: false, unableToValidate: true }));
        setButtonEditFlag(false);
        setEditData(null);
        setRaceValue(null);
        setSexValue(null);
        setEthnicityValue(null);
        setHairColor(null);
        setEyeColorValue(null);
    };

    const onSubmit = (model) => {
        const uniqueId = Date.now().toString(36) + Math.random().toString(36).substring(2);

        const formatAddress = (data) => ({
            _id: addressId,
            uniqueId: data.addUniqueId !== "" ? data.addUniqueId : uniqueId,
            Add_Number: checkValueEmptyOrNull(data.Add_Number),
            AddNum_Suf: checkValueEmptyOrNull(data.AddNum_Suf),
            St_PreDir: checkValueEmptyOrNull(data.St_PreDir),
            St_Name: checkValueEmptyOrNull(data.St_Name),
            St_PosTyp: checkValueEmptyOrNull(data.St_PosTyp),
            St_PosDir: checkValueEmptyOrNull(data.St_PosDir),
            Building: checkValueEmptyOrNull(data.Building),
            PlaceType: checkValueEmptyOrNull(data.PlaceType),
            Unit: checkValueEmptyOrNull(data.Unit),
            Floor: checkValueEmptyOrNull(data.Floor),
            Post_Comm: checkValueEmptyOrNull(data.Post_Comm),
            State: checkValueEmptyOrNull(data.State),
            County: checkValueEmptyOrNull(data.County),
            Post_Code: checkValueEmptyOrNull(data.Post_Code),
            PostCodeEx: checkValueEmptyOrNull(data.PostCodeEx),
        });

        const formatAddressString = (data) =>
            [data?.Add_Number, data?.AddNum_Suf, data?.St_PreDir, data?.St_Name, data?.St_PosTyp, data?.St_PosDir, data?.Building,
            data?.PlaceType, data?.Unit, data?.Floor, data?.Post_Comm, data?.State, data?.County, data?.Post_Code, data?.PostCodeEx]
                .map(checkValueEmptyOrNull).join(', ');

        const formatPersonData = (data, address, isEdit = false) => ({
            personId: personIdValue,
            PersonKey: uniqueId,
            LastName: checkValueEmptyOrNull(data?.LastName),
            FirstName: checkValueEmptyOrNull(data?.FirstName),
            MiddleName: checkValueEmptyOrNull(data?.MiddleName),
            Suffix: checkValueEmptyOrNull(data?.Suffix),
            DateOfBirth: checkValueEmptyOrNull(date),
            Age: checkValueEmptyOrNull(data?.Age),
            Race: checkValueEmptyOrNull(raceValue?.Code ?? null),
            Sex: checkValueEmptyOrNull(sexValue?.Code ?? null),
            Ethnicity: checkValueEmptyOrNull(ethnicityValue?.Code ?? null),
            Height: checkValueEmptyOrNull(data?.Height),
            Weight: checkValueEmptyOrNull(data?.Weight),
            Hair: checkValueEmptyOrNull(hairColor?.Code ?? null),
            Eyes: checkValueEmptyOrNull(eyeColorValue?.Code ?? null),
            IdType: checkValueEmptyOrNull(idTypeValue?.name ?? null),
            EmailType: checkValueEmptyOrNull(emailTypeValue?.name ?? null),
            PhoneNumberType: checkValueEmptyOrNull(phoneNumberTypeTypeValue?.name ?? null),
            PhoneNumber: checkValueEmptyOrNull(data?.PhoneNumber),
            IdNumber: checkValueEmptyOrNull(data?.IdNumber),
            Email: checkValueEmptyOrNull(data?.Email),
            citationId: selectedCitationCall._id,
            code: props.code,
            ResidenceAddress: address,
            isEdit
        });

        const PersonAddress = formatAddress(model);
        const OldPersonAddress = formatAddressString(SelectedAddress);
        const NewPersonAddress = formatAddressString(model);

        let personHistoryToAdd = null;
        let oldValue = null;

        //For History
        const NewPersonData = formatPersonData(model, NewPersonAddress);
        if (personIdValue) {
            oldValue = formatPersonData(selectedOldPersonObjValue, OldPersonAddress);
            const personHistory = checkDifferentObject(oldValue, NewPersonData);

            personHistoryToAdd = personHistory && Object.keys(personHistory).length ? {
                fieldChanged: Object.keys(personHistory),
                oldValues: Object.values(personHistory),
                modifiedBy: user.data.fullName,
                modifiedByEmail: user.data.email,
                modifiedByUserId: user.data.id,
            } : {};
        }

        const PersonData = formatPersonData(model, PersonAddress);
        PersonData.isEdit = oldValue !== null ? (JSON.stringify(oldValue) !== JSON.stringify(NewPersonData) && oldValue.personId != null) : false;

        dispatch(createCitationPerson(
            PersonData, personHistoryToAdd, OfficeAddress
        ));

        handleClose();
    };

    const handleToggleChange = (event) => {
        setToggleValue(event.target.checked);
        dispatch(getTypes());
    };

    const [expanded, setExpanded] = React.useState(false);

    const handleChange = panel => (event, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    useEffect(() => {
        if (open) {
            const timer = setTimeout(() => {
                if (searchByNameRef.current) {
                    const inputElement = searchByNameRef.current.querySelector('input');
                    if (inputElement) {
                        inputElement.focus();
                    }
                }
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [open]);

    const handleOnSelect = (item) => {
        if (item.itemFrom === "Recent") {
            setTabValue(5); // Set to Recent tab
            const itemWithSource = {
                ...item,
                itemFrom: "Recent"
            };
            setSearchData(itemWithSource);
        } else {
            // Your existing logic for other sources
            // const itemWithSource = {
            //     ...item,
            //     itemFrom: toggleValue === false ? "Local" : "Global"
            // };
            const itemWithSource = {
                ...item,
                itemFrom:
                    tabValue === 2
                        ? "Local"
                        : tabValue === 3
                            ? "Global"
                            : tabValue === 5
                                ? "Recent"
                                : null,
            };
            setSearchData(itemWithSource);
        }
    };

    const handleOnClear = () => {
        setSearchData(null);
    };

    const handleOnClearAddress = () => {
        setAddressSelectedFromAutoComplete(null);
        setPersonAddressControlValue({});
    };

    const handleOnSelectAddress = (data) => {
        setAddressSelectedFromAutoComplete(data);
        setPersonAddressControlValue(data);
    };

    const handleTabChange = (newValue) => {
        setTabValue(newValue);
    };

    const SetControlEnterFlag = (value) => {
        controlEnterFlag = value;
    };

    const displayTextBoxes = () => {
        setButtonEditFlag(true);
        setSearchedData(searchData);
    };

    const manualEntry = () => {
        return (
            <>
                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <Controller
                                name="LastName"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("lastName")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <Controller
                                name="FirstName"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("firstName")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <Controller
                                name="MiddleName"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("middleName")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Suffix"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        autoComplete="off"
                                        type="text"
                                        label={t("suffix")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>

                    {/* Adddress fields */}
                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="ReactAutoCompleteSearch" />} onReset={() => { }}>
                                <CommonAddressReactAutoComplete
                                    onSelect={handleOnSelectAddress}
                                    handleClear={handleOnClearAddress}
                                />
                            </ErrorBoundary>
                        </Grid>
                    </Grid>
                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Add_Number"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        autoComplete="off"
                                        className="w-full"
                                        type="text"
                                        label={t("addrNumber")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="AddNum_Suf"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        autoComplete="off"
                                        type="text"
                                        label={t("numSuffix")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="St_PreDir"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        autoComplete="off"
                                        type="text"
                                        label={t("preDirection")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="St_Name"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("streetName")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="St_PosTyp"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("streetType")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="St_PosDir"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("postDirection")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>
                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="PlaceType"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("unitType")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Unit"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("unitID")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <Controller
                                name="Building"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("buildingName")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Floor"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("floor")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>
                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <Controller
                                name="Post_Comm"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("cityName")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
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
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <Controller
                                name="County"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("county")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Post_Code"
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
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="PostCodeEx"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("zipPlus4")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>

                    {/* End of address fields */}

                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <DesktopDatePicker
                                name="DateOfBirth"
                                label={t('dateOfBirth')}
                                inputFormat="MM/dd/yyyy"
                                defaultDate={" "}
                                value={date}
                                onChange={handleDate}
                                renderInput={(field) => <TextField  {...field} />}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Age"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("age")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>
                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={5} lg={5} xl={5}>
                            <CommonAutocomplete
                                value={raceValue}
                                parentCallback={onChangeRace}
                                options={ndxData?.NDX_RACCodeType || []}
                                fieldName={t("race")}
                                optionLabel={"Description"}
                                onKeyDown={handleKeyDown}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <CommonAutocomplete
                                parentCallback={onChangeSex}
                                options={ndxData?.NDX_SEXCodeType || []}
                                value={sexValue}
                                fieldName={t("sex")}
                                optionLabel={"Description"}
                                onKeyDown={handleKeyDown}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                            <CommonAutocomplete
                                value={ethnicityValue}
                                parentCallback={onChangeEthnicity}
                                options={ndxData?.NDX_EthnicityCodeType || []}
                                fieldName={t("ethnicity")}
                                optionLabel={"Description"}
                                onKeyDown={handleKeyDown}
                            />
                        </Grid>
                    </Grid>

                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Height"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("height")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                            <Controller
                                name="Weight"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("weight")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                            <CommonAutocomplete
                                value={hairColor}
                                parentCallback={onChangeHairColor}
                                options={ndxData?.NDX_HAIRCodeType || []}
                                fieldName={t("hair")}
                                optionLabel={"Description"}
                                onKeyDown={handleKeyDown}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                            <CommonAutocomplete
                                value={eyeColorValue}
                                parentCallback={onChangeEyeColorValue}
                                options={ndxData?.NDX_EYECodeType || []}
                                fieldName={t("eyes")}
                                optionLabel={"Description"}
                                onKeyDown={handleKeyDown}
                            />
                        </Grid>
                    </Grid>

                    <Grid Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                            <FormControl
                                variant="outlined"
                                className={classes.formControl}
                            >
                                <CommonAutocomplete
                                    value={phoneNumberTypeTypeValue}
                                    parentCallback={onChangePhoneType}
                                    options={incident.PhoneData || []}
                                    fieldName={t("phoneType")}
                                    optionLabel={"name"}
                                    onKeyDown={handleKeyDown}
                                />
                            </FormControl>
                        </Grid>

                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                            <Controller
                                name="PhoneNumber"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("phoneNumber")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>

                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                            <FormControl
                                variant="outlined"
                                className={classes.formControl}
                            >
                                <CommonAutocomplete
                                    value={idTypeValue}
                                    parentCallback={onChangeIdType}
                                    options={incident.IdData || []}
                                    fieldName={t("idType")}
                                    optionLabel={"name"}
                                    onKeyDown={handleKeyDown}
                                />
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                            <Controller
                                name="IdNumber"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("idNumber")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>

                    <Grid container spacing={1} className="mb-8">
                        <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                            <FormControl
                                variant="outlined"
                                className={classes.formControl}
                            >
                                <CommonAutocomplete
                                    value={emailTypeValue}
                                    parentCallback={onChangeEmailType}
                                    options={incident.EmailData || []}
                                    fieldName={t("emailType")}
                                    optionLabel={"name"}
                                    onKeyDown={handleKeyDown}
                                />
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                            <Controller
                                name="Email"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("email")}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                    </Grid>
                </Grid>
            </>
        )
    }

    const displaySearchedData = () => {
        // Don't show anything in manual entry tab
        if (tabValue === 4) {
            return manualEntry();
        }

        // Map tab values to their corresponding itemFrom values
        const tabToItemMap = {
            2: "Local",
            3: "Global",
            5: "Recent",
        };

        const expectedItemFrom = tabToItemMap[tabValue];

        // Return null if tab not found in map or searchData doesn't match expected source
        if (!expectedItemFrom || searchData?.itemFrom !== expectedItemFrom) {
            return null;
        }

        return (
            <div className="flex flex-row justify-between">
                {editButtonFlag ? (
                    <>{manualEntry()}</>
                ) : (
                    <Grid
                        item
                        xs={12}
                        sm={12}
                        md={12}
                        lg={12}
                        xl={12}
                        style={{ display: "flex" }}
                        className="pb-4"
                    >
                        {searchData !== null && (
                            <>
                                <Grid item xs={12} sm={9} md={9} lg={9} xl={9}>
                                    <DisplayLables editButtonData={searchData} />
                                </Grid>
                            </>
                        )}
                    </Grid>
                )}
            </div>
        );
    };

    const RecentEntitiesComponent = useMemo(
        () => (
            <ErrorBoundary
                FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="UserRecentEntities_Person" />
                )}
                onReset={() => { }}
            >
                <UserRecentEntities
                    person={RecentPersonUsedEntities}
                    address={RecentAddressUsedEntities}
                    personSelected={handleOnSelect}
                    addressSelected={setSelectedAddressEntity}
                />
            </ErrorBoundary>
        ),
        [RecentPersonUsedEntities, RecentAddressUsedEntities]
    );

    const tabs = [
        //{ id: 0, label: "dLScan" },
        //{ id: 1, label: "nCICSearch" },
        { id: 2, label: "localSearch" },
        //{ id: 3, label: "globalSearch" },
        { id: 4, label: "manualEntry" },
        { id: 5, label: "recentList" },
    ];

    return (
        <div>
            <Dialog
                fullWidth={true}
                maxWidth="lg"
                open={open}
                aria-labelledby="responsive-dialog-title"
            >
                <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                    <div>
                        {t("add")} {dialogtitle} {t("persons")}
                    </div>
                    <div className="display">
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
                    <DialogContent
                        dividers
                        style={{ height: "calc(100vh - 200px)", overflow: "auto" }}
                    >
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                {editData === null ? (
                                    <>
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {tabs.map(({ id, label }) => (
                                                <Button
                                                    key={id}
                                                    variant="contained"
                                                    color={tabValue === id ? "secondary" : "primary"}
                                                    onClick={() => handleTabChange(id)}
                                                >
                                                    {t(label)}
                                                </Button>
                                            ))}
                                        </div>
                                        {/* Dl Scan */}
                                        {tabValue === 0 && (
                                            <div className="mt-10">
                                                <ErrorBoundary
                                                    FallbackComponent={(props) => (
                                                        <ErrorPage
                                                            {...props}
                                                            componentName="DrivingLicenses"
                                                        />
                                                    )}
                                                    onReset={() => { }}
                                                >
                                                    <DrivingLicenses
                                                        SetControlEnterFlag={SetControlEnterFlag}
                                                    />
                                                </ErrorBoundary>
                                            </div>
                                        )}
                                        {/* NCIC search  */}
                                        {tabValue === 1 && <div className="mt-10">NCIC Search</div>}
                                        {/* Local Search */}
                                        {tabValue === 2 && (
                                            <div className="mt-10">
                                                <Grid container spacing={1} className="mb-8">
                                                    <Grid
                                                        item
                                                        xs={12}
                                                        sm={12}
                                                        md={12}
                                                        lg={12}
                                                        xl={12}
                                                        className="pb-4"
                                                    >
                                                        <div ref={searchInputRef}>
                                                            <ErrorBoundary
                                                                FallbackComponent={(props) => (
                                                                    <ErrorPage
                                                                        {...props}
                                                                        componentName="ReactAutoCompleteSearch"
                                                                    />
                                                                )}
                                                                onReset={() => { }}
                                                            >
                                                                <PersonSearchReactAutoComplete
                                                                    onSelect={handleOnSelect}
                                                                    handleClear={handleOnClear}
                                                                    code={props.code}
                                                                />
                                                            </ErrorBoundary>
                                                        </div>
                                                    </Grid>
                                                </Grid>
                                                {displaySearchedData()}
                                            </div>
                                        )}
                                        {/* Global Search */}
                                        {tabValue === 3 && (
                                            <div className="mt-10">
                                                <Grid container spacing={1} className="mb-8">
                                                    <Grid
                                                        item
                                                        xs={12}
                                                        sm={12}
                                                        md={12}
                                                        lg={12}
                                                        xl={12}
                                                        className="pb-4"
                                                    >
                                                        <div ref={searchGlobalInputRef}>
                                                            <ErrorBoundary
                                                                FallbackComponent={(props) => (
                                                                    <ErrorPage
                                                                        {...props}
                                                                        componentName="ReactAutoCompleteSearch"
                                                                    />
                                                                )}
                                                                onReset={() => { }}
                                                            >
                                                                <PersonSearchReactAutoComplete
                                                                    onSelect={handleOnSelect}
                                                                    handleClear={handleOnClear}
                                                                    isGlobal={true}
                                                                    code={props.code}
                                                                />
                                                            </ErrorBoundary>
                                                        </div>
                                                    </Grid>
                                                </Grid>
                                                {displaySearchedData()}
                                            </div>
                                        )}
                                        {/* Manual Entry */}
                                        {tabValue === 4 && (
                                            <div className="mt-10">{manualEntry()}</div>
                                        )}
                                        {/* Recent List */}
                                        {tabValue === 5 && (
                                            <div className="mt-10">
                                                <ErrorBoundary
                                                    FallbackComponent={(props) => (
                                                        <ErrorPage
                                                            {...props}
                                                            componentName="UserRecentEntities_Person"
                                                        />
                                                    )}
                                                    onReset={() => { }}
                                                >
                                                    {RecentEntitiesComponent}
                                                    <br />
                                                    {displaySearchedData()}
                                                </ErrorBoundary>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>{manualEntry()}</>
                                )}
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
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
                        {searchData !== null && (
                            <CommonButton
                                styleClass="m-4"
                                btnName={t("edit")}
                                parentCallback={displayTextBoxes}
                                color="primary"
                            />
                        )}
                    </DialogActions>
                </form>
                {personHistoryData.length > 0 &&
                    <Accordion
                        expanded={expanded}
                        onChange={handleChange('panel1')}
                        TransitionProps={{ unmountOnExit: true }}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls="panel1a-content"
                            id="panel1a-header"
                        >
                            <DialogTitle style={{ height: '40px' }} id="responsive-dialog-title">
                                <div>
                                    {t("personChangeHistory")}
                                </div>
                            </DialogTitle>
                        </AccordionSummary>
                        <AccordionDetails expandIcon={<ExpandMoreIcon />}>
                            <Typography className="modelContentDiv">
                                <DialogContent dividers>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="UserEntityHistory" />} onReset={() => { }} >
                                        <UserEntityHistory userEntityHistoryData={personHistoryData} />
                                    </ErrorBoundary>
                                </DialogContent>
                            </Typography>
                        </AccordionDetails>
                    </Accordion>
                }
            </Dialog>
        </div>
    );
});

export default AddCitationPerson;