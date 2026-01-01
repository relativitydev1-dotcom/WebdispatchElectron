import React, { forwardRef, useRef, useImperativeHandle, useEffect, useCallback, useMemo } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { useTranslation } from 'react-i18next';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';
import Grid from "@mui/material/Grid";
import { useForm } from "react-hook-form";
import { makeStyles } from "@mui/styles";
import { useDispatch, useSelector } from 'react-redux';
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import './AddTrafficStop.css';
import ClosestLocation from 'src/app/main/components/ClosestLocation/ClosestLocation';
import {
  AddTrafficPerson, CancelDispatchCall, DeleteInvolvedVehicle, dispatchCallDispositionSuccess, GetClosestLocationByUnit, GetTrafficStopDispositionsAndTrafficStopReasons,
  SaveAddressPointAsCallAddress, SaveStopLocation, setClosestLocationByUnit, setSelectedClosestLocation
} from '../../store/dispatchCallSlice';
import { Accordion, AccordionDetails, AccordionSummary, Autocomplete, Backdrop, Tabs, Tab, TextField, Typography, AppBar, Card, CardContent, Tooltip, DialogActions } from '@mui/material';
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { clearPersonDetails, clearSearchDataTable, setNCICTrafficStopSearch } from '../../store/personSlice';
import TrafficStopMap from './TrafficStopMap/TrafficStopMap';
import TrafficStopReason from './TrafficStopReason/TrafficStopReason';
import TrafficStopDisposition from './TrafficStopDisposition/TrafficStopDisposition';
import { Box, fontSize } from '@mui/system';
import { showMessage } from 'app/store/fuse/messageSlice';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import TabPanel from '../TabPanel/TabPanel';
import { isObjectNullOrEmpty, isValidLocation } from '../../utils/utils';
import EditIcon from "@mui/icons-material/Edit";
import Loader from '../../SharedComponents/Loader/Loader';
import SwitchToggle from '../../SharedComponents/SwitchToggle/Switch';
import { clearVehicleDetails } from '../../store/vehicleSlice';
import FreeFormAddress from '../../SharedComponents/FreeFormAddress/FreeFormAddress';
import { useWorker } from '@koale/useworker';
import getDataUsingWorker from 'src/app/security/backgroundThread.worker';
import { SaveMapDarkMode } from 'src/app/auth/store/userSlice';
import ConfirmationDialog from '../ConfirmationDialog/ConfirmationDialog';

const AddTrafficStopNote = React.lazy(() => import('./AddTrafficStopNote/AddTrafficStopNote'));
const NotesList = React.lazy(() => import('../../SharedComponents/NotesList/NotesList'));
const CallDisplayVehicle = React.lazy(() => import('../../SharedComponents/CallDisplayVehicle/CallDisplayVehicle'));
const PersonList = React.lazy(() => import('../../SharedComponents/PersonList/PersonList'));
const AddVehicleEntry = React.lazy(() => import('../../SharedComponents/AddVehicleEntry/AddVehicleEntry'));
const AddPersonEntry = React.lazy(() => import('../../SharedComponents/AddPersonEntry/AddPersonEntry'));

const useStyles = makeStyles((theme) => ({
  backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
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
}))

const fw_25 = {
  fontWeight: '800',
  fontSize: '25px'
}

