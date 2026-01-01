import React, { useEffect, useRef } from "react";
import { Autocomplete, Button, Grid } from "@mui/material";
import { Controller, useForm } from 'react-hook-form';
import { TextField } from '@mui/material';
import { ErrorBoundary } from "react-error-boundary";
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import ErrorPage from "../ErrorPage/ErrorPage";
import { useTranslation } from "react-i18next";
import SearchComponent from "../SearchComponent/SearchComponent";
import { useDispatch, useSelector } from "react-redux";
import { AddTrafficPerson } from "../../store/dispatchCallSlice";
import { makeStyles } from "@mui/styles";
import { Box } from "@mui/system";
import Loader from "../Loader/Loader";
import CommonAutoComplete, { handleKeyDown } from "../CommonAutoComplete/CommonAutoComplete";
import { isEmptyOrNull } from "../../utils/utils";
import PersonAlerts from "../../Dailog/PersonAlerts";
import { GetPersonAlerts } from "../../store/personSlice";

const defaultValues = {
    fname: '',
    lname: '',
    mname: '',
    address: '',
    City: '',
    State: '',
    Zip: '',
    Hgt: '',
    Wgt: '',
    Hair: '',
    Eye: '',
    DLID: '',
    Email: '',
    Phone: '',
    Employer: '',
    driversLicenseNo: '',
    DLState: '',
};

