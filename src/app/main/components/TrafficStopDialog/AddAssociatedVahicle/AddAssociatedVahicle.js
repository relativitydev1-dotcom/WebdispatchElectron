import React, { useRef, useEffect, useMemo } from "react";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import { makeStyles } from "@mui/styles";
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from "react-i18next";
import { Controller, useForm } from 'react-hook-form';
import { TextField, AppBar, Tabs, Tab } from '@mui/material';
import { ErrorBoundary } from "react-error-boundary";
import Autocomplete from '@mui/material/Autocomplete';
import { Box } from '@mui/system';
import { CheckNcicSession, setNcicncicvehiclSucees, setNCICTrafficStopSearch, setNcicVehicleTimer, VehicleSearchByVin, VehicleSearchLicense } from "src/app/main/store/personSlice";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { checkNcicSession, isEmptyOrNull, ncicLogin } from "src/app/main/utils/utils";
import { clearVehicleDetails } from "src/app/main/store/vehicleSlice";
import AddNcicToken from "src/app/main/Dailog/AddNcicToken";
import { AddTrafficVehicle, dispatchVehicleLoader } from "src/app/main/store/dispatchCallSlice";
import NCICDisplayInfo from "../../NCICComponent/NCICDisplayInfo";
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import TabPanel from "../../TabPanel/TabPanel";
import VehicleSearch from "src/app/main/SharedComponents/SearchComponent/VehicleSearch";
import Loader from "src/app/main/SharedComponents/Loader/Loader";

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

const fw_9 = {
    fontWeight: '900',
    fontSize: '14px',
    paddingBottom: "10px"
};

