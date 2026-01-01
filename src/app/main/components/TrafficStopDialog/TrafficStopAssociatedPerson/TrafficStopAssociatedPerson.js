import React, { forwardRef, useRef, useImperativeHandle, useEffect } from 'react';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { ErrorBoundary } from 'react-error-boundary';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { Controller, useForm } from 'react-hook-form';
import { Box } from '@mui/system';
import { DesktopDatePicker } from '@mui/x-date-pickers';
import { AddTrafficPerson, } from 'src/app/main/store/dispatchCallSlice';
import ErrorPage from 'src/app/main/SharedComponents/ErrorPage/ErrorPage';
import { clearPersonDetails, setNcicPersonTimer, setNCICTrafficStopSearch } from 'src/app/main/store/personSlice';
import { isEmptyOrNull, } from 'src/app/main/utils/utils';
import { AppBar, Autocomplete, Tab, Tabs } from '@mui/material';
import NCICDisplayInfo from '../../NCICComponent/NCICDisplayInfo';
import NCICPersonSearchForm from '../../NcicPersonSearchForm/NcicPersonSearchForm';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import TabPanel from "../../TabPanel/TabPanel";
import SearchComponent from 'src/app/main/SharedComponents/SearchComponent/SearchComponent';
import { makeStyles } from "@mui/styles";
import Loader from 'src/app/main/SharedComponents/Loader/Loader';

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

