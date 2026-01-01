import React, { forwardRef, useRef, useImperativeHandle, useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useTranslation } from 'react-i18next';
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import Grid from '@mui/material/Grid';
import './AddSecurityCall.css';
import { useForm } from "react-hook-form";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';
import { Typography, Tabs, Tab, AppBar, Card, CardContent, Tooltip } from '@mui/material';
import { makeStyles } from "@mui/styles";
import { showMessage } from 'app/store/fuse/messageSlice';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { Box } from '@mui/system';
import EditIcon from "@mui/icons-material/Edit";
import Loader from '../../SharedComponents/Loader/Loader';
import { clearPersonDetails, clearSearchDataTable, GetAssociatedPersonCodeList } from '../../store/personSlice';
import ClosestLocation from '../ClosestLocation/ClosestLocation';
import { clearVehicleDetails, getVehicleOptionsListFromDB } from '../../store/vehicleSlice';
import TabPanel from '../TabPanel/TabPanel';
import { isObjectNullOrEmpty } from '../../utils/utils';
import {
    AddTrafficPerson, CloseSecurityCheckCall, dispatchSecurityCallSuccessValue,
    GetClosestLocationByUnit, SaveAddressPointAsCallAddress, SaveCallActionTaken,
    setClosestLocationByUnit, setSelectedClosestLocation
} from '../../store/dispatchCallSlice';
import FreeFormAddress from '../../SharedComponents/FreeFormAddress/FreeFormAddress';

const AddVehicleEntry = React.lazy(() => import('../../SharedComponents/AddVehicleEntry/AddVehicleEntry'));
const AddPersonEntry = React.lazy(() => import('../../SharedComponents/AddPersonEntry/AddPersonEntry'));
const AddTrafficStopNote = React.lazy(() => import('../TrafficStopDialog/AddTrafficStopNote/AddTrafficStopNote'));
const CallDisplayVehicle = React.lazy(() => import('../../SharedComponents/CallDisplayVehicle/CallDisplayVehicle'));
const PersonList = React.lazy(() => import('../../SharedComponents/PersonList/PersonList'));
const NotesList = React.lazy(() => import('../../SharedComponents/NotesList/NotesList'));

const defaultValues = {
};

const useStyles = makeStyles((theme) => ({
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}))

const fw_25 = {
    fontWeight: '800',
    fontSize: '23px'
}

const fw_18 = {
    fontWeight: '800',
    fontSize: '18px',
}

const fw_50 = {
    fontWeight: '800',
    fontSize: '16px'
}

const fw_35 = {
    fontWeight: '500',
    fontSize: '13px'
};

