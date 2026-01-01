import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import CardActions from '@mui/material/CardActions';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Collapse from '@mui/material/Collapse';
import Icon from '@mui/material/Icon';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Badge';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import { withStyles } from '@mui/styles';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import CallNotesInfo from '../../components/CallNotesInfo/CallNotesInfo';
import CallUnitInfo from '../../components/CallUnitInfo';
import CallWreckersInfo from '../../components/CallWreckersInfo';
import AddWreckersDialog from '../../Dailog/AddWreckersDialog';
import AddLocation from '../../Dailog/AddLocation';
import DispatchIncidentsInfo from '../../components/DispatchIncidentsInfo';
import HistoryCallInfo from '../../components/HistoryCallInfo';
import HistoryAlertCallInfo from '../../components/HistoryAlertCallInfo';
import AddFile from '../../Dailog/AddFile';
import AddAttachments from '../../Dailog/AddAttachments';
import AddCallDisposition from '../../Dailog/AddCallDisposition';
import CallDispositionInfo from '../../components/CallDispositionInfo';
import clsx from 'clsx';
import "./DispatchDetails.css";
import AddNewNote from '../../components/AddNote/AddNewNote';
import AddPersonDialog from '../../Dailog/AddPersonDialog';
import AddProbableCause from '../../Dailog/AddProbableCause';
import AssociatedPerson from '../../components/AssociatedPerson/AssociatedPerson';
import { makeStyles } from '@mui/styles';
import { DeleteInvolvedVehicle, getDispatchCalls, setImprovedNoteResponse } from '../../store/dispatchCallSlice';
import AddVehicle from '../../Dailog/AddVehicle';
import AttachmentInfo from '../../components/AttachmentInfo/AttachmentInfo';
import Loader from '../../SharedComponents/Loader/Loader';
import ConfirmationDialog from '../../components/ConfirmationDialog/ConfirmationDialog';
import CallDisplayVehicle from '../../SharedComponents/CallDisplayVehicle/CallDisplayVehicle';

const StyledBadge = withStyles((theme) => ({
    badge: {
        right: -12,
        top: 6,
        border: `2px solid ${theme.palette.background.paper}`,
        padding: '0 4px',
    },
}))(Badge);

const useStyles = makeStyles((theme) => ({
    rootTab: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
    cardRoot: { minWidth: 275 },
    title: {
        fontSize: 20,
        fontStyle: 'bold',
        textAlign: 'center',
    },
    expand: {
        transform: 'rotate(0deg)',
        transition: theme.transitions.create('transform', {
            duration: theme.transitions.duration.shortest,
        }),
    },
    titleRight: {
        fontSize: 15,
        fontStyle: 'medium',
        textAlign: 'center',
    },
    titleRightResolution: {
        fontSize: 11,
        fontStyle: 'medium',
        textAlign: 'center',
    },
    badgesize: {
        fontSize: 10,
    },
    expandOpen: { transform: 'rotate(180deg)', },
}));

const cardStyle = {
    margin: '2px',
    cursor: 'pointer'
};

const m_2 = {
    textAlign: "center",
    fontSize: "15px",
    fontWeight: "500px"
};