function AddAssociatedVahicle(props) {
    const { t } = useTranslation('languageConfig');
    const classes = useStyles();
    const dispatch = useDispatch();
    const tagNumberRef = useRef(null);
    const AddNcicTokenRef = useRef(null);
    const navbarTheme = useSelector(selectNavbarTheme);
    const tab_css = {
        backgroundColor: navbarTheme.palette.secondary.main,
        color: navbarTheme.palette.primary.contrastText
    }

    const VehicleMakeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleMakeList);
    const VehicleTagTypeList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleTagTypeList);
    const VehicleColorList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleColorList);
    const VehicleStyleList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleStyleList);
    const VehicleModelsAllList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleModelsAllList);
    const VehicleYearsList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.VehicleYearsList);
    const TagStateList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.TagStateList);
    const ncicvehiclSucees = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicvehiclSucees);
    const ncicVehicleTimer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicVehicleTimer);
    const NCICTrafficStopSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICTrafficStopSearchData);
    const vehicleDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.vehicle.vehicleDetails);
    const vehicleLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicleLoader);

    const user = useSelector(({ auth }) => auth.user);
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
    });
    const { isValid, dirtyFields, errors } = formState;

    let defaultState = isEmptyOrNull(TagStateList) ? "" : TagStateList.find(option => option.state === 'AR');
    const [tagstate, setTagstate] = React.useState(defaultState);
    const [modelID, setModelId] = React.useState(null);
    const [primaryColor, setPrimaryColor] = React.useState(null);
    const [secondaryColor, setSecondaryColor] = React.useState(null);
    const [makeId, setMakeId] = React.useState(null);
    const [styleId, setStyleId] = React.useState(null);
    const [tagYear, settagYear] = React.useState(null);
    const [tagTypeId, setTagTypeId] = React.useState(null);
    const [tagNumber, setTagNumber] = React.useState("");
    const [vin, setVin] = React.useState("");
    const [ncicUserName, setNcicUserName] = React.useState(user.data.ncicUserName);
    const [ncicPassword, setNcicPassword] = React.useState(user.data.ncicPassword);
    const [token, setToken] = React.useState("");
    const [searchFilter, setSearchFilter] = React.useState("");
    const [finalData, setFinalData] = React.useState(null);
    const [ncicVehicleSearchData, setNcicVehicleSearchData] = React.useState(null);
    const [tabValue, setTabValue] = React.useState(0);

    useEffect(() => {
        setNcicVehicleSearchData(null);
        if (NCICTrafficStopSearchData !== null) {
            if (NCICTrafficStopSearchData.parsedResponse !== undefined) {
                switch (NCICTrafficStopSearchData.searchType) {
                    case 'VehicleSearchByVin':
                        setNcicVehicleSearchData(NCICTrafficStopSearchData.parsedResponse);
                    case 'VehicleSearchLicense':
                        setNcicVehicleSearchData(NCICTrafficStopSearchData.parsedResponse);
                        break;
                    default:
                        break;
                }
            }
        }
    }, [NCICTrafficStopSearchData]);

    useEffect(() => {
        if (ncicVehicleTimer) {
            const timer = setTimeout(() => {
                if (NCICTrafficStopSearchData === null) {
                    setTabValue(0);
                }
                dispatch(setNcicVehicleTimer(false)); // Stop the timer in both cases
            }, 10000); // Wait for 10 seconds

            // Cleanup the timer if the component unmounts or ncicVehicleTimer changes
            return () => clearTimeout(timer);
        }
    }, [ncicVehicleTimer, NCICTrafficStopSearchData, dispatch]);

    const ClearAll = () => {
        setModelId(null);
        setPrimaryColor(null);
        setSecondaryColor(null);
        setMakeId(null);
        setTagTypeId(null);
        setStyleId(null);
        setTagstate(defaultState);
        settagYear(null);
        setValue("TagNumber", "");
        setValue("ModelYear", "");
        setValue("VIN", "");
        setNcicVehicleSearchData(null);
        setFinalData(null);
        setSearchFilter("");
    };

    useEffect(() => {
        if (tagNumberRef.current) {
            tagNumberRef.current.focus();
        }
    }, []);

    const formRef = useRef(null);

    const onSubmit = async () => {
        if (props.callID !== undefined) {
            let data;
            let Vehicle;
            if (tabValue === 0) {
                Vehicle = {
                    "VehicleID": 0,
                    "Color1ID": isEmptyOrNull(primaryColor) ? 0 : primaryColor.id,
                    "Color2ID": isEmptyOrNull(secondaryColor) ? 0 : secondaryColor.id,
                    "StyleID": isEmptyOrNull(styleId) ? 0 : styleId.id,
                    "TagNumber": tagNumber,
                    "TagState": isEmptyOrNull(tagstate) ? "" : tagstate.state,
                    "MakeID": isEmptyOrNull(makeId) ? 0 : makeId.makeID,
                    "ModelID": isEmptyOrNull(modelID) ? 0 : modelID.modelID,
                    "ModelYear": 0,
                    "VIN": vin,
                    "TagTypeID": isEmptyOrNull(tagTypeId) ? 0 : tagTypeId.id,
                    "TagYear": isEmptyOrNull(tagYear) ? 0 : tagYear.year,
                    "IsSuspectVehicle": "false",
                    "Impounded": "false",
                    "IsRecovered": "false",
                    "PropertyParentTypeID": "4",
                    "PropertyLossType": "1",
                    "ReportID": "0",
                }
                data = {
                    "VehicleInvolvedID": 0,
                    "CallID": props.callID,
                    "Vehicle": Vehicle
                }
            }
            if (tabValue === 1 && ncicVehicleSearchData !== null) {
                let color = ncicVehicleSearchData.vehicle.color.split("/")
                let color1 = VehicleColorList.find((option) => option.ncicCode.trim() === color[0]);
                let color2 = VehicleColorList.find((option) => option.ncicCode.trim() === color[1]);
                const makeSplit = ncicVehicleSearchData.vehicle.make.split(' ');
                let make = VehicleMakeList.find((option) => option.ncicCode.trim() === makeSplit[0]);
                let model = VehicleModelsAllList.find((option) => option.ncicCode.trim() === ncicVehicleSearchData.vehicle.model.trim());
                const stylePrefix = ncicVehicleSearchData.vehicle.style.substring(0, 2);
                let style = VehicleStyleList.find((option) => option.ncicCode.trim() === stylePrefix);
                let year = VehicleYearsList.find((option) => option.year === parseInt(ncicVehicleSearchData.vehicle.year));
                Vehicle = {
                    "VehicleID": 0,
                    "Color1ID": isEmptyOrNull(color1) ? 0 : color1.id,
                    "Color2ID": isEmptyOrNull(color2) ? 0 : color2.id,
                    "StyleID": isEmptyOrNull(style) ? 0 : style.id,
                    "TagNumber": isEmptyOrNull(ncicVehicleSearchData.vehicle.license) ? "" : ncicVehicleSearchData.vehicle.license,
                    "TagState": isEmptyOrNull(tagstate) ? "" : tagstate.state,
                    "MakeID": isEmptyOrNull(make) ? 0 : make.makeID,
                    "ModelID": isEmptyOrNull(model) ? 0 : model.modelID,
                    "ModelYear": 0,
                    "VIN": isEmptyOrNull(ncicVehicleSearchData.vehicle.vin) ? "" : ncicVehicleSearchData.vehicle.vin,
                    "TagTypeID": 0,
                    "TagYear": isEmptyOrNull(year) ? 0 : year.year,
                    "IsSuspectVehicle": "false",
                    "Impounded": "false",
                    "IsRecovered": "false",
                    "PropertyParentTypeID": "4",
                    "PropertyLossType": "1",
                    "ReportID": "0",
                }
                data = {
                    "VehicleInvolvedID": 0,
                    "CallID": props.callID,
                    "Vehicle": Vehicle
                }
            }
            await dispatch(AddTrafficVehicle(data));
            if (ncicVehicleSearchData !== null) {
                props.saveVehicle(ncicVehicleSearchData.owner);
            }
        }
        handleClose();
    };

    const onTagNumberChange = (event) => { setTagNumber(event.target.value) }
    const onVinChange = (event) => { setVin(event.target.value) }

    const handleClose = () => {
        ClearAll();
        dispatch(setNCICTrafficStopSearch(null));
        dispatch(clearVehicleDetails(null));
        props.cancelCall();
    }

    const handleChangeColor2 = (event, newValue) => {
        if (newValue !== null) {
            setSecondaryColor(newValue);
        }
    };

    const handleChangeColor1 = (event, newValue) => {
        if (newValue !== null) {
            setPrimaryColor(newValue);
        }
    }

    const handleChangeTagType = (event, value) => { setTagTypeId(value); }
    const handleChangeMake = (event, newValue) => { setMakeId(newValue); }
    const handleChangetagState = (event, newValue) => { setTagstate(newValue); }
    const handleChangeYear = (event, newValue) => { settagYear(newValue); }
    const handleChangeModel = (event, newValue) => { setModelId(newValue); }
    const handleChangeStyle = (event, newValue) => { setStyleId(newValue); }

    //Start NCIC Search
    const getToken = (token) => {
        setNcicPassword(`${user.data.ncicPassword}${token}`);
        setToken(token);
    }

    const vinSearchClick = (model) => {
        setSearchFilter("VN");
        dispatch(CheckNcicSession(user.data?.defaultAgency, ncicUserName, ncicPassword));
        if (user.data.isNCICTokenRequired) {
            if (token !== undefined && token !== null && token !== "") {
                callNcicDetails("VN");
                setToken("");
            }
            else {
                AddNcicTokenRef.current.openNcicDialog();
            }
        }
        else {
            callNcicDetails("VN");
            setToken("");
        }
    }

    const onVehicleTagSearch = (model) => {
        setSearchFilter("TG");
        dispatch(CheckNcicSession(user.data?.defaultAgency, ncicUserName, ncicPassword));
        if (user.data.isNCICTokenRequired) {
            if (token !== undefined && token !== null && token !== "") {
                callNcicDetails("TG");
                setToken("");
            }
            else {
                AddNcicTokenRef.current.openNcicDialog();
            }
        }
        else {
            callNcicDetails("TG");
            setToken("");
        }
    }

    async function callNcicDetails(searchVariable) {
        dispatch(dispatchVehicleLoader(true));
        if (searchVariable === "TG") {
            setFinalData({
                SessionID: "",
                AgencyCode: user.data?.defaultAgency,
                rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
                RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
                VehicleYear: "",
                VehicleMake: "",
                LicenseNum: !isEmptyOrNull(tagNumber) ? tagNumber : "",
                LicenseState: !isEmptyOrNull(tagstate) ? tagstate.state : "",
                LicenseYear: "",
                LicenseType: "",
                callId: props.callID
            });
        } else {
            setFinalData({
                SessionID: "",
                AgencyCode: user.data?.defaultAgency,
                rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
                RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
                VIN: !isEmptyOrNull(vin) ? vin : "",
                VehicleYear: "",
                VehicleMake: "",
                LicenseNum: "",
                LicenseState: "",
                LicenseYear: "",
                LicenseType: "",
                callId: props.callID
            });
        }

        const ncicSessionID = localStorage.getItem("ncicSessionID") === null ? null : localStorage.getItem("ncicSessionID");
        if (ncicSessionID === null) {
            await ncicLoginCall(); //------ do ncic login
        } else {
            const response = await checkNcicSession(ncicSessionID); //---- do ncic check session
            if (response.isSuccess) {
                if (response.data.SessionLoggedIn === false) {
                    await ncicLoginCall();
                } else {
                    await dispatch(setNcicncicvehiclSucees(true));
                }
            }
        }
        dispatch(dispatchVehicleLoader(false));
        setToken("");
    }

    const ncicLoginCall = async () => {
        const response = await ncicLogin({
            "sessionID": "",
            "CSN_UserID": ncicUserName,
            "Password": ncicPassword,
            "DAC": "JBPA",
            "ORI": "AR01601A1",
            "Source": process.env.REACT_APP_NCIC_SOURCE,
            AgencyCode: user.data?.defaultAgency,
            rmdUserID: currentRPSUserDetails !== null ? currentRPSUserDetails.RPSUserID.toString() : "0",
            RMDUser: currentRPSUserDetails !== null ? currentRPSUserDetails.userName : "",
        })
        if (response.isSuccess) {
            localStorage.setItem("ncicSessionID", response.data.sessionID);
            dispatch(setNcicncicvehiclSucees(true))
        } else {
            dispatch(setNcicncicvehiclSucees(false))
        }
    }

    useEffect(() => {
        if (ncicvehiclSucees && !isEmptyOrNull(finalData)) {
            if (searchFilter !== "") {
                if (searchFilter === "TG") {
                    dispatch(VehicleSearchLicense(finalData))
                }
                else {
                    dispatch(VehicleSearchByVin(finalData))
                }
                ClearAll();
                setToken("");
            }
        }
    }, [ncicvehiclSucees]);

    useEffect(() => {
        if (vehicleDetails !== null) {
            let primaryColor = VehicleColorList.find(x => x.id === vehicleDetails.color1ID);
            let secondaryColor = VehicleColorList.find(x => x.id === vehicleDetails.color2ID);
            let vehicleMake = VehicleMakeList.find(x => x.makeID === vehicleDetails.makeID);
            let vehicleTagType = VehicleTagTypeList.find(x => x.id === vehicleDetails.tagTypeID);
            let vehicleStyle = VehicleStyleList.find(x => x.id === vehicleDetails.styleID);
            let tagYear = VehicleYearsList.find(x => x.year === vehicleDetails.tagYear);
            let model = VehicleModelsAllList.find(x => x.modelID === vehicleDetails.modelID);
            setPrimaryColor(primaryColor ?? null)
            setSecondaryColor(secondaryColor ?? null)
            setMakeId(vehicleMake ?? null);
            setModelId(model ?? null);
            setTagTypeId(vehicleTagType ?? null);
            setStyleId(vehicleStyle ?? null);
            settagYear(tagYear ?? null);
            setValue("tagNumber", vehicleDetails.tagNumber);
            setValue("VIN", vehicleDetails.vin);
        }
    }, [vehicleDetails]);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    }

    const handleVehicleSearchDataCancel = () => {
        setNcicVehicleSearchData(null);
    }

    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={vehicleLoader} />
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
                    <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} label={t("manual")}  {...a11yProps(0)} />
                    <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: '16px' }} label={t("ncic")}  {...a11yProps(1)} />
                </Tabs>
            </AppBar>
            <form ref={formRef}  >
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
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                    <VehicleSearch isTrafficStop={true} />
                                </Grid>
                                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleMakeList" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={makeId}
                                            onChange={handleChangeMake}
                                            options={VehicleMakeList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.makeDesc}
                                            onKeyDown={(event) => {
                                                // Only handle Tab key specifically
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');

                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');

                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = VehicleMakeList.find(option =>
                                                                option.makeDesc === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                            );

                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangeMake(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                    // Allow the default behavior (move to the next input field)
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("makeDescription")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleModelsAllList" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={modelID}
                                            onChange={handleChangeModel}
                                            options={VehicleModelsAllList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.modelDesc}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = VehicleModelsAllList.find(option =>
                                                                option.modelDesc === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                            );
                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangeModel(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("model")} InputProps={{
                                                    ...params.InputProps,
                                                    disableUnderline: true, // Optionally customize the input's underline
                                                }} />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                            </Grid>
                            <Grid container spacing={1} className="mb-4 mt-4 flex flex-row">
                                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleColorList" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={primaryColor}
                                            onChange={handleChangeColor1}
                                            options={VehicleColorList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.description}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = VehicleColorList.find(option =>
                                                                option.description === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                            );
                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangeColor1(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("primaryColor")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleColorList" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={secondaryColor}
                                            onChange={handleChangeColor2}
                                            options={VehicleColorList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.description}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = VehicleColorList.find(option =>
                                                                option.description === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                            );
                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangeColor2(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("secondaryColor")}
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
                                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleYearsList" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            onChange={handleChangeYear}
                                            options={VehicleYearsList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.year}
                                            value={tagYear}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = VehicleYearsList.find(option =>
                                                                option.year === parseInt(activeOption.innerText.trim()) // Use trim() to avoid leading/trailing spaces
                                                            );
                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangeYear(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("tagYear")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleStyleList" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={styleId}
                                            onChange={handleChangeStyle}
                                            options={VehicleStyleList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.description}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = VehicleStyleList.find(option =>
                                                                option.description === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                            );
                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangeStyle(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("style")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_VehicleTagTypeList" />} onReset={() => { }}>
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            value={tagTypeId}
                                            onChange={handleChangeTagType}
                                            options={VehicleTagTypeList}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            getOptionLabel={(option) => option.description}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = VehicleTagTypeList.find(option =>
                                                                option.description === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                            );
                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangeTagType(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField {...params} label={t("tagType")}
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
                            <div className="float-right">
                                <Button
                                    // type="submit"
                                    color="secondary"
                                    onClick={onSubmit}
                                    autoFocus
                                    variant="contained"
                                    className="m-4 dialogButtonCls"
                                >
                                    {t("save")}
                                </Button>
                                <Button
                                    autoFocus
                                    onClick={handleClose}
                                    color="primary"
                                    variant="contained"
                                    className="m-4 dialogButtonCls"
                                >
                                    {t("cancel")}
                                </Button>
                            </div>
                        </>
                    </TabPanel>
                    <TabPanel value={tabValue} index={1}>
                        {ncicVehicleSearchData === null &&
                            <Grid container spacing={1} className="mb-4 mt-0 flex flex-row">
                                <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_TagStateList" />} onReset={() => { }}>
                                        {/* TagState */}
                                        <Autocomplete
                                            disablePortal
                                            id="combo-box-demo"
                                            onChange={handleChangetagState}
                                            classes={{ paper: classes.paperHeight, listbox: classes.listbox }}
                                            options={TagStateList}
                                            getOptionLabel={(option) => option.state}
                                            value={tagstate}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    // Ensure the dropdown is open and get the active option
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            // Find the selected option
                                                            const selectedItem = TagStateList.find(option =>
                                                                option.state === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                            );
                                                            if (selectedItem) {
                                                                // Trigger selection
                                                                handleChangetagState(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                            renderInput={(params) =>
                                                <TextField
                                                    {...params}
                                                    label={t("tagState")}
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        disableUnderline: true, // Optionally customize the input's underline
                                                    }}
                                                />
                                            }
                                        />
                                    </ErrorBoundary>
                                </Grid>
                                <Grid item xs={12} sm={5} md={7} lg={7} xl={7}>
                                    <Controller
                                        name="tagNumber"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                inputRef={tagNumberRef}
                                                className="w-full"
                                                type="text"
                                                label={t("tagNumber")}
                                                variant="outlined"
                                                onChange={onTagNumberChange}
                                                value={tagNumber}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={2} md={2} lg={2} xl={2} className="gap-x-4">
                                    <Button
                                        type="button"
                                        color="primary"
                                        autoFocus
                                        variant="contained"
                                        className="m-4 dialogButtonCls"
                                        onClick={() => onVehicleTagSearch()}
                                    >
                                        {t("run")}
                                    </Button>
                                </Grid>
                                <Grid item xs={12} sm={5} md={10} lg={10} xl={10}>
                                    <Controller
                                        name="VIN"
                                        control={control}
                                        render={({ field }) => (
                                            <TextField
                                                {...field}
                                                className="w-full"
                                                type="text"
                                                label={t("vin")}
                                                variant="outlined"
                                                onChange={onVinChange}
                                                value={vin}
                                            />
                                        )}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={2} md={2} lg={2} xl={2} className="gap-x-2">
                                    <Button
                                        type="button"
                                        color="primary"
                                        autoFocus
                                        variant="contained"
                                        className="m-2 dialogButtonCls"
                                        onClick={() => vinSearchClick()}
                                    >
                                        {t("run")}
                                    </Button>
                                </Grid>
                            </Grid>
                        }
                        {ncicVehicleSearchData !== null &&
                            <>
                                <Box component="fieldset" style={{ height: "400px", overflowY: "auto" }}
                                    sx={{ border: '1px solid #ccc', padding: 2, paddingLeft: 5, borderRadius: '5px' }}>
                                    <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("parsedResponse")}</legend>
                                    {ncicVehicleSearchData.person !== undefined && ncicVehicleSearchData.person !== null &&
                                        <div style={{ paddingBottom: "20px" }}>
                                            <label style={fw_9}>PERSON INFORMATION</label>
                                            <NCICDisplayInfo data={ncicVehicleSearchData.person} />
                                        </div>
                                    }
                                    {ncicVehicleSearchData.initialInfo !== undefined && ncicVehicleSearchData.initialInfo !== null &&
                                        <div style={{ paddingBottom: "20px" }}>
                                            <NCICDisplayInfo data={ncicVehicleSearchData.initialInfo} />
                                        </div>
                                    }
                                    {ncicVehicleSearchData.vehicle !== undefined && ncicVehicleSearchData.vehicle !== null &&
                                        <div style={{ paddingBottom: "20px" }}>
                                            <label style={fw_9}>VEHICLE INFORMATION</label>
                                            <NCICDisplayInfo data={ncicVehicleSearchData.vehicle} />
                                        </div>
                                    }
                                    {ncicVehicleSearchData.owner !== undefined && ncicVehicleSearchData.owner !== null &&
                                        <div style={{ paddingBottom: "20px" }}>
                                            <label style={fw_9}>OWNER INFORMATION</label>
                                            <NCICDisplayInfo data={ncicVehicleSearchData.owner} />
                                        </div>
                                    }
                                    {ncicVehicleSearchData.insurance !== undefined && ncicVehicleSearchData.insurance !== null &&
                                        <div style={{ paddingBottom: "20px" }}>
                                            <label style={fw_9}>INSURANCE INFORMATION</label>
                                            <NCICDisplayInfo data={ncicVehicleSearchData.insurance} />
                                        </div>
                                    }
                                    {ncicVehicleSearchData.lien !== undefined && ncicVehicleSearchData.lien !== null &&
                                        <div style={{ paddingBottom: "20px" }}>
                                            <label style={fw_9}>LIEN INFORMATIONN</label>
                                            <NCICDisplayInfo data={ncicVehicleSearchData.lien} />
                                        </div>
                                    }
                                </Box>
                                <div className="float-right mt-4">
                                    <Button
                                        // type="submit"
                                        color="secondary"
                                        onClick={onSubmit}
                                        autoFocus
                                        variant="contained"
                                        className="m-4 dialogButtonCls"
                                    >
                                        {t("save")}
                                    </Button>
                                    <Button
                                        onClick={handleVehicleSearchDataCancel}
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

            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
                <AddNcicToken ref={AddNcicTokenRef} passToken={getToken} />
            </ErrorBoundary>
        </div>
    )
};

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
}


export default AddAssociatedVahicle;