const fw_16 = {
  fontWeight: '800',
  fontSize: '16px',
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

const AddTrafficStopDialog = forwardRef((props, ref) => {
  const { t } = useTranslation('languageConfig');
  const dispatch = useDispatch();
  const classes = useStyles(props);
  const navbarTheme = useSelector(selectNavbarTheme);
  const [open, setOpen] = React.useState(false);

  const tab_css = {
    backgroundColor: navbarTheme.palette.secondary.main,
    color: navbarTheme.palette.primary.contrastText,
  }

  const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
    mode: 'onChange',
  });

  const { isValid, dirtyFields, errors } = formState;

  const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
  const ClosestLocationByUnitList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.ClosestLocationByUnitList);
  const DispatchUserCurrentStatus = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserCurrentStatus);
  const selectedClosestLocation = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedClosestLocation);
  const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callDetails);
  const vehicles = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicles);
  const callPersons = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callPersons);
  const callNotes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callNotes);
  const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.loader);
  const NCICTrafficStopSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICTrafficStopSearchData);
  const themes = useSelector(({ fuse }) => fuse.settings.current);
  const DispatchUserUnitName = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchUserUnitName);
  const trafficStopCallSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.trafficStopCallSuccess);
  const vehicleLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicleLoader);
  const user = useSelector(({ auth }) => auth.user);

  const [state, setState] = React.useState("");
  const [county, setCounty] = React.useState("");

  useEffect(() => {
    if (user.data.state && user.data.county) {
      setState(user.data.state);
      setCounty(user.data.county);
    }
  }, [user]);

  const [openMsg, setOpenMsg] = React.useState(false);
  const [addPersonForm, setAddPersonForm] = React.useState(true);
  const [addNoteForm, setAddNoteForm] = React.useState(true);
  const [addVehicleForm, setVehicleForm] = React.useState(true);
  const [expandVehicle, setExpandVehicle] = React.useState(true);
  const [expandNotes, setExpandNotes] = React.useState(false);
  const [expandPerson, setExpandPerson] = React.useState(false);
  const [showMap, setShowMap] = React.useState(true);
  const [locationShow, setLocationShow] = React.useState(true);
  const [ncicSearchData, setNcicSearchData] = React.useState([]);
  const [ownerInfoData, setOwnerInfoData] = React.useState(null);
  const [editVehicleData, setEditVehicleData] = React.useState(null);
  const [deleteVehicleData, setDeleteVehicleData] = React.useState(null);
  const [tabValue, setTabValue] = React.useState(1);
  const [darkMode, setDarkMode] = React.useState(false);
  const [refreshMap, setRefreshMap] = React.useState(false);
  const [showCancel, setShowCancel] = React.useState(false);
  const [mapKey, setMapKey] = React.useState(0); // Unique key for remounting the component
  const isloading = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.isloading);

  useEffect(() => {
    setDarkMode(themes.isMapDarkMode);
    setMapKey((prevKey) => prevKey + 1);
  }, [themes]);

  useEffect(() => {
    if (vehicles.length === 0 && callPersons.length === 0 && callNotes.length === 1 && selectedClosestLocation === null) {
      setShowCancel(true);
    } else {
      setShowCancel(false);
    }
  }, [vehicles, callPersons, callNotes, selectedClosestLocation]);

  const handleDarkMode = async (event) => {
    const id = localStorage.getItem('userId');
    const isMapDarkMode = event.target.checked
    const data = { isMapDarkMode, userId: id };
    dispatch(SaveMapDarkMode(data));
  };

  const handleClickOpen = () => {
    setOpen(true);
  };

  useImperativeHandle(ref, () => ({
    openTrafficStop() {
      dispatch(setNCICTrafficStopSearch(null));
      setValue("Officer", currentRPSUserDetails.RPSName);
      handleClickOpen();
    }
  }));

  useEffect(() => {
    if (trafficStopCallSuccess) {
      // if (isValidLocation({ latitude: selectedCall.startingLatitude, longitude: selectedCall.startingLongitude })) {
      setRefreshMap(prevState => !prevState);
      if (DispatchUserCurrentStatus.unitID !== undefined && DispatchUserCurrentStatus.unitID !== 0) {
        dispatch(GetClosestLocationByUnit(DispatchUserCurrentStatus.unitID));
      }
      // }
    }
  }, [trafficStopCallSuccess]);

  const handleCancelDispatch = async () => {
    await dispatch(CancelDispatchCall(selectedCall.callID));
    handleClose();
  }

  const handleClose = () => {
    setOpen(false);
    setShowMap(true);
    setLocationShow(true);
    dispatch(setNCICTrafficStopSearch(null));
    dispatch(setSelectedClosestLocation(null));
    dispatch(dispatchCallDispositionSuccess(false));
    dispatch(clearSearchDataTable());
    dispatch(clearPersonDetails());
    dispatch(clearVehicleDetails());
    dispatch(setClosestLocationByUnit([]));
    ClearAll();
  };

  const handleRawFormCancel = () => {
    setShowMap(true);
    setNcicSearchData([]);
  };

  const handleOwnerInformation = (data) => {
    setOwnerInfoData(data);
    setShowMap(true);
    setNcicSearchData([]);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const ClearAll = () => {
    setAddPersonForm(true);
    setAddNoteForm(true);
    setVehicleForm(true);
    setExpandVehicle(true);
    setExpandNotes(false);
    setExpandPerson(false);
    setOwnerInfoData(null);
    setNcicSearchData([]);
    setEditVehicleData(null);
    setDeleteVehicleData(null);
  };

  const formRef = useRef(null);

  const onSubmit = (model) => {
    handleClose();
  };

  const addDriver = () => {
    if (selectedCall.callID !== undefined) {
      if (ownerInfoData !== null) {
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
            "birthState": ownerInfoData.birthState,
            "maritalStatus": 0,
            "natTypeID": 0,
            "immigDocTypeID": 0,
            "immigDocNum": "",
            "legalAlien": "",
            "usCitizen": "",
            "ageType": 5,
            "dob": ownerInfoData.dob,
            "ageFrom": 0,
            "ageTo": 0,
            "race": ownerInfoData.race,
            "sex": ownerInfoData.sex,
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
              "zipCode": 0,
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
        setExpandPerson(true)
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

  const setSelectedLocation = (value) => {
    dispatch(SaveAddressPointAsCallAddress(value, selectedCall.callID));
  };

  const handlemarkStopLocation = () => {
    dispatch(SaveStopLocation(selectedCall.callID, DispatchUserCurrentStatus.unitID))
  };

  const addPersonClick = (event) => {
    event.stopPropagation();
    setAddPersonForm(true);
    setExpandPerson(true);
    setExpandVehicle(false);
    setExpandNotes(false);
  };

  const addNotesClick = (event) => {
    event.stopPropagation();
    setExpandNotes(true);
    setAddNoteForm(true);
  };

  const addVehicleClick = (event) => {
    event.stopPropagation();
    setExpandVehicle(true);
    setVehicleForm(true);
  };

  const handleNotesCancelClick = () => {
    setAddNoteForm(false);
  };

  const handlePersonCancelClick = () => {
    setAddPersonForm(false);
  };

  const handleVehicleCancelClick = () => {
    setEditVehicleData(null);
    setDeleteVehicleData(null);
    setVehicleForm(false);
    setNcicSearchData([]);
    dispatch(clearVehicleDetails());
  };

  // UseCallback for event handlers
  const handleVehicleAccordion = useCallback((event, isExpanded) => {
    setExpandVehicle(isExpanded);
  }, []);

  const handlePersonAccordion = useCallback((event, isExpanded) => {
    setExpandPerson(isExpanded);
  }, []);

  const handleNotesAccordion = useCallback((event, isExpanded) => {
    setExpandNotes(isExpanded);
  }, []);

  const editVehicle = (data) => {
    setEditVehicleData(data);
    setExpandVehicle(true);
    setVehicleForm(true);
  }

  const handleCloseMsg = (newValue) => {
    setOpenMsg(false);
    if (newValue) {
      let body = {
        "vehicleInvolvedID": deleteVehicleData.vehicleInvolvedID,
        "callID": selectedCall.callID,
        "vehicleID": deleteVehicleData.vehicleID
      }
      dispatch(DeleteInvolvedVehicle(body));
    }
  }

  const deleteVehicle = (data) => {
    setOpenMsg(true);
    setDeleteVehicleData(data);
  }

  // Memoize the mapped components
  const memoizedVehicles = useMemo(() => {
    return vehicles.map((value, index) => (
      <CallDisplayVehicle value={value} editVehicle={editVehicle} deleteVehicle={deleteVehicle}></CallDisplayVehicle>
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

  useEffect(() => {
    if (NCICTrafficStopSearchData !== null) {
      if (NCICTrafficStopSearchData.rawReponse !== undefined && NCICTrafficStopSearchData.rawReponse !== null) {
        setNcicSearchData(NCICTrafficStopSearchData.rawReponse);
        setShowMap(false);
        switch (NCICTrafficStopSearchData.searchType) {
          case 'VehicleSearchByVin':
            setExpandPerson(false);
            setAddPersonForm(false);
            setExpandVehicle(true);
            setVehicleForm(true);
            break;
          case 'VehicleSearchLicense':
            setExpandPerson(false);
            setAddPersonForm(false);
            setExpandVehicle(true);
            setVehicleForm(true);
            break;
          case 'PersonSearchByDL':
            setExpandPerson(true);
            setAddPersonForm(true);
            setExpandVehicle(false);
            setVehicleForm(false);
            break;
          case 'PersonSearchByName':
            setExpandPerson(true);
            setAddPersonForm(true);
            setExpandVehicle(false);
            setVehicleForm(false);
            break;
          default:
            break;
        }
      }
    } else {
      setShowMap(true);
      setNcicSearchData([]);
    }
  }, [NCICTrafficStopSearchData]);

  useEffect(() => {
    if (ClosestLocationByUnitList !== undefined && ClosestLocationByUnitList !== null) {
      if (ClosestLocationByUnitList.length !== 0) {
        setTabValue(0);
      }
    }
  }, [ClosestLocationByUnitList]);

  const handleEditClick = () => {
    setLocationShow(true);
  }

  const handleLocationClose = () => {
    setLocationShow(false);
  }

  useEffect(() => {
    if (selectedClosestLocation !== null) {
      setLocationShow(false);
    } else {                                       // if no closest location is selected then display locations
      setLocationShow(true);
    }
  }, [selectedClosestLocation]);

  const tabDisabledStatus = ClosestLocationByUnitList === undefined && ClosestLocationByUnitList === null ? true : ClosestLocationByUnitList.length === 0 ? true : false;

  const [dispatchWorkerGetClosestUnit] = useWorker(getDataUsingWorker, { autoTerminate: true });

  useEffect(() => {
    const timer = () => setTimeout(() => {
      if (DispatchUserCurrentStatus.unitID !== undefined && trafficStopCallSuccess) {
        dispatchGetClosestUnitBGT(`dispatch/api/trafficstop/GetClosestLocationByUnit/${DispatchUserCurrentStatus.unitID}`);
      }
    }, 5000);
    const timerId = timer();
    return () => {
      clearTimeout(timerId);
    };
  }, [DispatchUserCurrentStatus, trafficStopCallSuccess]);

  const dispatchGetClosestUnitBGT = async url => {
    try {
      if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
        let data = await dispatchWorkerGetClosestUnit({
          APIUrl: localStorage.getItem('tenant').concat(url),
          Token: Cookies.get('jwt_access_token')
        });
        const result = JSON.parse(decrypt(data))
        dispatch(setClosestLocationByUnit(result));
      }
    } catch (e) {
      //console.log(e);
    }
  };

  return (
    <div>
      {!isObjectNullOrEmpty(selectedCall) &&
        <Dialog
          id='traffic_dialog'
          fullWidth={true}
          maxWidth='xl'
          open={open}
          aria-labelledby="responsive-dialog-title"
        >
          <DialogTitle style={{ display: "flex", justifyContent: "space-between" }} id="responsive-dialog-title">
            <Grid container spacing={1}>
              <Grid item xs={12} sm={12} md={12} lg={2} xl={2}>
                <div>
                  <label style={fw_25}>{t('trafficStop')}</label>
                </div>
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={2} xl={2}>
                <div>
                  <label style={fw_18}>{t("callNumber")}: {selectedCall.callID} </label>
                </div>
              </Grid>
            </Grid>
            <div className='float-right'>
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
            <DialogContent dividers style={{ maxHeight: 'calc(100vh - 200px)', overflow: 'auto', }}>
              <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-4">
                <Grid container spacing={1}>
                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6} sx={{ position: 'relative' }}>
                    {locationShow &&
                      <Box sx={{ border: 0, borderColor: 'lightgrey', borderRadius: 2, }}>
                        <Loader loading={loader} />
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
                        <TabPanel className='m-4' value={tabValue} index={0} >
                          {ClosestLocationByUnitList && ClosestLocationByUnitList.map(((item, index) => (
                            <div key={index} name={item} onClick={() => setSelectedLocation(item)} >
                              <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ClosestLocation" />} onReset={() => { }}>
                                <ClosestLocation value={item}
                                  selectedClosestLocation={selectedClosestLocation}
                                />
                              </ErrorBoundary>
                            </div>
                          )))}
                        </TabPanel>
                        <TabPanel className='m-4' value={tabValue} index={1}>
                          <FreeFormAddress selectedCall={selectedCall} state={state}
                            county={county}></FreeFormAddress>
                        </TabPanel>
                      </Box>
                    }
                    {selectedClosestLocation !== null &&
                      <Box
                        sx={{
                          border: 1, borderRadius: '8px 8px 8px 8px', p: 1,
                          borderColor: (theme) => theme.palette.mode === 'light' ? theme.palette.primary.dark : theme.palette.primary.light,
                        }}>
                        <>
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
                                      // sx={{ color: (theme) => theme.palette.mode === 'light' ? 'white' : 'black' }} >
                                      sx={{ color: 'white' }} >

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

                          {/* Add Vehicles */}
                          <Accordion className="mb-2 mt-0"
                            id='traffic_stop'
                            expanded={expandVehicle}
                            onChange={handleVehicleAccordion}>
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              aria-controls="panel2a-content"
                            >
                              <div id='icon_text'>
                                <Icon>
                                  drive_eta
                                </Icon>
                                <Typography color="textPrimary" component="span" style={fw_16}>Vehicle</Typography>
                              </div>
                              <div style={{ marginLeft: "auto" }}>
                                <IconButton
                                  onClick={(event) => addVehicleClick(event)}
                                  aria-label="show more"
                                >
                                  <Icon>add</Icon>
                                </IconButton>
                              </div>
                            </AccordionSummary>
                            <AccordionDetails>
                              <React.Suspense fallback={<div>Loading...</div>}>
                                {addVehicleForm && (
                                  <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddVehicleEntry" />} onReset={() => { }}>
                                    <AddVehicleEntry editVehicleData={editVehicleData} isManualEntry={true} isNcic={true} isVIN={true} saveVehicle={handleOwnerInformation} callID={selectedCall.callID} cancelCall={handleVehicleCancelClick}></AddVehicleEntry>
                                  </ErrorBoundary>
                                )}
                                {ownerInfoData !== null &&
                                  < Grid container spacing={1} justifyContent="right" className="mb-4 mt-0 flex flex-row">
                                    <div className="float-right">
                                      <Button
                                        // type="submit"
                                        color="secondary"
                                        onClick={addDriver}
                                        autoFocus
                                        variant="contained"
                                        className="m-4 "
                                      >
                                        {t("driver")}
                                      </Button>
                                    </div>
                                  </Grid>
                                }
                                <div style={{ position: 'relative' }}>
                                  <Loader loading={vehicleLoader} />
                                  {memoizedVehicles}
                                </div>
                              </React.Suspense>
                            </AccordionDetails>
                          </Accordion>

                          {/* Add Notes */}
                          <Accordion className="mb-2 mt-0"
                            id='traffic_stop'
                            expanded={expandNotes}
                            onChange={handleNotesAccordion}>
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              aria-controls="panel2a-content"
                            >
                              <div id='icon_text'>
                                <Icon aria-label="notes">
                                  notes
                                </Icon>
                                <Typography color="textPrimary" component="span" style={fw_16}>{t("narrative")}</Typography>
                              </div>
                              <div style={{ marginLeft: "auto" }}>
                                <IconButton
                                  onClick={(event) => addNotesClick(event)}
                                  aria-label="show more"
                                >
                                  <Icon>add</Icon>
                                </IconButton>
                              </div>
                            </AccordionSummary>
                            <AccordionDetails>
                              <React.Suspense fallback={<div>Loading...</div>}>
                                {addNoteForm &&
                                  <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddTrafficStopNote" />} onReset={() => { }}>
                                    <AddTrafficStopNote
                                      value={selectedCall} cancelCall={handleNotesCancelClick}
                                      expand={expandNotes} />
                                  </ErrorBoundary>
                                }
                                {memoizedNotes}
                              </React.Suspense>
                            </AccordionDetails>
                          </Accordion>

                          {/* Add Persons */}
                          <Accordion className="mb-2 mt-0"
                            id='traffic_stop'
                            expanded={expandPerson}
                            onChange={handlePersonAccordion}>
                            <AccordionSummary
                              expandIcon={<ExpandMoreIcon />}
                              aria-controls="panel2a-content"
                            >
                              <div id='icon_text'>
                                <Icon aria-label="person">
                                  person
                                </Icon>
                                <Typography color="textPrimary" component="span" style={fw_16}>Person</Typography>
                              </div>
                              <div style={{ marginLeft: "auto" }}>
                                <IconButton
                                  onClick={(event) => addPersonClick(event)}
                                  aria-label="show more"
                                >
                                  <Icon>add</Icon>
                                </IconButton>
                              </div>
                            </AccordionSummary>
                            <AccordionDetails>
                              <React.Suspense fallback={<div>Loading...</div>}>
                                {addPersonForm &&
                                  <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddPersonEntry" />} onReset={() => { }}>
                                    <AddPersonEntry isManualEntry={true} isNcic={true} isDrivingLicense={true} cancelCall={handlePersonCancelClick}>
                                    </AddPersonEntry>
                                  </ErrorBoundary>
                                }
                                {memoizedPersons}
                              </React.Suspense>
                            </AccordionDetails>
                          </Accordion>
                        </>
                      </Box>
                    }
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                    <Grid container spacing={1}>
                      <Grid item xs={12} sm={12} md={12} lg={4} xl={4} className='mb-4'>
                        <div className='mt-4'>
                          <label style={fw_18}>
                            {t('start')}:
                            {selectedCall.startingLatitude && selectedCall.startingLongitude
                              ? ` ${selectedCall.startingLatitude}, ${selectedCall.startingLongitude}`
                              : selectedCall.startingLatitude || selectedCall.startingLongitude
                                ? ` ${selectedCall.startingLatitude || selectedCall.startingLongitude}`
                                : ''}
                          </label>
                        </div>
                      </Grid>
                      <Grid item xs={12} sm={12} md={12} lg={4} xl={4}>
                        <div className='mt-4'>
                          <label style={fw_18}>
                            {t('stop')}:
                            {selectedCall.endingLatitude && selectedCall.endingLongitude
                              ? ` ${selectedCall.endingLatitude}, ${selectedCall.endingLongitude}`
                              : selectedCall.endingLatitude || selectedCall.endingLongitude
                                ? ` ${selectedCall.endingLatitude || selectedCall.endingLongitude}`
                                : ''}
                          </label>
                        </div>
                      </Grid>
                      <Grid item xs={12} sm={12} md={12} lg={2} xl={2}>
                        <div className="float-right mb-2">
                          <Button onClick={handlemarkStopLocation} color="secondary" className="mb-4 mr-4 ml-4" autoFocus variant="contained">
                            {t('markStop')}
                          </Button>
                        </div>
                      </Grid>
                      <Grid item xs={12} sm={12} md={12} lg={1} xl={1}>
                        {showMap &&
                          <div >
                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                              <SwitchToggle value={darkMode}
                                onchange={handleDarkMode} label={t('darkMode')}
                              ></SwitchToggle>
                            </ErrorBoundary>
                          </div>
                        }
                      </Grid>
                    </Grid>
                    {ncicSearchData.length > 0 &&
                      <>
                        {ncicSearchData.map((response, index) => (
                          <>
                            <Box component="fieldset" style={{ height: "400px", overflowY: "auto" }} sx={{ border: '1px solid #ccc', padding: 2, borderRadius: '5px' }}>
                              <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("rawResponse")}</legend>
                              <Grid className="flex flex-row" item style={{ padding: '0px', width: "525px" }}>
                                <div className='NCICCallCaller' dangerouslySetInnerHTML={{
                                  __html: response.replace(/(?:\r\n|\r|\n)/g, '<br>')
                                }}
                                ></div>
                              </Grid>
                            </Box>
                            <br />
                          </>
                        ))
                        }
                        <div className="float-right">
                          <Button autoFocus onClick={handleRawFormCancel} className="m-4 dialogButtonCls" color="primary" variant="contained">
                            {t('cancel')}
                          </Button>
                        </div>
                      </>
                    }
                    {showMap &&
                      <>
                        {selectedCall.startingLatitude !== undefined && selectedCall.startingLongitude !== undefined &&
                          <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="TrafficStopMap" />} onReset={() => { }}>
                            <Loader loading={isloading} />
                            <TrafficStopMap
                              key={mapKey}
                              startingLatitude={selectedCall.startingLatitude}
                              startingLongitude={selectedCall.startingLongitude}
                              selectedLocation={selectedClosestLocation}
                              endingLatitude={selectedCall.endingLatitude}
                              endingLongitude={selectedCall.endingLongitude}
                              closestLatitude={selectedClosestLocation === null ? "" : selectedClosestLocation.latitude}
                              closestLongitude={selectedClosestLocation === null ? "" : selectedClosestLocation.longitude}
                              //{selectedClosestLocation.latitude}: {selectedClosestLocation.longitude}
                              darkMode={darkMode}
                              refreshMap={refreshMap}
                            ></TrafficStopMap>
                          </ErrorBoundary>
                        }
                      </>
                    }

                    <div style={{ paddingTop: "21px" }}>
                      <TrafficStopReason setShowCancel={setShowCancel} probableCauseID={(selectedCall.trafficCallDriverArrestSummary !== null && selectedCall.trafficCallDriverArrestSummary !== undefined) ? selectedCall.trafficCallDriverArrestSummary.probableCauseID : 0} callID={selectedCall.callID} ></TrafficStopReason>
                    </div>

                    <div style={{ paddingTop: "21px" }} >
                      <TrafficStopDisposition handleClose={handleClose} callID={selectedCall.callID}></TrafficStopDisposition>
                    </div>
                  </Grid>
                </Grid>
              </Grid>
              <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog_Traffic_Stop" />} onReset={() => { }}>
                <ConfirmationDialog
                  id="ringtone-menu"
                  keepMounted
                  open={openMsg}
                  text={t("areYouSure")}
                  onClose={handleCloseMsg}
                >
                </ConfirmationDialog>
              </ErrorBoundary>
            </DialogContent>
            <DialogActions
              style={{
                position: "sticky",
                bottom: 0,
                zIndex: 1,
                padding: "8px 24px",
                borderTop: "1px solid rgba(0, 0, 0, 0.12)",
                backgroundColor: navbarTheme.palette.mode === 'light' ? 'white' : 'black',
              }}
            >
              {showCancel &&
                <div className="mr-25" style={{ marginRight: "400px" }}>
                  <Button type="submit" autoFocus onClick={handleCancelDispatch} className="m-4 dialogButtonCls" color="primary" variant="contained">
                    {t('cancel')}
                  </Button>
                </div>
              }
              <div className="float-right">
                <Button type="submit" autoFocus onClick={handleClose} className="m-4 dialogButtonCls" color="secondary" variant="contained">
                  {t('close')}
                </Button>
              </div>
            </DialogActions>
          </form>
        </Dialog >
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

export default AddTrafficStopDialog;