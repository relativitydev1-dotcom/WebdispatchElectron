import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import React, { useState, useEffect, useRef } from 'react';
import { makeStyles } from '@mui/styles';
import { useDispatch, useSelector } from 'react-redux';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import ErrorPage from '../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import WatchSummary from './WatchSummary/WatchSummary';
import { AddNewActivityToWatchList, getWatchSummary, getWatchType } from '../store/watchesSlice';
import getDataUsingWorker from '../../security/backgroundThread.worker';
import { useWorker } from "@koale/useworker";
import "./Watches.css"
import Map from './WatchesMap/WatchesMap';
import WatchesDescription from './WatchesDescription/WatchesDescription';
import WatchesActivityTypes from './WatchesActivityTypes/WatchesActivityTypes';
import WatchesHistory from './WatchesHistory/WatchesHistory';
import CardActions from '@mui/material/CardActions';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import WatchesHistoryPanelToggleButton from 'app/theme-layouts/shared-components/watcheshistoryPanel/WatchesHistoryPanelToggleButton';
import { isEmptyOrNull } from '../utils/utils';
import { SaveMapDarkMode } from 'src/app/auth/store/userSlice';
import { Autocomplete } from '@mui/material';

const useStyles = makeStyles((theme) => ({
    rootTab: { flexGrow: 1, width: '100%', backgroundColor: theme.palette.background.paper, },
    root: { maxWidth: 345, },
    media: { height: 0, paddingTop: '56.25%', minWidth: 275 },
    title: { fontSize: 20, fontStyle: 'bold', textAlign: 'center', },
    lefttitle: { fontSize: 20, fontStyle: 'bold', textAlign: 'left', },
    titleRight: { fontSize: 12, fontStyle: 'medium', textAlign: 'center', },
    mdtitle: { fontSize: 15, fontStyle: 'bold', textAlign: 'center', },
    mdlefttitle: { fontSize: 15, fontStyle: 'bold', textAlign: 'left', },
    mdtitleRight: { fontSize: 8, fontStyle: 'medium', textAlign: 'center', },
    scrollDiv: { overflow: "scroll", height: window.innerHeight - 114 },
    expand: {
        transform: 'rotate(0deg)', transition: theme.transitions.create('transform', {
            duration: theme.transitions.duration.shortest,
        }),
    },
    expandOpen: { transform: 'rotate(180deg)', },
    buttonGroupRoot: { display: 'flex', flexDirection: 'column', alignItems: 'center', },
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
    darkOff: { color: 'blue' },
    darkOn: { color: 'red' },
    buttonGroupRoot: { display: 'flex', flexDirection: 'row', alignItems: 'center', },
    buttonname: { fontSize: 40 }
}));

const divstyle = {
    overflow: 'auto',
    scrollBehavior: 'smooth',
    //height: window.innerHeight - 262
    height: window.innerHeight - 110
};

const divstyleRight = {
    overflow: 'auto',
    scrollBehavior: 'smooth',
    height: window.innerHeight - 110
};