const useStyles = makeStyles((theme) => ({
    formControl: {
        minWidth: 120,
        width: "100%",
    },
    selectEmpty: {
        marginTop: theme.spacing(2),
    },
    paperHeight: {
        maxHeight: 'none',
        overflowY: 'visible',
    },
    listbox: {
        maxHeight: 230,
        overflowY: 'auto',
    },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));

const AddManualPerson = (props) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);
    const personAlertsRef = useRef(null);

    const { control, setValue, handleSubmit, reset } = useForm({
        mode: 'onChange',
        defaultValues
    });

    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
    const personDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.personDetails);
    const personLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.personLoader);
    const associationTypesList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.associationTypesList);
    const ndxData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData);

    const [dob, setDob] = React.useState(new Date());
    const [sexValue, setSex] = React.useState(null);
    const [personId, setPersonId] = React.useState("");
    const [raceValue, setRace] = React.useState(null);
    const [ethnicityValue, setEthnicity] = React.useState(null);
    const [phoneNumber, setPhoneNumber] = React.useState([]);
    let defaulttype = associationTypesList.find((x) => x.associationTypeID === 5);
    const [associationType, setAssociationType] = React.useState(defaulttype);
    const [selectedPhone, setSelectedPhone] = React.useState({ phoneID: 0, phoneType: 0, phoneNumber: "", ext: "" });
    const classes = useStyles();

    useEffect(() => {
        if (personDetails !== null) {
            let address = personDetails.indivHomeAddress == null ? "" :
                `${personDetails.indivHomeAddress.streetNumber}, ${personDetails.indivHomeAddress.streetName}, ${personDetails.indivHomeAddress.buildingName}`;
            setValue("Email", personDetails.email);
            setValue("fname", personDetails.fName);
            setValue("lname", personDetails.lName);
            setValue("mname", personDetails.mName);
            setValue("address", address);
            setValue("City", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.city);
            setValue("State", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.state);
            setValue("Zip", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.zipCode);
            setValue("driversLicenseNo", personDetails.dlNumber);
            setValue("DLState",);
            setDob(personDetails.dob !== undefined ? personDetails.dob : personDetails.dateOfBirth);
            const sex = ndxData?.NDX_SEXCodeType && ndxData?.NDX_SEXCodeType?.find(x => x.Code === personDetails.sex);
            setSex(sex || null);
            const race = ndxData?.NDX_RACCodeType && ndxData?.NDX_RACCodeType?.find(x => x.Code === personDetails.race);
            setRace(race || null);
            const ethinicity = ndxData?.NDX_EthnicityCodeType && ndxData?.NDX_EthnicityCodeType?.find(x => x.Code === personDetails.ethnicity);
            setEthnicity(ethinicity || null);
            setPersonId(personDetails.indivID !== 0 ? personDetails.indivID : personDetails.ngMasterNameID);
            const firstValidPhone = personDetails.phoneNumbers?.find(p => p.phoneNumber?.trim() !== "");
            setPhoneNumber(personDetails.phoneNumbers || []);

            // If there's a valid number, set it; otherwise, keep empty
            setSelectedPhone(firstValidPhone || { phoneID: 0, phoneType: 0, phoneNumber: "", ext: "" });
        }
    }, [personDetails]);

    const ClearAll = () => {
        reset(defaultValues);
        setDob(new Date());
        setSex(null);
        setRace(null);
        setEthnicity(null);
        setAssociationType(null);
    };

    const handleCancel = () => {
        ClearAll();
        props.handleClose();
    };

    const handledob = (event) => { setDob(event); }

    const handleChangeSexType = (event, value) => {
        if (value) {
            setSex(value);
        } else {
            setSex(null);
        }
    }

    const handleChangeRaceType = (event, value) => {
        if (value) {
            setRace(value);
        } else {
            setRace(null);
        }
    }

    const handleChangeEthnicityType = (event, value) => {
        if (value) {
            setEthnicity(value);
        } else {
            setEthnicity(null);
        }
    }

    const handleChangeAssociationType = (event, value) => {
        if (value) {
            setAssociationType(value);
        } else {
            setAssociationType(null);
        }
    }

    const handlePhoneNumber = (event) => {
        const updatedNumber = event.target.value;

        setSelectedPhone(prev => ({ ...prev, phoneNumber: updatedNumber }));

        // Update the phone number in the array while keeping other objects intact
        setPhoneNumber(prev =>
            prev.map(phone =>
                phone.phoneID === selectedPhone.phoneID
                    ? { ...phone, phoneNumber: updatedNumber }
                    : phone
            )
        );
    };

    const handleInfo = () => {
        const payload = {
            "firstname": personDetails.fName,
            "middlename": personDetails.mName,
            "lastname": personDetails.lName,
            "dob": personDetails.dob,
            "sex": personDetails.sex,
            "dlNumber": personDetails.dlNumber,
            "dlState": personDetails.dlState,
            "ssn": personDetails.ssn
        }
        dispatch(GetPersonAlerts(payload));
        personAlertsRef.current.openPersonAlerts();
    };

    const onSubmit = (model) => {
        if (selectedCall.callID !== undefined) {
            let data = {
                "callID": selectedCall.callID,
                "callArrestID": 0,
                "arrestID": 0,
                "arrestType": 0,
                "arrestDateTime": new Date(),
                "arrestingOfficerID": 0,
                "locationTypeID": 25,
                "zoneID": 0,
                "warrantNumber": "",
                "arrestNotes": "",
                "associationType": associationType.associationTypeID, // 5 if driver button is selected
                "arrested": 0,
                "ArrestAddress":
                {
                    "addressType": 0,
                    "streetNumber": "",
                    "dir": "",
                    "streetName": "",
                    "city": "",
                    "state": "",
                    "zipCode": 0,
                    "intersection": "",
                    "locationID": 0,
                    "apartmentNum": "",
                    "streetType": "",
                    "style": 0,
                    "postDir": "",
                    "apt": "",
                    "zipExt": "",
                    "addressID": 0,
                    "latitude": 0.0,
                    "longitude": 0.0,
                    "createByID": 1,
                    "dateCreated": ""
                },
                "individualDetails":
                {
                    "indivID": personId,
                    "ssn": "",
                    "title": "",
                    "fName": model.fname,
                    "mName": model.mname,
                    "lName": model.lname,
                    "suffix": "",
                    "aliases": "",
                    "dlNumber": model.DLID,
                    "dlState": "",
                    "birthCity": "",
                    "birthState": "",
                    "maritalStatus": 0,
                    "natTypeID": 0,
                    "immigDocTypeID": 0,
                    "immigDocNum": "",
                    "legalAlien": "",
                    "usCitizen": "",
                    "ageType": 5,
                    "dob": dob,
                    "ageFrom": 0,
                    "ageTo": 0,
                    "race": isEmptyOrNull(raceValue) ? null : raceValue?.Code,
                    "sex": isEmptyOrNull(sexValue) ? null : sexValue?.Code,
                    "ethnicity": isEmptyOrNull(ethnicityValue) ? null : ethnicityValue?.Code,
                    "residentStatus": "",
                    "Email": model.Email,
                    "IndivAddress":
                    {
                        "addressType": 0,
                        "streetNumber": "",
                        "dir": "",
                        "streetName": "",
                        "city": model.City,
                        "state": model.State,
                        "zipCode": model.Zip,
                        "intersection": "",
                        "locationID": 0,
                        "apartmentNum": "",
                        "streetType": "",
                        "style": 0,
                        "postDir": "",
                        "apt": 0,
                        "zipExt": "",
                        "addressID": 0,
                        "latitude": 0.0,
                        "longitude": 0.0,
                        "createByID": 1,
                        "dateCreated": ""
                    },
                    "phoneNumbers": phoneNumber,
                }
            }
            dispatch(AddTrafficPerson(data));
        }
        handleCancel();
    }

    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={personLoader} />
            <form >
                <Box sx={{
                    border: '1px solid lightgrey',
                    borderTop: 0,
                    borderRadius: '2px',
                    paddingBottom: '50px',
                    paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px'
                }}
                >
                    <>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid spacing={1} item xs={12} sm={12} md={12} lg={12} xl={12} className="ml-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="SearchComponent_trafficstop" />} onReset={() => { }}>
                                    <SearchComponent isTrafficStop={true} />
                                </ErrorBoundary>
                            </Grid>
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={12} lg={12} xl={12}>
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_AssociationType" />} onReset={() => { }}>
                                    <CommonAutoComplete
                                        parentCallback={handleChangeAssociationType}
                                        options={associationTypesList || []}
                                        value={associationType}
                                        fieldName={t('associationType')}
                                        optionLabel={"associationName"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </ErrorBoundary>
                            </Grid>
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="fname"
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
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="lname"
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
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="mname"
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
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="address"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("address")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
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
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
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
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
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
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} className="pb-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Race" />} onReset={() => { }}>
                                    <CommonAutoComplete
                                        parentCallback={handleChangeRaceType}
                                        options={ndxData?.NDX_RACCodeType || []}
                                        value={raceValue}
                                        fieldName={t('race')}
                                        optionLabel={"Description"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={12} md={3} lg={3} xl={3} className="pb-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Sex" />} onReset={() => { }}>
                                    <CommonAutoComplete
                                        parentCallback={handleChangeSexType}
                                        options={ndxData?.NDX_SEXCodeType || []}
                                        value={sexValue}
                                        fieldName={t('sex')}
                                        optionLabel={"Description"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </ErrorBoundary>
                            </Grid>
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} className="pb-8">
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Ethnicity" />} onReset={() => { }}>
                                    <CommonAutoComplete
                                        parentCallback={handleChangeEthnicityType}
                                        options={ndxData?.NDX_EthnicityCodeType || []}
                                        value={ethnicityValue}
                                        fieldName={t('ethnicity')}
                                        optionLabel={"Description"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </ErrorBoundary>
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <DesktopDatePicker
                                    name="DateOfBirth"
                                    label={t('dob')}
                                    inputFormat="MM/dd/yyyy"
                                    defaultDate={" "}
                                    value={dob}
                                    onChange={handledob}
                                    renderInput={(field) => <TextField  {...field} />}
                                />
                            </Grid>
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                <Controller
                                    name="Hgt"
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
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                <Controller
                                    name="Wgt"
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
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                <Controller
                                    name="Hair"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("hair")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                <Controller
                                    name="Eye"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("eyes")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="DLID"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("dlId")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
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
                        <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <TextField
                                    value={selectedPhone.phoneNumber ?? ""}
                                    className="w-full"
                                    type="text"
                                    label={t("phone")}
                                    onChange={handlePhoneNumber}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={12} sm={3} md={6} lg={6} xl={6}>
                                <Controller
                                    name="Employer"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            className="w-full"
                                            type="text"
                                            label={t("employer")}
                                            variant="outlined"
                                        />
                                    )}
                                />
                            </Grid>
                        </Grid>
                    </>
                    <div className="float-right mt-4">
                        {personDetails !== null && personDetails !== undefined && user?.showPersonAlert &&
                            <Button
                                autoFocus
                                onClick={handleInfo}
                                color="primary"
                                variant="contained"
                                className="m-4"
                            >
                                {t("Alert")}
                            </Button>
                        }
                        <Button
                            onClick={handleSubmit(onSubmit)}
                            color="secondary"
                            className="m-4"
                            autoFocus
                            variant="contained"
                        >
                            {t("save")}
                        </Button>
                        <Button
                            autoFocus
                            onClick={handleCancel}
                            color="primary"
                            variant="contained"
                            className="m-4"
                        >
                            {t("cancel")}
                        </Button>
                    </div>
                </Box>
            </form>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
                <PersonAlerts ref={personAlertsRef} />
            </ErrorBoundary>
        </div>
    )
}

export default AddManualPerson;