const fw_9 = {
    fontWeight: '900',
    fontSize: '14px',
    paddingBottom: "10px"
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

const TrafficStopAssociatedPerson = (props) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const classes = useStyles();
    const navbarTheme = useSelector(selectNavbarTheme);
    const tab_css = {
        backgroundColor: navbarTheme.palette.secondary.main,
        color: navbarTheme.palette.primary.contrastText
    }

    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
    const associationTypesList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.associationTypesList);
    const NCICTrafficStopSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICTrafficStopSearchData);
    const personDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.personDetails);
    const personLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.personLoader);
    const ncicPersonTimer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicPersonTimer);

    const [dob, setDob] = React.useState(new Date());
    const [sexValue, setSex] = React.useState(null);
    const [personId, setPersonId] = React.useState("");
    const [raceValue, setRace] = React.useState(null);
    const [ethnicityValue, setEthnicity] = React.useState(null);
    let defaulttype = associationTypesList.find((x) => x.associationTypeID === 5);
    const [associationType, setAssociationType] = React.useState(defaulttype);
    const [personSearchData, setPersonSearchData] = React.useState(null);
    const [tabValue, setTabValue] = React.useState(0);

    const { control, setValue, handleSubmit, reset, formState } = useForm({
        mode: 'onChange',
        defaultValues
    });

    useEffect(() => {
        if (ncicPersonTimer) {
            const timer = setTimeout(() => {
                if (NCICTrafficStopSearchData === null) {
                    setTabValue(0);
                }
                dispatch(setNcicPersonTimer(false)); // Stop the timer in both cases
            }, 10000); // Wait for 10 seconds

            // Cleanup the timer if the component unmounts or ncicPersonTimer changes
            return () => clearTimeout(timer);
        }
    }, [ncicPersonTimer, NCICTrafficStopSearchData, dispatch]);

    const SexList = [
        { Name: "Male", Id: "M" },
        { Name: "Female", Id: "F" },
        { Name: "Unknown", Id: "U" },
    ]

    const IndividualRaceList = [
        { Name: "Unknown", Id: "U" },
        { Name: "White", Id: "W" },
        { Name: "Black /African American", Id: "B" },
        { Name: "American Indian / Alaskan Native ", Id: "I" },
        { Name: "Asian", Id: "A" },
        { Name: "Native Hawaiian / Other Pacific Islander", Id: "P" },
    ]

    const IndividualEthnicityList = [
        { Name: "Unknown", Id: "U" },
        { Name: "Hispanic/Latino", Id: "H" },
        { Name: "Not Hispanic/Latino", Id: "N" },
    ]

    const ClearAll = () => {
        reset(defaultValues);
        setDob(new Date());
        setSex(null);
        setRace(null);
        setEthnicity(null);
        setAssociationType(null);
        setPersonSearchData(null);
    };

    const handleClose = () => {
        ClearAll();
        dispatch(setNCICTrafficStopSearch(null));
        dispatch(clearPersonDetails());
        props.cancelCall();
    };

    const handledob = (event) => { setDob(event); }
    const handleChangeSexType = (event, value) => { setSex(value); }
    const handleChangeRaceType = (event, value) => { setRace(value); }
    const handleChangeEthnicityType = (event, value) => { setEthnicity(value); }
    const handleChangeAssociationType = (event, value) => { setAssociationType(value); }

    function parseAddress(address) {
        // Remove extra spaces
        address = address.trim().replace(/\s+/g, ' ');

        // Regular expression to match the address components
        const addressPattern = /^(\d+)\s+(.*?)\s+(\w+)\s+(\w+)\s+(\w{2})\s+(\d{5})(?:-\d{4})?$/;

        // Match the address against the pattern
        const match = address.match(addressPattern);

        if (match) {
            const [, streetNumber, streetName, city, county, state, zip] = match;
            return {
                streetNumber,
                streetName,
                city,
                county,
                state,
                zip
            };
        } else {
            return null;
        }
    }

    const onSubmit = async (model) => {
        if (selectedCall.callID !== undefined) {
            let data;
            if (tabValue === 0) {
                data = {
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
                        "race": raceValue.Id,
                        "sex": sexValue.Id,
                        "ethnicity": ethnicityValue.Id,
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
                        "phoneNumbers":
                            [
                                {
                                    "phoneID": 0,
                                    "indivID": 0,
                                    "phoneType": 1,
                                    "phoneNumber": model.Phone,
                                    "ext": ""
                                }
                            ]
                    }
                }
            }
            if (tabValue === 1 && personSearchData !== null) {
                if (personSearchData.person !== undefined) {
                    var address = await parseAddress(personSearchData.person.address);
                    let sex = SexList.find((option) => option.Id === personSearchData.person.sex);
                    let race = IndividualRaceList.find((option) => option.Id === personSearchData.person.race);
                    data = {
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
                        "associationTypeID": 0, // 5 if driver button is selected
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
                            "indivID": 0,
                            "ssn": "",
                            "title": "",
                            "fName": "",
                            "mName": "",
                            "lName": personSearchData.person.fullName,
                            "suffix": "",
                            "aliases": "",
                            "dlNumber": personSearchData.person.dln,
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
                            "dob": personSearchData.person.dob,
                            "ageFrom": 0,
                            "ageTo": 0,
                            "race": isEmptyOrNull(race) ? "" : race.Id,
                            "sex": isEmptyOrNull(sex) ? "" : sex.Id,
                            "ethnicity": "",
                            "residentStatus": "",
                            "Email": "",
                            "IndivAddress":
                            {
                                "addressType": 0,
                                "streetNumber": isEmptyOrNull(address) ? "" : address.streetNumber,
                                "dir": "",
                                "streetName": isEmptyOrNull(address) ? "" : address.streetName,
                                "city": isEmptyOrNull(address) ? "" : address.city,
                                "state": isEmptyOrNull(address) ? "" : address.state,
                                "zipCode": isEmptyOrNull(address) ? "" : address.zip,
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
                            "phoneNumbers":
                                [
                                    {
                                        "phoneID": 0,
                                        "indivID": 0,
                                        "phoneType": 1,
                                        "phoneNumber": "",
                                        "ext": ""
                                    }
                                ]
                        }
                    }
                } else {
                    let sex = SexList.find((option) => option.Id === personSearchData.persons[0].SEX);
                    data = {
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
                        "associationTypeID": 0, // 5 if driver button is selected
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
                            "indivID": 0,
                            "ssn": "",
                            "title": "",
                            "fName": "",
                            "mName": "",
                            "lName": personSearchData.persons[0].NAM,
                            "suffix": "",
                            "aliases": "",
                            "dlNumber": "",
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
                            "dob": personSearchData.persons[0].DOB,
                            "ageFrom": 0,
                            "ageTo": 0,
                            "race": "",
                            "sex": isEmptyOrNull(sex) ? "" : sex.Id,
                            "ethnicity": "",
                            "residentStatus": "",
                            "Email": "",
                            "IndivAddress":
                            {
                                "addressType": 0,
                                "streetNumber": "",
                                "dir": "",
                                "streetName": "",
                                "city": "",
                                "state": "",
                                "zipCode": "",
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
                            "phoneNumbers":
                                [
                                    {
                                        "phoneID": 0,
                                        "indivID": 0,
                                        "phoneType": 1,
                                        "phoneNumber": "",
                                        "ext": ""
                                    }
                                ]
                        }
                    }
                }
            }
            await dispatch(AddTrafficPerson(data));
        }
        handleClose();
    };

    useEffect(() => {
        setPersonSearchData(null);
        if (NCICTrafficStopSearchData !== null) {
            if (NCICTrafficStopSearchData.parsedResponse !== undefined) {
                switch (NCICTrafficStopSearchData.searchType) {
                    case 'PersonSearchByDL':
                        setPersonSearchData(NCICTrafficStopSearchData.parsedResponse);
                        break;
                    case 'PersonSearchByName':
                        setPersonSearchData(NCICTrafficStopSearchData.parsedResponse);
                        break;
                    default:
                        break;
                }
            }
        }
    }, [NCICTrafficStopSearchData])

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    }

    const handleTabChangetoManual = (newValue) => {
        setTabValue(newValue);
    }

    const handlePersonSearchDataCancel = () => {
        setPersonSearchData(null);
    }

    const formRef = useRef(null);

    const getRace = (value) => {
        let race;
        switch (value) {
            case "U":
                race = "U";
                break;
            case "W":
                race = "W";
                break;
            case "B":
                race = "B";
                break;
            case "I":
                race = "I";
                break;
            case "A":
                race = "A";
                break;
            case "P":
                race = "P";
                break;
            default:
                race = "U";
                break;
        }
        return IndividualRaceList.find((x) => x.Id === race);
    };

    const getGender = (value) => {
        let gender;
        switch (value) {
            case "M":
                gender = "M";
                break;
            case "F":
                gender = "F";
                break;
            case "U":
                gender = "U";
                break;
            default:
                gender = "U";
                break;
        }
        return SexList.find((x) => x.Id === gender);
    };

    const getEthnicity = (value) => {
        let ethnicity;
        switch (value) {
            case "U":
                ethnicity = "U";
                break;
            case "H":
                ethnicity = "H";
                break;
            case "N":
                ethnicity = "N";
                break;
            default:
                ethnicity = "U";
                break;
        }
        return IndividualEthnicityList.find((x) => x.Id === ethnicity);
    };

    useEffect(() => {
        if (personDetails !== null) {
            let address = personDetails.indivHomeAddress == null ? "" :
                `${personDetails.indivHomeAddress.streetNumber}, ${personDetails.indivHomeAddress.streetName}, ${personDetails.indivHomeAddress.buildingName}`;

            setValue("Email", personDetails.email);
            setValue("fname", personDetails.fName)
            setValue("lname", personDetails.lName)
            setValue("mname", personDetails.mName)
            setValue("address", address)
            setValue("City", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.city)
            setValue("State", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.state)
            setValue("Zip", personDetails.indivHomeAddress == null ? "" : personDetails.indivHomeAddress.zipCode)
            setValue("Phone", personDetails.phoneNumber)
            setValue("driversLicenseNo", personDetails.dlNumber)
            setValue("DLState",)
            setDob(personDetails.dob !== undefined ? personDetails.dob : personDetails.dateOfBirth)
            setSex(getGender(personDetails.sex))
            setRace(getRace(personDetails.race) || "")
            setEthnicity(getEthnicity(personDetails.ethnicity) || "")
            setPersonId(personDetails.indivID !== 0 ? personDetails.indivID : personDetails.ngMasterNameID);
        }
    }, [personDetails]);

    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={personLoader} />
            <AppBar position='static'>
                <Tabs
                    style={tab_css}
                    value={tabValue}
                    onChange={handleTabChange}
                    variant="standard"
                    scrollButtons="auto"
                    aria-label="scrollable auto tabs exampleTab"
                    id="locationTab"
                    className="locationTab"
                    indicatorColor="primary"
                    textColor="primary"
                >

                    <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} label={"MANUAL"}  {...a11yProps(0)} />
                    <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} label={"NCIC"}  {...a11yProps(1)} />
                </Tabs>
            </AppBar>
            <form ref={formRef} >
                <Box sx={{
                    border: '1px solid lightgrey',
                    borderTop: 0,
                    borderRadius: '2px',
                    paddingBottom: '50px',
                    paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px'
                }}
                >
                    <TabPanel value={tabValue} index={0}>
                        <>
                            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                                <Grid spacing={1} item xs={12} sm={12} md={12} lg={12} xl={12} className="ml-8">
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="SearchComponent" />} onReset={() => { }}>
                                        <SearchComponent isTrafficStop={true} />
                                    </ErrorBoundary>
                                </Grid>
                            </Grid>
                            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                                <Grid item xs={12} sm={3} md={12} lg={12} xl={12}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_AssociationType" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={associationType}
                                            onChange={handleChangeAssociationType}
                                            options={associationTypesList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.associationName}
                                            onKeyDown={(event) => {
                                                // Only handle Tab key specifically
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            const selectedItem = associationTypesList.find(option =>
                                                                option.associationName === activeOption.innerText.trim()
                                                            );

                                                            if (selectedItem) {
                                                                handleChangeAssociationType(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("associationType")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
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
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={raceValue}
                                            onChange={handleChangeRaceType}
                                            options={IndividualRaceList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.Name}
                                            onKeyDown={(event) => {
                                                // Only handle Tab key specifically
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            const selectedItem = IndividualRaceList.find(option =>
                                                                option.Name === activeOption.innerText.trim()
                                                            );

                                                            if (selectedItem) {
                                                                handleChangeRaceType(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("race")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                                <Grid item xs={12} sm={12} md={3} lg={3} xl={3} className="pb-8">
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Sex" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={sexValue}
                                            onChange={handleChangeSexType}
                                            options={SexList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.Name}
                                            onKeyDown={(event) => {
                                                // Only handle Tab key specifically
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            const selectedItem = SexList.find(option =>
                                                                option.Name === activeOption.innerText.trim()
                                                            );

                                                            if (selectedItem) {
                                                                handleChangeSexType(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("sex")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                            </Grid>
                            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                                <Grid item xs={12} sm={12} md={6} lg={6} xl={6} className="pb-8">
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_Ethnicity" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={ethnicityValue}
                                            onChange={handleChangeEthnicityType}
                                            options={IndividualEthnicityList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.Name}
                                            onKeyDown={(event) => {
                                                // Only handle Tab key specifically
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            const selectedItem = IndividualEthnicityList.find(option =>
                                                                option.Name === activeOption.innerText.trim()
                                                            );

                                                            if (selectedItem) {
                                                                handleChangeEthnicityType(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("ethnicity")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true,
                                                    }}
                                                />
                                            }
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
                                                label={t("hgt")}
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
                                                label={t("wgt")}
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
                                                label={t("eye")}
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
                                    <Controller
                                        name="Phone"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("phone")}
                                                variant="outlined"
                                            />
                                        )}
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
                            <div className="float-right">
                                <Button
                                    onClick={handleSubmit(onSubmit)}
                                    color="secondary"
                                    className="m-4 dialogButtonCls"
                                    autoFocus
                                    variant="contained"
                                >
                                    {t('save')}
                                </Button>
                                <Button
                                    onClick={handleClose}
                                    className="m-4 dialogButtonCls"
                                    color="primary"
                                    variant="contained"
                                >
                                    {t('cancel')}
                                </Button>
                            </div>
                        </>
                    </TabPanel>
                    <TabPanel value={tabValue} index={1}>
                        {personSearchData === null &&
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="NCICPersonSearchForm" />} onReset={() => { }}>
                                <NCICPersonSearchForm callId={selectedCall.callID}></NCICPersonSearchForm>
                            </ErrorBoundary>
                        }
                        {personSearchData !== null &&
                            <>
                                <Box component="fieldset" style={{ height: "380px", overflowY: "auto" }}
                                    sx={{ border: '1px solid #ccc', padding: 2, paddingLeft: 5, borderRadius: '5px' }}>
                                    <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("parsedResponse")}</legend>
                                    {NCICTrafficStopSearchData !== null && NCICTrafficStopSearchData.searchType === "PersonSearchByName" &&
                                        personSearchData.persons !== undefined && personSearchData.persons !== null &&
                                        <div style={{ paddingBottom: "40px" }}>
                                            <label style={fw_9}>PERSON INFORMATION</label>
                                            {personSearchData.persons.map((item, index) => (
                                                <NCICDisplayInfo data={item} />
                                            ))}
                                        </div>
                                    }
                                    {personSearchData.person !== undefined && personSearchData.person !== null &&
                                        <div style={{ paddingBottom: "20px" }}>
                                            <label style={fw_9}>PERSON INFORMATION</label>
                                            <NCICDisplayInfo data={personSearchData.person} />
                                        </div>
                                    }
                                </Box>
                                <div className="float-right mt-5">
                                    <Button
                                        onClick={handleSubmit(onSubmit)}
                                        color="secondary"
                                        className="m-4 dialogButtonCls"
                                        autoFocus
                                        variant="contained"
                                    >
                                        {t('save')}
                                    </Button>
                                    <Button
                                        onClick={handlePersonSearchDataCancel}
                                        className="m-4 dialogButtonCls"
                                        color="primary"
                                        variant="contained"
                                    >
                                        {t('cancel')}
                                    </Button>
                                </div>
                            </>
                        }
                    </TabPanel>
                </Box>
            </form>
        </div>
    );
};

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
}

export default TrafficStopAssociatedPerson;