let data = null;
function Watches(props) {

    const user = useSelector(({ auth }) => auth.user);
    const dispatch = useDispatch();
    const classes = useStyles(props);
    const [watchSummaryList] = useWorker(getDataUsingWorker, { autoTerminate: true });
    const navbarTheme = useSelector(selectNavbarTheme);
    const nav_css = {
        backgroundColor: navbarTheme.palette.primary.main,
        color: navbarTheme.palette.primary.contrastText,
    }
    const { t } = useTranslation('languageConfig');
    const watchSummary = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.watchsummarydata);
    const watchSummary1 = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.watchsummarydata1);
    const watchType = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.watchtypedata);
    const watchHistory = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.WatchTypesActivitydata);
    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.selectecWatchCall);
    const AddNewActivityToWatchListSuccess = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.AddNewActivityToWatchListSuccess);
    const [refreshMap, setRefreshMap] = useState(false);
    const [notes, setNotes] = useState();
    const [id, setId] = useState('');
    useEffect(() => {
        dispatch(getWatchSummary());
        dispatch(getWatchType());
    }, []);

    const watchTypeOptions = ["All", ...Object.keys(watchSummary).sort((a, b) =>
        a.localeCompare(b, "en", { numeric: true })
    )];


    let winHeight = window.innerHeight - 90

    if (user.data.setting !== undefined) {
        winHeight = user.data.settings.layout.style === "layout1" ? window.innerHeight - 90 : window.innerHeight - 70
    }

    const divstyleMiddle = {
        overflow: 'auto',
        scrollBehavior: 'smooth',
        height: window.innerHeight - 70
    };

    const [watchTypeFilter, setWatchTypeFilter] = React.useState("All");

    const handleChange = (event, newValue) => {
        setWatchTypeFilter(newValue);
    };

    const [darkMode, setDarkMode] = React.useState(false);
    const [mapKey, setMapKey] = useState(0); // Unique key for remounting the component
    const themes = useSelector(({ fuse }) => fuse.settings.current);

    useEffect(() => {
        setDarkMode(themes.isMapDarkMode);
        setMapKey((prevKey) => prevKey + 1);
    }, [themes]);


    const handleDarkMode = async (event) => {
        debugger;
        //setDarkMode(event.target.checked);
        //setMapKey((prevKey) => prevKey + 1);
        const id = localStorage.getItem('userId');
        const isMapDarkMode = event
        const data = { isMapDarkMode, userId: id };
        dispatch(SaveMapDarkMode(data));
    };

    const [zoneWisePloting, setZoneWisePloting] = React.useState([]);
    const handledata = (data) => {
        setZoneWisePloting([])
        {
            Object.keys(watchSummary1).map(function (key, index) {
                data == key ? setZoneWisePloting(watchSummary1[key]) : ""
            })
        }
    }

    useEffect(() => {
        handledata();
        setId('');
        setRefreshMap(prevState => !prevState);
    }, [selectedCall]);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 1280px)');
        const handleMediaQueryChange = () => window.location.reload();

        mediaQuery.addEventListener('change', handleMediaQueryChange);

        return () => mediaQuery.removeEventListener('change', handleMediaQueryChange);
    }, []);

    const watchesActivityTypeClick = (event) => {
        setId(parseInt(event.target.value))
        data = {
            "WatchID": selectedCall.watchID,
            "ActivityTypeID": parseInt(event.target.value),
            "Notes": "",
            "ActivityDateTime": new Date().toLocaleString()
        }
    };

    const saveClick = () => {
        data.Notes = notes;
        dispatch(AddNewActivityToWatchList(data, selectedCall.watchID, selectedCall.numActivity));
        setNotes("");
        setId('');
        data = null;
    };

    const handleNotesChange = (event) => {
        setNotes(event.target.value);
    };

    const handleWatchTypeInput = (event, inputValue) => {
        if (!inputValue) return;

        // Convert inputValue to string to ensure compatibility
        const inputStr = inputValue.toString().toLowerCase();

        // Find all matching options
        const matchedOptions = watchTypeOptions.filter(option => {
            const optionLabel = option;

            // Convert to string safely before comparison
            return optionLabel.toString().toLowerCase().startsWith(inputStr);
        });

        // Only autofill if there's exactly one unique match
        if (Array.isArray(matchedOptions) && matchedOptions.length === 1) {
            handleChange(null, matchedOptions[0]); // Autofill with the unique match
        }
    };

    return (
        <Grid container>
            <Grid container>
                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <div>
                        <Card className={classes.cardRoot} variant="outlined">
                            <CardContent className='p-13' style={nav_css}>
                                <Typography className={screen.width > 1280 && screen.height > 1024 ? classes.title : classes.mdtitle} variant="h3">
                                    {t("watches")}
                                </Typography>
                            </CardContent>
                        </Card>
                        <Card >
                            <CardContent>
                                <div className={classes.buttonGroupRoot}>
                                    <FormControl sx={{ m: 1 }} size="small" fullWidth>
                                        <Autocomplete
                                            id="zone-autocomplete"
                                            options={watchTypeOptions}
                                            value={watchTypeFilter}
                                            onChange={handleChange}
                                            onInputChange={handleWatchTypeInput}
                                            renderInput={(params) => (
                                                <TextField
                                                    {...params}
                                                    label={t("zone")}
                                                    variant="standard"
                                                />
                                            )}
                                            disablePortal={false}
                                            fullWidth
                                            onKeyDown={(event) => {
                                                if (event.key === 'Tab') {
                                                    const listboxNode = document.querySelector('[role="listbox"]');
                                                    if (listboxNode) {
                                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');
                                                        if (activeOption) {
                                                            const selectedItem = watchTypeOptions.find(option => option === activeOption.innerText);
                                                            if (selectedItem) {
                                                                handleChange(null, selectedItem);
                                                            }
                                                        }
                                                    }
                                                }
                                            }}
                                        />
                                    </FormControl>
                                </div>
                            </CardContent>
                        </Card>
                        <div>
                            <div>
                                <div style={divstyle} id="scrollableDiv" tabIndex="10">
                                    <div>
                                        {watchSummary &&
                                            // <div key={index} onClick={() => showSelectedCall(item, true)}>
                                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="WatchSummary" />} onReset={() => { }}>
                                                <WatchSummary newFunc={handledata} watchSummary={watchSummary} classes={classes} watchSummary1={watchSummary1} watchTypeFilter={watchTypeFilter} count={watchHistory}></WatchSummary>
                                            </ErrorBoundary>
                                            // </div>
                                        }
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </Grid>

                <Grid item xs={12} sm={7} md={7} lg={7} xl={7}>
                    <div style={divstyleMiddle} id="scrollableDiv">
                        <div className='pl-4'>
                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="WatchesDescription" />} onReset={() => { }}>
                                <WatchesDescription handledarkmode={handleDarkMode} />
                            </ErrorBoundary>
                        </div>

                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                {watchType &&
                                    <div className='pl-2'>
                                        <div>
                                            <Card className='w-full' variant="outlined">
                                                <CardContent >
                                                    <div >
                                                        <Typography variant="h3">
                                                            <div className='justify-between'>
                                                                <ButtonGroup className='grid  gap-2 grid-rows-3 grid-flow-col !border-0 !border-right-0 !shadow-none' size="small" color="secondary" variant="contained">
                                                                    {
                                                                        watchType && watchType.map(((item, index) => (
                                                                            <Button className="row-span-1 !border-0 !border-right-0 classes.buttonname labelFontCls buttonHeight" onClick={watchesActivityTypeClick} value={item.activityTypeID}
                                                                                style={
                                                                                    id === item.activityTypeID
                                                                                        ? { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }
                                                                                        : {}
                                                                                }
                                                                            >
                                                                                {item.activityType.toUpperCase()}</Button>
                                                                        )))
                                                                    }
                                                                </ButtonGroup>
                                                            </div>
                                                        </Typography>

                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </div>
                                }
                            </Grid>
                            <Grid item xs={12} sm={10} md={10} lg={10} xl={10}>
                                <div className='pl-4' style={{ display: 'grid' }}>
                                    {!isEmptyOrNull(selectedCall) &&
                                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="Map" />} onReset={() => { }}>
                                            <Map key={mapKey} selectedCall={selectedCall} refreshMap={refreshMap} darkMode={darkMode} zoneWisePloting={zoneWisePloting} />
                                        </ErrorBoundary>
                                    }
                                </div>
                            </Grid>
                        </Grid>
                        <div className='my-16'>
                            <Grid className='flex' item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid item xs={12} sm={10} md={10} lg={10} xl={10}>
                                    <Box
                                        component="form"
                                        noValidate
                                        autoComplete="off"
                                    >
                                        <TextField
                                            id="outlined-multiline-flexible"
                                            multiline
                                            fullWidth
                                            size="small"
                                            maxRows={4}
                                            label={t("notesInformation")}
                                            value={notes}
                                            onChange={handleNotesChange}
                                        />

                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                                    <Button
                                        style={{ float: "right" }}
                                        type="submit"
                                        variant="contained"
                                        color="primary"
                                        aria-label="Save"
                                        className="buttonHeight labelFontCls"
                                        value="legacy"
                                        onClick={saveClick}
                                    >
                                        {t("save")}
                                    </Button>
                                </Grid>
                            </Grid>
                        </div>
                    </div>
                </Grid>

                {/* {screen.width > 1280 && screen.height > 1024 && */}
                <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                    <div style={divstyle} id="scrollableDiv" className='pl-2'>
                        <Card className={classes.cardRoot} variant="outlined">
                            <div style={{ cursor: 'pointer' }}>
                                <CardActions disableSpacing style={nav_css}>
                                    <Typography className={screen.width > 1280 && screen.height > 1024 ? classes.title : classes.mdtitle} variant="h3">
                                        {t("checkHistory")}
                                    </Typography>
                                </CardActions>
                            </div>
                            {watchHistory && watchHistory.map(((item, index) => (
                                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="WatchesHistory" />} onReset={() => { }}>
                                    <WatchesHistory value={item} />
                                </ErrorBoundary>
                            )))}
                        </Card>
                    </div>
                </Grid>
                {/* } */}
            </Grid>
        </Grid>
    );
}

export default Watches;