const AddSecurityCall = forwardRef((props, ref) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const classes = useStyles(props);
    const [open, setOpen] = React.useState(false);
    const [addPersonForm, setAddPersonForm] = React.useState(false);
    const [addVehicleForm, setAddVehicleForm] = React.useState(false);
    const [ownerInfoData, setOwnerInfoData] = React.useState(null);
    const [tabValue, setTabValue] = React.useState(1);
    const [locationShow, setLocationShow] = React.useState(false);
    const [editVehicleData, setEditVehicleData] = React.useState(null);

    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callDetails);
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
    const callNotes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callNotes);
    const vehicles = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicles);
    const callPersons = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callPersons);
    const ClosestLocationByUnitList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.ClosestLocationByUnitList);
    const selectedClosestLocation = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedClosestLocation);
    const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.loader);
    const navbarTheme = useSelector(selectNavbarTheme);
    const DispatchUserUnitName = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserUnitName);
    const securityStopCallSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.securityStopCallSuccess);
    const DispatchUserCurrentStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserCurrentStatus);
    const user = useSelector(({ auth }) => auth.user);

    const [state, setState] = React.useState("");
    const [county, setCounty] = React.useState("");

    useEffect(() => {
        if (user.data.state && user.data.county) {
            setState(user.data.state);
            setCounty(user.data.county);
        }
    }, [user]);

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        defaultValues
    });

    const tab_css = {
        backgroundColor: navbarTheme.palette.secondary.main,
        color: navbarTheme.palette.primary.contrastText
    }

    useEffect(() => {
        if (ClosestLocationByUnitList !== undefined && ClosestLocationByUnitList !== null) {
            if (ClosestLocationByUnitList.length !== 0) {
                setTabValue(0);
            }
        }
    }, [ClosestLocationByUnitList]);

    const ClearAll = () => {
        setAddVehicleForm(false);
        setAddPersonForm(false);
        setValue('address', '');
        setValue('city', '');
        setValue('zip', '');
    }

    const handleClickOpen = () => {
        setOpen(true);
    };

    useImperativeHandle(ref, () => ({
        openSecurityCheck() {
            dispatch(GetAssociatedPersonCodeList());
            dispatch(getVehicleOptionsListFromDB());
            handleClickOpen();
        }
    }));

    const handleClose = async () => {
        setOpen(false);
        setLocationShow(false);
        dispatch(setSelectedClosestLocation(null));
        dispatch(clearPersonDetails());
        dispatch(clearVehicleDetails());
        dispatch(clearSearchDataTable());
        dispatch(setClosestLocationByUnit([]));
        setTabValue(1);
        ClearAll();
    };

    const formRef = useRef(null);

    const onSubmit = (model) => {
        handleClose();
    };

    const onSaveActionClick = (buttonLabel) => {
        let data = {
            "CallID": selectedCall.callID,
            "Action": buttonLabel
        }
        dispatch(SaveCallActionTaken(data));
    }

    const onEverythingClicked = async () => {
        let data = {
            "CallID": selectedCall.callID,
            "DispEverything10n4": 1,
            "DispOther": 0
        }
        await dispatch(CloseSecurityCheckCall(data));
        handleClose();
    }

    const onRunRecordTagButtonClick = () => {
        setAddVehicleForm(!addVehicleForm);
        if (addPersonForm) {
            setAddPersonForm(false); // Close the Add Person form if open
        }
    }

    const onRunRecordPersonButtonClick = () => {
        setAddPersonForm(!addPersonForm);
        if (addVehicleForm) {
            setAddVehicleForm(false); // Close the Add Vehicle form if open
        }
    }

    const handleVehicleCancelClick = () => {
        setEditVehicleData(null);
        setAddVehicleForm(false);
    }

    const handlePersonCancelClick = () => {
        setAddPersonForm(false);
    }

    const handleNotesCancelClick = () => {
    }

    const setSelectedLocation = (value) => {
        dispatch(SaveAddressPointAsCallAddress(value, selectedCall.callID));
    }

    const handleOwnerInformation = (data) => {
        setOwnerInfoData(data);
    };

    const addDriver = () => {
        if (selectedCall.callID !== undefined) {
            if (ownerInfoData !== null) {
                const [state, zip] = (ownerInfoData.stateZip).split(" ");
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
                    "associationTypeID": 5,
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
                        "lName": ownerInfoData.name,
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
                        "dob": "",
                        "ageFrom": 0,
                        "ageTo": 0,
                        "race": "",
                        "sex": "",
                        "ethnicity": "",
                        "residentStatus": "",
                        "Email": "",
                        "IndivAddress":
                        {
                            "addressType": 0,
                            "streetNumber": "",
                            "dir": "",
                            "streetName": ownerInfoData.address,
                            "city": ownerInfoData.city,
                            "state": state,
                            "zipCode": parseInt(zip),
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
                dispatch(AddTrafficPerson(data));
                setOwnerInfoData(null);
            } else {
                dispatch(showMessage({
                    message: "No Person to add as driver",
                    autoHideDuration: 8000,
                    anchorOrigin: {
                        vertical: 'top',
                        horizontal: 'center'
                    },
                    variant: 'warning'
                }))
            }
        }
    };

    const handleTabChange = (event, newValue) => { setTabValue(newValue); }

    const editVehicle = (data) => {
        setEditVehicleData(data);
        setExpandVehicle(true);
        setVehicleForm(true);
    }

    // Memoize the mapped components
    const memoizedVehicles = useMemo(() => {
        return vehicles.map((value, index) => (
            <CallDisplayVehicle value={value} editVehicle={editVehicle}></CallDisplayVehicle>
        ));
    }, [vehicles]);

    const memoizedPersons = useMemo(() => {
        return callPersons.map((value, index) => (
            <PersonList value={value} ></PersonList>
        ));
    }, [callPersons]);

    const memoizedNotes = useMemo(() => {
        return callNotes.map((note, index) => (
            <NotesList value={note}></NotesList>
        ));
    }, [callNotes]);

    const handleEditClick = () => {
        setLocationShow(true);
    }

    const handleLocationClose = () => {
        setLocationShow(false);
    }

    useEffect(() => {
        if (selectedClosestLocation !== null) {
            setLocationShow(false);
        }
    }, [selectedClosestLocation]);

    useEffect(() => {
        if (securityStopCallSuccess) {
            if (DispatchUserCurrentStatus.unitID !== undefined && DispatchUserCurrentStatus.unitID !== 0) {
                dispatch(GetClosestLocationByUnit(DispatchUserCurrentStatus.unitID));
                dispatch(dispatchSecurityCallSuccessValue(false));
            }
        }
    }, [securityStopCallSuccess]);

    let tabDisabledStatus = ClosestLocationByUnitList === undefined && ClosestLocationByUnitList === null ? true : ClosestLocationByUnitList.length === 0 ? true : false;

    return (
        <div>
            {!isObjectNullOrEmpty(selectedCall) &&
                <Dialog
                    id='security_dialog'
                    fullWidth={true}
                    maxWidth={locationShow || addPersonForm || addVehicleForm || vehicles.length > 0 || callPersons.length > 0 ? 'lg' : 'md'}
                    open={open}
                    onClose={handleClose}
                    aria-labelledby="responsive-dialog-title"
                >
                    <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
                        <div>
                            <label style={fw_25}>{`SECURITY CHECK - UNIT ${DispatchUserUnitName} - ${currentRPSUserDetails.RPSName}`}</label>
                            <br></br>
                            <label style={fw_18}>{t("callNumber")}: {selectedCall.callID}</label>
                        </div>
                        <div>
                            <IconButton onClick={handleClose} aria-label="show more" className='flex justify-end mr-15 ml-[60%]' >
                                <Icon>close</Icon>
                            </IconButton>
                        </div>
                    </DialogTitle>
                    <DialogContent dividers>
                        <div>
                            <form
                                onSubmit={handleSubmit(onSubmit)}
                                ref={formRef}
                                autoSave={false}
                                autoComplete={false}
                            >
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-4 mt-0" >
                                    {selectedClosestLocation !== null && (locationShow || addPersonForm || addVehicleForm || vehicles.length > 0 || callPersons.length > 0) &&
                                        <Grid container spacing={1}>
                                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6} sx={{ position: 'relative' }}>
                                                <Loader loading={loader} />
                                                <br></br>
                                                {selectedClosestLocation !== null &&
                                                    <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
                                                        <CardContent style={{ backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText, height: "80px" }}>
                                                            <Grid container style={{ fontSize: '1.15rem' }} alignItems="center">
                                                                <Grid item xs={9} container>
                                                                    <Grid item xs={12} style={fw_50}>
                                                                        {selectedClosestLocation.placeName}
                                                                    </Grid>
                                                                    <Grid item xs={12} style={fw_50}>
                                                                        {selectedClosestLocation.description}
                                                                    </Grid>
                                                                    <Grid item xs={12} style={fw_35}>
                                                                        {selectedClosestLocation.latitude}: {selectedClosestLocation.longitude}
                                                                    </Grid>
                                                                </Grid>
                                                                <Grid item xs={3} container justifyContent="flex-end" alignItems="center">
                                                                    <Tooltip title="Edit Location">
                                                                        <IconButton
                                                                            onClick={handleEditClick}
                                                                            sx={{ color: 'white' }}
                                                                        // sx={{ color: (theme) => theme.palette.mode === 'light' ? 'white' : 'black' }} 
                                                                        >
                                                                            <EditIcon />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                    {locationShow && (
                                                                        <Tooltip title="Close">
                                                                            <IconButton onClick={handleLocationClose} sx={{ color: 'white' }} aria-label="close">
                                                                                <Icon>close</Icon>
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                    )}
                                                                </Grid>
                                                            </Grid>
                                                        </CardContent>
                                                    </Card>
                                                }
                                                <Grid container spacing={1}>
                                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                                        <Button color="secondary"
                                                            onClick={() => onSaveActionClick('Drive by/through')}
                                                            autoFocus
                                                            variant="contained"
                                                            fullWidth
                                                            className="m-4 dialogButtonCls"
                                                        >
                                                            {t('driveByThrough')}
                                                        </Button>
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                                        <Button color="secondary"
                                                            onClick={() => onSaveActionClick('Walk Around')}
                                                            autoFocus
                                                            fullWidth
                                                            variant="contained"
                                                            className="m-4 dialogButtonCls" >
                                                            {t('walkAround')}
                                                        </Button>
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                                        <Button color="secondary"
                                                            onClick={() => onSaveActionClick('Checked Door')}
                                                            autoFocus
                                                            fullWidth
                                                            variant="contained"
                                                            className="m-4 dialogButtonCls" >
                                                            {t('checkDoor')}
                                                        </Button>
                                                    </Grid>
                                                </Grid>
                                                <div className="m-4">
                                                    <React.Suspense fallback={<div>Loading...</div>}>
                                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNewNote" />} onReset={() => { }}>
                                                            <AddTrafficStopNote value={selectedCall} cancelCall={handleNotesCancelClick} />
                                                        </ErrorBoundary>
                                                        {memoizedNotes}
                                                    </React.Suspense>
                                                </div>
                                                <Grid container spacing={1}>
                                                    <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                                        <Button color="secondary"
                                                            onClick={onEverythingClicked}
                                                            autoFocus
                                                            variant="contained"
                                                            fullWidth
                                                            className="m-4 dialogButtonCls" >
                                                            {t('everything10To4')}
                                                        </Button>
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                                        <Button color="secondary"
                                                            // onClick={onSubmit}
                                                            autoFocus
                                                            fullWidth
                                                            variant="contained"
                                                            className="m-4 dialogButtonCls" >
                                                            {t('viewCheckHistory')}
                                                        </Button>
                                                    </Grid>
                                                </Grid>
                                                <Grid container spacing={1}>
                                                    <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                                        <Button color={addVehicleForm ? "primary" : "secondary"}
                                                            onClick={onRunRecordTagButtonClick}
                                                            autoFocus
                                                            fullWidth
                                                            variant="contained"
                                                            className="m-4 dialogButtonCls" >
                                                            {t('runOrRecordTag')}
                                                        </Button>
                                                    </Grid>
                                                    <Grid item xs={12} sm={12} md={12} lg={6} xl={6}>
                                                        <Button color={addPersonForm ? "primary" : "secondary"}
                                                            onClick={onRunRecordPersonButtonClick}
                                                            autoFocus
                                                            fullWidth
                                                            variant="contained"
                                                            className="m-4 dialogButtonCls">
                                                            {t('runOrRecordPerson')}
                                                        </Button>
                                                    </Grid>
                                                </Grid>
                                            </Grid>
                                            <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                                                <React.Suspense fallback={<div>Loading...</div>}>
                                                    {locationShow &&
                                                        <Box sx={{ border: 0, borderColor: 'lightgrey', borderRadius: 2, }}>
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
                                                                    <Tab style={{ color: tabDisabledStatus ? 'gray' : navbarTheme.palette.primary.contrastText, fontSize: "16px" }} label={t("closestLocation")}  {...a11yProps(0)} disabled={tabDisabledStatus} />
                                                                    <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: "16px" }} label={t("freeForm")}  {...a11yProps(1)} />
                                                                </Tabs>
                                                            </AppBar>

                                                            <TabPanel className="m-4" value={tabValue} index={0}>
                                                                {ClosestLocationByUnitList.length > 0 && ClosestLocationByUnitList.map(((item, index) => (
                                                                    <div key={index} name={item} onClick={() => setSelectedLocation(item)} >
                                                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ClosestLocation" />} onReset={() => { }}>
                                                                            <ClosestLocation value={item} selectedClosestLocation={selectedClosestLocation} />
                                                                        </ErrorBoundary>
                                                                    </div>
                                                                )))}
                                                            </TabPanel>
                                                            <TabPanel className="m-4" value={tabValue} index={1}>
                                                                <FreeFormAddress selectedCall={selectedCall} state={state}
                                                                    county={county}></FreeFormAddress>
                                                            </TabPanel>
                                                        </Box>
                                                    }
                                                    {
                                                        addVehicleForm &&
                                                        <div className="m-4">
                                                            <Typography style={fw_50} color="textPrimary" component="span" >Vehicle</Typography>
                                                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddVehicleEntry" />} onReset={() => { }}>
                                                                <AddVehicleEntry editVehicleData={editVehicleData} isManualEntry={true} isNcic={true} isVIN={true} saveVehicle={handleOwnerInformation} callID={selectedCall.callID} cancelCall={handleVehicleCancelClick}></AddVehicleEntry>
                                                            </ErrorBoundary>
                                                        </div>
                                                    }
                                                    {vehicles.length > 0 &&
                                                        <Typography style={fw_50} color="textPrimary" component="span" >Vehicle/s</Typography>
                                                    }
                                                    {ownerInfoData !== null &&
                                                        < Grid container spacing={1} justifyContent="right" className="mb-4 mt-0 flex flex-row">
                                                            <div className="float-right">
                                                                <Button
                                                                    // type="submit"
                                                                    color="secondary"
                                                                    onClick={addDriver}
                                                                    autoFocus
                                                                    variant="contained"
                                                                    className="m-4 dialogButtonCls"
                                                                >
                                                                    {t("driver")}
                                                                </Button>
                                                            </div>
                                                        </Grid>
                                                    }
                                                    {memoizedVehicles}
                                                    {addPersonForm &&
                                                        <div className="m-4">
                                                            <Typography style={fw_50} color="textPrimary" component="span" >Person</Typography>
                                                            {/* <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="TrafficStopAssociatedPerson" />} onReset={() => { }}>
                                                                <TrafficStopAssociatedPerson disabledAssociationType={selectedCall.trafficCallDriverArrestSummary !== undefined && selectedCall.trafficCallDriverArrestSummary === null ? true : false} cancelCall={handlePersonCancelClick}>
                                                                </TrafficStopAssociatedPerson>
                                                            </ErrorBoundary> */}
                                                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddPersonEntry" />} onReset={() => { }}>
                                                                <AddPersonEntry isManualEntry={true} isNcic={true} isDrivingLicense={true} cancelCall={handlePersonCancelClick}>
                                                                </AddPersonEntry>
                                                            </ErrorBoundary>
                                                        </div>
                                                    }
                                                    {callPersons.length > 0 &&
                                                        <Typography style={fw_50} color="textPrimary" component="span" >Person/s</Typography>
                                                    }
                                                    {memoizedPersons}
                                                </React.Suspense>
                                            </Grid>
                                        </Grid>
                                    }
                                    {!locationShow && !addPersonForm && !addVehicleForm && vehicles.length == 0 && callPersons.length == 0 &&
                                        <Grid container spacing={1}>
                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} sx={{ position: 'relative' }}>
                                                <Loader loading={loader} />
                                                {selectedClosestLocation === null &&
                                                    <Box sx={{ border: 0, borderColor: 'lightgrey', borderRadius: 2, }}>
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
                                                                <Tab style={{ color: tabDisabledStatus ? 'gray' : navbarTheme.palette.primary.contrastText, fontSize: "16px" }} label={t("closestLocation")}  {...a11yProps(0)} disabled={tabDisabledStatus} />
                                                                <Tab style={{ color: navbarTheme.palette.primary.contrastText, fontSize: "16px" }} label={t("freeForm")}  {...a11yProps(1)} />
                                                            </Tabs>
                                                        </AppBar>

                                                        <TabPanel className="m-4" value={tabValue} index={0}>
                                                            {ClosestLocationByUnitList.length > 0 && ClosestLocationByUnitList.map(((item, index) => (
                                                                <div key={index} name={item} onClick={() => setSelectedLocation(item)} >
                                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ClosestLocation" />} onReset={() => { }}>
                                                                        <ClosestLocation value={item} selectedClosestLocation={selectedClosestLocation} />
                                                                    </ErrorBoundary>
                                                                </div>
                                                            )))}
                                                        </TabPanel>
                                                        <TabPanel className="m-4" value={tabValue} index={1}>
                                                            <FreeFormAddress selectedCall={selectedCall} state={state}
                                                                county={county}></FreeFormAddress>
                                                        </TabPanel>
                                                    </Box>
                                                }
                                                {selectedClosestLocation !== null &&
                                                    <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
                                                        <CardContent style={{ backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText, height: "80px" }}>
                                                            <Grid container style={{ fontSize: '1.15rem' }} alignItems="center">
                                                                <Grid item xs={9} container>
                                                                    <Grid item xs={12} style={fw_50}>
                                                                        {selectedClosestLocation.placeName}
                                                                    </Grid>
                                                                    <Grid item xs={12} style={fw_50}>
                                                                        {selectedClosestLocation.description}
                                                                    </Grid>
                                                                    <Grid item xs={12} style={fw_35}>
                                                                        {selectedClosestLocation.latitude}: {selectedClosestLocation.longitude}
                                                                    </Grid>
                                                                </Grid>
                                                                <Grid item xs={3} container justifyContent="flex-end" alignItems="center">
                                                                    <Tooltip title="Edit Location">
                                                                        <IconButton
                                                                            onClick={handleEditClick}
                                                                            sx={{ color: 'white' }}
                                                                        // sx={{ color: (theme) => theme.palette.mode === 'light' ? 'white' : 'black' }} 
                                                                        >
                                                                            <EditIcon />
                                                                        </IconButton>
                                                                    </Tooltip>
                                                                    {locationShow && (
                                                                        <Tooltip title="Close">
                                                                            <IconButton onClick={handleLocationClose} sx={{ color: 'white' }} aria-label="close">
                                                                                <Icon>close</Icon>
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                    )}
                                                                </Grid>
                                                            </Grid>
                                                        </CardContent>
                                                    </Card>
                                                }
                                                {selectedClosestLocation !== null &&
                                                    <>
                                                        <Grid container spacing={1}>
                                                            <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                                                                <Button color="secondary"
                                                                    onClick={() => onSaveActionClick('Drive by/through')}
                                                                    autoFocus
                                                                    variant="contained"
                                                                    fullWidth
                                                                    className="m-4 dialogButtonCls" >
                                                                    {t('driveByThrough')}
                                                                </Button>
                                                            </Grid>
                                                            <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                                                                <Button color="secondary"
                                                                    onClick={() => onSaveActionClick('Walk Around')}
                                                                    autoFocus
                                                                    fullWidth
                                                                    variant="contained"
                                                                    className="m-4 dialogButtonCls" >
                                                                    {t('walkAround')}
                                                                </Button>
                                                            </Grid>
                                                            <Grid item xs={12} sm={12} md={4} lg={4} xl={4}>
                                                                <Button color="secondary"
                                                                    onClick={() => onSaveActionClick('Checked Door')}
                                                                    autoFocus
                                                                    fullWidth
                                                                    variant="contained"
                                                                    className="m-4 dialogButtonCls">
                                                                    {t('checkDoor')}
                                                                </Button>
                                                            </Grid>
                                                        </Grid>
                                                        <div className="m-4">
                                                            <React.Suspense fallback={<div>Loading...</div>}>
                                                                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNewNote" />} onReset={() => { }}>
                                                                    <AddTrafficStopNote value={selectedCall} cancelCall={handleNotesCancelClick} />
                                                                </ErrorBoundary>
                                                                {memoizedNotes}
                                                            </React.Suspense>
                                                        </div>
                                                        <Grid container spacing={1}>
                                                            <Grid item xs={12} sm={12} md={12} lg={3} xl={3}>
                                                                <Button color="secondary"
                                                                    onClick={onEverythingClicked}
                                                                    autoFocus
                                                                    variant="contained"
                                                                    fullWidth
                                                                    className="m-4 dialogButtonCls" >
                                                                    {t('everything10To4')}
                                                                </Button>
                                                            </Grid>
                                                            <Grid item xs={12} sm={12} md={12} lg={3} xl={3}>
                                                                <Button color="secondary"
                                                                    // onClick={onSubmit}
                                                                    autoFocus
                                                                    fullWidth
                                                                    variant="contained"
                                                                    className="m-4 dialogButtonCls">
                                                                    {t('viewCheckHistory')}
                                                                </Button>
                                                            </Grid>
                                                            <Grid item xs={12} sm={12} md={12} lg={3} xl={3}>
                                                                <Button color={addVehicleForm ? "primary" : "secondary"}
                                                                    onClick={onRunRecordTagButtonClick}
                                                                    autoFocus
                                                                    fullWidth
                                                                    variant="contained"
                                                                    className="m-4 dialogButtonCls" >
                                                                    {t('runOrRecordTag')}
                                                                </Button>
                                                            </Grid>
                                                            <Grid item xs={12} sm={12} md={12} lg={3} xl={3}>
                                                                <Button color={addPersonForm ? "primary" : "secondary"}
                                                                    onClick={onRunRecordPersonButtonClick}
                                                                    autoFocus
                                                                    fullWidth
                                                                    variant="contained"
                                                                    className="m-4 dialogButtonCls">
                                                                    {t('runOrRecordPerson')}
                                                                </Button>
                                                            </Grid>
                                                        </Grid>
                                                    </>
                                                }
                                            </Grid>
                                        </Grid>
                                    }
                                </Grid>
                                <div className="float-right">
                                    <Button type="submit" autoFocus onClick={handleClose} className="m-4 dialogButtonCls" color="primary" variant="contained">
                                        {t('cancel')}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </DialogContent>
                </Dialog>
            }
        </div >
    );
});

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
}

export default AddSecurityCall;