function DispatchDetails(props) {
    const classes = useStyles(props);
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const callNotes = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callNotes);
    const callPersons = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callPersons);
    const callUnits = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callUnits);
    const vehicles = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicles);
    const locationHistoryCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.locationHistoryCall);
    const locationHistoryCount = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.locationHistoryCount);
    const locationAlertCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.locationAlertCall);
    const callWreckers = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callWreckers);
    const dispatchIncidents = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.dispatchIncidents);
    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
    const callDetails = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.callDetails);
    const attachmentFiles = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.attachmentFiles);
    const ProbableCause = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.ProbableCause);
    const CallDispositions = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.CallDispositions);
    const vehicleLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicleLoader);
    const DispatchNoteSettings = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.DispatchNoteSettings);

    const [callNoteExpanded, setCallNoteExpanded] = React.useState(false);
    const [showAPCONotes, setShowAPCONotes] = React.useState(false);
    const [noteTabValue, setNoteTabValue] = React.useState(0);
    const [callPersonsExpanded, setCallPersonsExpanded] = React.useState(false);
    const [callUnitsExpanded, setCallUnitsExpanded] = React.useState(false);
    const [callWreckersExpanded, setCallWreckersExpanded] = React.useState(false);
    const [dispatchIncidentsExpanded, setDispatchIncidentsExpanded] = React.useState(false);
    const [vehiclesExpanded, setVehiclesExpanded] = React.useState(false);
    const [locationHistoryExpanded, setLocationHistoryExpanded] = React.useState(false);
    const [locationAlertExpanded, setLocationAlertExpanded] = React.useState(false);
    const [callDispositionExpanded, setCallDispositionExpanded] = React.useState(false);
    const [attachmentExpanded, setAttachmentExpanded] = React.useState(false);
    const [probableCauseExpanded, setProbableCauseExpanded] = React.useState(false);
    const [expanded, setExpanded] = React.useState(false);
    const [timeElapse, setTimeElapse] = useState(false);
    const [deleteVehicleData, setDeleteVehicleData] = React.useState(null);
    const [openMsg, setOpenMsg] = React.useState(false);

    const handleCallNoteExpandClick = () => { setCallNoteExpanded(!callNoteExpanded); dispatch(setImprovedNoteResponse(null)); };
    const handleCallPersonsExpandClick = () => { setCallPersonsExpanded(!callPersonsExpanded); };
    const handleCallUnitsExpandClick = () => { setCallUnitsExpanded(!callUnitsExpanded); };
    const handleCallWreckersExpandClick = () => { setCallWreckersExpanded(!callWreckersExpanded); };
    const handleDispatchIncidentsExpandClick = () => { setDispatchIncidentsExpanded(!dispatchIncidentsExpanded); };
    const handleVehiclesExpandClick = () => { setVehiclesExpanded(!vehiclesExpanded); };
    const handleLocationHistoryExpandClick = () => { setLocationHistoryExpanded(!locationHistoryExpanded); };
    const handleLocationAlertExpandClick = () => { setLocationAlertExpanded(!locationAlertExpanded); };
    const handleCallDispositionExpandedClick = () => { setCallDispositionExpanded(!callDispositionExpanded); };
    const handlattachmentExpandedExpandedClick = () => { setAttachmentExpanded(!attachmentExpanded); };
    const handlsetProbableCauseExpandedExpandedClick = () => { setProbableCauseExpanded(!probableCauseExpanded); };
    const handleExpandClick = () => { setExpanded(!expanded); };

    const personRef = useRef();
    const wreckerRef = useRef();
    const vehicleRef = useRef();
    const locationRef = useRef();
    const uploadRef = useRef();
    const attachmentRef = useRef();
    const probableClauseRef = useRef();
    const addCallDispositionRef = useRef();

    const setNoteSuccess = () => {
        dispatch(getDispatchCalls())
    };
    const setExpandedFlag = () => {
        setExpanded(false)
    };

    const editVehicle = (data) => {
        vehicleRef.current.openAddVehicle(data);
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
            setDeleteVehicleData(null);
        }
    }

    const deleteVehicle = (data) => {
        setOpenMsg(true);
        setDeleteVehicleData(data);
    }

    useEffect(() => {
        setShowAPCONotes(false);
        setNoteTabValue(0);
    }, [selectedCall]);

    // Filter notes based on DispatchNoteSettings and user preferences
    const filteredNotes = useMemo(() => {
        if (DispatchNoteSettings?.apcoSetting === 1) {
            // Filter mode: allow user to toggle APCO notes
            return showAPCONotes ? callNotes : callNotes.filter(note => note.tags !== "APCO");
        } else if (DispatchNoteSettings?.apcoSetting === 2) {
            // Tab mode: return notes based on active tab
            return noteTabValue === 0
                ? callNotes.filter(note => note.tags !== "APCO") // Regular notes
                : callNotes.filter(note => note.tags === "APCO"); // APCO notes
        }
        // Inline mode (0): show all notes
        return callNotes;
    }, [callNotes, DispatchNoteSettings, showAPCONotes, noteTabValue]);

    const memoizedNotes = useMemo(() => {
        return filteredNotes.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallNotesInfo" />} onReset={() => { }}>
                    <CallNotesInfo value={value}></CallNotesInfo>
                </ErrorBoundary>
            </div>
        ));
    }, [filteredNotes]);

    const memoizedUnit = useMemo(() => {
        return <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallUnitInfo" />} onReset={() => { }}>
            <CallUnitInfo value={callUnits} isElapse={timeElapse} ></CallUnitInfo>
        </ErrorBoundary>
    }, [callUnits]);

    const memoizedPerson = useMemo(() => {
        return callPersons.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AssociatedPerson" />} onReset={() => { }}>
                    <AssociatedPerson value={value}></AssociatedPerson>
                </ErrorBoundary>
            </div>
        ));
    }, [callPersons]);

    const memoizedVehicle = useMemo(() => {
        return vehicles.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallDisplayVehicle" />} onReset={() => { }}>
                    <CallDisplayVehicle value={value} editVehicle={editVehicle} deleteVehicle={deleteVehicle}></CallDisplayVehicle>
                </ErrorBoundary>
            </div>
        ));
    }, [vehicles]);

    const memoizedWreckers = useMemo(() => {
        return callWreckers.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallWreckersInfo" />} onReset={() => { }}>
                    <CallWreckersInfo value={value} ></CallWreckersInfo>
                </ErrorBoundary>
            </div>
        ));
    }, [callWreckers]);

    const memoizedDispatchIncidents = useMemo(() => {
        return dispatchIncidents !== null && dispatchIncidents.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DispatchIncidentsInfo" />} onReset={() => { }}>
                    <DispatchIncidentsInfo value={value} ></DispatchIncidentsInfo>
                </ErrorBoundary>
            </div>
        ));
    }, [dispatchIncidents]);

    const memoizedLocationHistoryCall = useMemo(() => {
        return locationHistoryCall.map((value, index) => (
            <div key={index} name={index}>
                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="HistoryCallInfo" />} onReset={() => { }}>
                    <HistoryCallInfo value={value} ></HistoryCallInfo>
                </ErrorBoundary>
            </div>
        ));
    }, [locationHistoryCall]);

    const memoizedLocationAlertCall = useMemo(() => {
        return <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="HistoryAlertCallInfo" />} onReset={() => { }}>
            <HistoryAlertCallInfo value={locationAlertCall} ></HistoryAlertCallInfo>
        </ErrorBoundary>
    }, [locationAlertCall]);

    const memoizedCallDisposition = useMemo(() => {
        return <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallDispositionInfo" />} onReset={() => { }}>
            <CallDispositionInfo value={callDetails} ></CallDispositionInfo>
        </ErrorBoundary>
    }, [callDetails]);

    const memoizedAttachmentInfo = useMemo(() => {
        return attachmentFiles.length > 0 &&
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AttachmentInfo" />} onReset={() => { }}>
                <AttachmentInfo value={attachmentFiles} isElapse={timeElapse} ></AttachmentInfo>
            </ErrorBoundary>
    }, [attachmentFiles, timeElapse]);

    return (
        <div>
            {/* Notes */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleCallNoteExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        notes
                                    </Icon>
                                    <StyledBadge badgeContent={filteredNotes?.length || 0} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('narrative')}
                                        </Typography>
                                    </StyledBadge>

                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: expanded,
                                            })}
                                            onClick={handleExpandClick}
                                            aria-expanded={expanded}
                                            aria-label="show more"
                                        >
                                            <Icon>add</Icon>
                                        </IconButton>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: callNoteExpanded,
                                            })}
                                            onClick={handleCallNoteExpandClick}
                                            aria-expanded={callNoteExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid>
                    </Grid>
                    <Collapse in={expanded} timeout="auto" unmountOnExit>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNewNote" />} onReset={() => { }}>
                            <AddNewNote value={selectedCall} childCancelNote={setExpandedFlag} setNoteSuccess={setNoteSuccess} />
                        </ErrorBoundary>
                    </Collapse>
                    <Collapse in={callNoteExpanded} timeout="auto" unmountOnExit>
                        {/* Filter Mode (1): Show checkbox to toggle APCO notes */}
                        {DispatchNoteSettings?.apcoSetting === 1 && (
                            <Box sx={{ px: 2, pt: 1 }}>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={showAPCONotes}
                                            onChange={(e) => setShowAPCONotes(e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label="Show APCO Notes"
                                />
                            </Box>
                        )}

                        {/* Tab Mode (2): Show tabs for Regular/APCO notes */}
                        {DispatchNoteSettings?.apcoSetting === 2 && (
                            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                                <Tabs value={noteTabValue} onChange={(e, newValue) => setNoteTabValue(newValue)}>
                                    <Tab label="Regular Notes" />
                                    <Tab label="APCO Notes" />
                                </Tabs>
                            </Box>
                        )}

                        {memoizedNotes}
                    </Collapse>
                </Card>
            </div>

            {/* UNITS */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleCallUnitsExpandClick}>
                                <CardActions disableSpacing>
                                    <div style={{ display: "contents" }} onClick={handleCallUnitsExpandClick}>
                                        <Icon aria-label="add to favorites">
                                            ad_units
                                        </Icon>
                                        <StyledBadge badgeContent={callUnits.length} showZero color="secondary">
                                            <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                                {t('units')}
                                            </Typography>
                                        </StyledBadge>
                                    </div>
                                    <div style={{ marginLeft: "auto" }}>
                                        {callUnitsExpanded &&
                                            <IconButton
                                                onClick={() => setTimeElapse(!timeElapse)}
                                                aria-label="Elapsed Time"
                                            >
                                                <Icon>{timeElapse ? "timelapse" : "access_time"}</Icon>
                                            </IconButton>
                                        }
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: callUnitsExpanded,
                                            })}
                                            onClick={handleCallUnitsExpandClick}
                                            aria-expanded={callUnitsExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid>
                    </Grid>
                    <Collapse in={callUnitsExpanded} timeout="auto" unmountOnExit>
                        {memoizedUnit}
                    </Collapse>
                </Card>
            </div>

            {/* person */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleCallPersonsExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        person
                                    </Icon>
                                    <StyledBadge badgeContent={callPersons.length} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('persons')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddPersonDialog" />} onReset={() => { }}>
                                            <AddPersonDialog ref={personRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            onClick={() => personRef.current.handleClickOpenPersonDialog()}
                                            aria-label="show more"
                                        >
                                            <Icon>add</Icon>
                                        </IconButton>

                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: callPersonsExpanded,
                                            })}
                                            onClick={handleCallPersonsExpandClick}
                                            aria-expanded={callPersonsExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid>
                    </Grid>
                    <Collapse in={callPersonsExpanded} timeout="auto" unmountOnExit>
                        {memoizedPerson}
                    </Collapse>
                </Card>
            </div>

            {/* vehicle */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleVehiclesExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        drive_eta
                                    </Icon>
                                    <StyledBadge badgeContent={vehicles.length} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('vehicles')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddVehicle" />} onReset={() => { }}>
                                            <AddVehicle ref={vehicleRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            onClick={() => vehicleRef.current.openAddVehicle(null)}
                                            aria-label="show more"
                                        >
                                            <Icon>add</Icon>
                                        </IconButton>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: vehiclesExpanded,
                                            })}
                                            onClick={handleVehiclesExpandClick}
                                            aria-expanded={vehiclesExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={vehiclesExpanded} timeout="auto" unmountOnExit>
                        <div style={{ position: 'relative' }}>
                            <Loader loading={vehicleLoader} />
                            {memoizedVehicle}
                        </div>
                    </Collapse>
                </Card>
            </div>

            {/* CallWreckersInfo */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleCallWreckersExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        ac_unit
                                    </Icon>
                                    <StyledBadge badgeContent={callWreckers.length} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('wreckers')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddWreckersDialog" />} onReset={() => { }}>
                                            <AddWreckersDialog ref={wreckerRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: callWreckersExpanded,
                                            })}
                                            onClick={handleCallWreckersExpandClick}
                                            aria-expanded={callWreckersExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={callWreckersExpanded} timeout="auto" unmountOnExit>
                        {memoizedWreckers}
                    </Collapse>
                </Card>
            </div>

            {/* DispatchIncidentsInfo */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleDispatchIncidentsExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        business
                                    </Icon>
                                    <StyledBadge badgeContent={dispatchIncidents !== null ? dispatchIncidents.length : 0} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('dispatchIncidents')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: dispatchIncidentsExpanded,
                                            })}
                                            onClick={handleDispatchIncidentsExpandClick}
                                            aria-expanded={dispatchIncidentsExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={dispatchIncidentsExpanded} timeout="auto" unmountOnExit>
                        {memoizedDispatchIncidents}
                    </Collapse>
                </Card>
            </div>

            {/* HistoryCallInfo */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleLocationHistoryExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        edit_location
                                    </Icon>
                                    <StyledBadge badgeContent={locationHistoryCount} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('locationHistory')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddLocation" />} onReset={() => { }}>
                                            <AddLocation ref={locationRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: locationHistoryExpanded,
                                            })}
                                            onClick={handleLocationHistoryExpandClick}
                                            aria-expanded={locationHistoryExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={locationHistoryExpanded} timeout="auto" unmountOnExit>
                        {locationHistoryCount > 0 ?
                            <TextField
                                id="outlined-number"
                                label="No. of calls to display"
                                type="number"
                                position="right"
                                InputLabelProps={{
                                    shrink: true,
                                }}
                                variant="outlined"
                                value={props.count}
                                onChange={props.countChangeHandler}
                            />
                            :
                            <p style={{ textAlign: 'center' }}>
                                <b style={m_2}> {t('locationHistoryNotFound')}</b>
                            </p>
                        }
                        {memoizedLocationHistoryCall}
                    </Collapse>
                </Card>
            </div>

            {/* HistoryAlertCallInfo */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleLocationAlertExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        notification_important
                                    </Icon>
                                    <StyledBadge badgeContent={locationAlertCall.locationID > 0 ? 1 : 0} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('locationAlert')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddFile" />} onReset={() => { }}>
                                            <AddFile ref={uploadRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: locationAlertExpanded,
                                            })}
                                            onClick={handleLocationAlertExpandClick}
                                            aria-expanded={locationAlertExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={locationAlertExpanded} timeout="auto" unmountOnExit>
                        {memoizedLocationAlertCall}
                    </Collapse>
                </Card>
            </div>

            {/* CallDispositionInfo */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleCallDispositionExpandedClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        call_missed_outgoing
                                    </Icon>
                                    <StyledBadge showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('callDisposition')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCallDisposition" />} onReset={() => { }}>
                                            <AddCallDisposition ref={addCallDispositionRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            onClick={() => addCallDispositionRef.current.openAddCallDisposition(selectedCall)}
                                            aria-label="show more"
                                        >
                                            <Icon>add</Icon>
                                        </IconButton>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: callDispositionExpanded,
                                            })}
                                            onClick={handleCallDispositionExpandedClick}
                                            aria-expanded={callDispositionExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={callDispositionExpanded} timeout="auto" unmountOnExit>
                        {memoizedCallDisposition}
                    </Collapse>
                </Card>
            </div>

            {/* Attachments */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handlattachmentExpandedExpandedClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        attachments
                                    </Icon>
                                    <StyledBadge badgeContent={attachmentFiles.length} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('attachment')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddAttachments" />} onReset={() => { }}>
                                            <AddAttachments ref={attachmentRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            onClick={() => attachmentRef.current.openAddAttachment(selectedCall)}
                                            aria-label="show more"
                                        >
                                            <Icon>add</Icon>
                                        </IconButton>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: attachmentExpanded,
                                            })}
                                            onClick={handlattachmentExpandedExpandedClick}
                                            aria-expanded={attachmentExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={attachmentExpanded} timeout="auto" unmountOnExit>
                        {memoizedAttachmentInfo}
                    </Collapse>
                </Card>
            </div>

            {/* ProbableCause */}
            <div className="App" style={cardStyle} >
                <Card >
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handlsetProbableCauseExpandedExpandedClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">
                                        traffic
                                    </Icon>
                                    <StyledBadge badgeContent={0} showZero color="secondary">
                                        <Typography className={window.innerWidth > 1612 ? classes.titleRight : classes.titleRightResolution} color="textPrimary" component="span" >
                                            {t('probableCause')}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="AddProbableCause" />} onReset={() => { }}>
                                            <AddProbableCause ref={probableClauseRef} />
                                        </ErrorBoundary>
                                        <IconButton
                                            onClick={() => probableClauseRef.current.openProbableCause(ProbableCause)}
                                            aria-label="show more"
                                        >
                                            <Icon>add</Icon>
                                        </IconButton>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: probableCauseExpanded,
                                            })}
                                            onClick={handlsetProbableCauseExpandedExpandedClick}
                                            aria-expanded={probableCauseExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid></Grid>
                    <Collapse in={probableCauseExpanded} timeout="auto" unmountOnExit>
                    </Collapse>
                </Card>
            </div>

            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ConfirmationDialog_Dispatch_Details" />} onReset={() => { }}>
                <ConfirmationDialog
                    id="ringtone-menu"
                    keepMounted
                    open={openMsg}
                    text={t("areYouSure")}
                    onClose={handleCloseMsg}
                >
                </ConfirmationDialog>
            </ErrorBoundary>
        </div>
    );
}

export default DispatchDetails;