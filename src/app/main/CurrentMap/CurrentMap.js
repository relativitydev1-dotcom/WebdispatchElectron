import { makeStyles } from "@mui/styles";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    Grid,
    Card,
    CardContent,
    AppBar, Typography, Backdrop, Tabs,
    Tab, ButtonGroup, Button, List, Icon,
} from "@mui/material";
import "leaflet/dist/leaflet.css";
import { useTranslation } from "react-i18next";
import TabPanel from "../components/TabPanel/TabPanel";
import { useWorker } from "@koale/useworker";
import getDataUsingWorker from "../../security/backgroundThread.worker";
import {
    getBranchListForUnitsFilter,
    getCurrentUnitsLocation,
    getCurrentUnitsLocationOfSelectedBranch,
    getCurrentUnitsLocationRefresh,
    getCurrentUnitsLocationRefreshBGT,
    getCurrentUnitsLocationV3,
    getDispatchCallsForCurrentMap,
    setBranchListForUnitsFilter,
    setDashboardDisplay,
    setIsIncludeOffDuty
} from "../store/dispatchCallSlice";
import { newUserAudit } from "../store/userAuditSlice";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import CallInfo from "../components/CallInfo/CallInfo";
import UnitInfo from "../components/UnitInfo/UnitInfo";
import UnitFilter from "../components/UnitFilterTab/UnitFilterTab";
import CurrentLocationMap from './Component/CurrentLocationMap'
import { SetView, getDefaultLocation, getDefaultUnitLocation, isEmptyOrNull } from "../utils/utils";
import { decrypt } from "src/app/security";
import clsx from "clsx";
import ZoomLevelComponent from '../SharedComponents/ZoomLevelComponent/ZoomLevelComponent';
import SwitchToggle from '../SharedComponents/SwitchToggle/Switch';
import Cookies from "js-cookie";
import FuseLoading from '@fuse/core/FuseLoading';
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { SaveMapDarkMode } from "src/app/auth/store/userSlice";
import CommonCheckbox from '../SharedComponents/SharedFormFields/CommonCheckbox'

const useStyles = makeStyles((theme) => ({
    rootTab: {
        flexGrow: 1,
        width: "100%",
        backgroundColor: theme.palette.background.paper,
    },
    root: {
        maxWidth: 345,
    },
    branchListroot: {
        width: "100%",
        maxWidth: 360,
    },
    media: {
        height: 0,
        paddingTop: "56.25%", // 16:9
    },
    cardRoot: {
        minWidth: 275,
    },
    title: {
        fontSize: 20,
        fontStyle: "bold",
        textAlign: "center",
    },
    option: {
        fontSize: 14,
    },
    option1366: {
        fontSize: 11,
    },
    titleUnitFilter: {
        fontSize: 12,
        fontStyle: "bold",
        textAlign: "center",
    },
    scrollDiv: {
        overflow: "scroll",
        height: window.innerHeight - 123,
    },
    notFoundDiv: {
        //height: window.innerHeight - 125,
        height: 0
    },
    expand: {
        transform: "rotate(0deg)",
        transition: theme.transitions.create("transform", {
            duration: theme.transitions.duration.shortest,
        }),
    },
    expandOpen: {
        transform: "rotate(180deg)",
    },
    buttonGroupRoot: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "5px",
    },
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: "#fff",
    },
    darkOff: {
        color: "black",
    },
    darkOn: {
        color: "#ffff",
    },
    mapIcon: {
        marginLeft: "-12px",
        marginTop: "-30px",
    },
}));


function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
};

function CurrentMap(props) {
    const classes = useStyles(props);
    const { t } = useTranslation("languageConfig");
    const [tabValue, setTableValue] = useState(0)
    const [refreshMap, setRefreshMap] = useState(false);
    const [darkMode, setDarkMode] = React.useState(false);
    const [mapView, setMapView] = React.useState(0);
    const [intervalEnabled, setIntervalEnabled] = React.useState(false);
    const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));
    const [dispatchWorkerList] = useWorker(getDataUsingWorker, { autoTerminate: true, });
    const [dispatchWorkerUnits] = useWorker(getDataUsingWorker, { autoTerminate: true, });
    const dispatch = useDispatch();
    const dispatchCalls = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.dataForCurrentMap);
    const currentUnitLocation = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.currentUnitLocation);

    const savedBranchList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.savedBranchList);
    const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.loader);
    const branchList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.branchList);
    const [checked, setChecked] = React.useState([]);
    const user = useSelector(({ auth }) => auth.user);

    //For Auto resize browser
    const [windowWidth, setWindowWidth] = useState(window.innerWidth)
    const [windowHeight, setWindowHeight] = useState(window.innerHeight)
    const [isCallListVisible, setisCallListVisible] = React.useState(true);
    const [cityCountyRadioValue, setCityCountyRadioValue] = React.useState("UNITZOOM");
    // const [cityCountyRadioValue, setCityCountyRadioValue] = React.useState(null);

    const [markarData, setMarkarData] = React.useState(null);
    const [isSelectUnit, setSelectMarkerUnit] = React.useState(false);
    const [selectedUnitID, setSelectedUnitID] = React.useState(null);
    const [markerZommset, setmarkerZommset] = React.useState(false);
    const [mapKey, setMapKey] = useState(0); // Unique key for remounting the component
    const themes = useSelector(({ fuse }) => fuse.settings.current);

    // For use off duty onduty filter check
    const [isIncludeOffDuty, setIsIncludeOffDuty] = useState(false);

    const handleIncludeOffDutyChange = (event) => {
        debugger;
        setIsIncludeOffDuty(event.target.checked);
        dispatch(getCurrentUnitsLocationV3(-1, event.target.checked))
    };
    //------------------

    const setWindowDimensions = () => {
        setWindowWidth(window.innerWidth)
        setWindowHeight(window.innerHeight)
    }
    const scrollCallDiv = { overflow: "scroll", height: windowHeight - 130 }
    const navbarTheme = useSelector(selectNavbarTheme);
    const tab_css = {
        backgroundColor: navbarTheme.palette.secondary.main,
        color: navbarTheme.palette.primary.contrastText
    }


    useEffect(() => {
        window.addEventListener('resize', setWindowDimensions);
        return () => {
            window.removeEventListener('resize', setWindowDimensions)
        }
    }, [])

    useEffect(() => {
        dispatch(setDashboardDisplay(true));
        dispatch(getDispatchCallsForCurrentMap());
        dispatch(getBranchListForUnitsFilter());

        localStorage.getItem("currentMap_currentView") !== null
            ? setTableValue(parseInt(localStorage.getItem("currentMap_currentView")))
            : setTableValue(0);

        localStorage.getItem("currentMap_currentView") !== null
            ? setMapView(parseInt(localStorage.getItem("currentMap_currentView")))
            : setMapView(0);

        if (localStorage.getItem("currentMap_filter") === null) {
            localStorage.setItem("currentMap_filter", "");
        }

        dispatch(
            newUserAudit({ activity: "Access Current Map", user: user, })
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (branchList.length > 0) {
            dispatch(getDispatchCallsForCurrentMap());
            if (localStorage.getItem("currentMap_filter") !== "") {
                setChecked(
                    branchList.filter(
                        (x) =>
                            localStorage
                                .getItem("currentMap_filter")
                                .split(",")
                                .indexOf(x.branchID) !== -1
                    )
                );
                dispatch(
                    setBranchListForUnitsFilter(
                        branchList.filter(
                            (x) =>
                                localStorage
                                    .getItem("currentMap_filter")
                                    .split(",")
                                    .indexOf(x.branchID) !== -1
                        )
                    )
                );
                dispatch(
                    getCurrentUnitsLocationOfSelectedBranch(
                        branchList.filter(
                            (x) =>
                                localStorage
                                    .getItem("currentMap_filter")
                                    .split(",")
                                    .indexOf(x.branchID) !== -1
                        )
                    )
                );
            } else {
                //dispatch(getCurrentUnitsLocation());
                dispatch(getCurrentUnitsLocationV3(-1, isIncludeOffDuty))
                dispatch(setBranchListForUnitsFilter([]));
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [branchList]);

    const handleTabChange = (event, newValue) => {
        setTableValue(newValue);
        setMarkarData(null)
        setSelectMarkerUnit(false)
        setSelectedUnitID(null)
        setmarkerZommset(false)
    }

    useEffect(() => {
        if (tabValue === 0) {
            dispatch(getDispatchCallsForCurrentMap());
            //dispatch(getCurrentUnitsLocation());
            dispatch(getCurrentUnitsLocationV3(-1, isIncludeOffDuty))
        } else if (tabValue === 1) {
            dispatch(getDispatchCallsForCurrentMap());
        }
        else if (tabValue === 2) {
            //dispatch(getCurrentUnitsLocation());
            dispatch(getCurrentUnitsLocationV3(-1, isIncludeOffDuty))
            dispatch(setBranchListForUnitsFilter([]));
        }
        else if (tabValue === 3) {

        }

    }, [tabValue])

    var interval = null;

    const saveBranchFilter = () => {
        if (tabValue === 3) {
            setTableValue(2);
            setMapView(2);
            setIntervalEnabled(false);
        }
        localStorage.setItem(
            "currentMap_filter",
            checked.map((branch) => branch.branchID)
        );
        dispatch(setBranchListForUnitsFilter(checked));

        clearInterval(interval);
        if (checked.length > 0) {
            dispatch(getCurrentUnitsLocationOfSelectedBranch(checked));
        } else {
            dispatch(getCurrentUnitsLocationRefresh());
        }
    };

    const handleToggle = (value) => () => {
        const currentIndex = checked.indexOf(value);
        const newChecked = [...checked];

        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }

        setChecked(newChecked);
    };

    const dispatchCallListBGT = async (url) => {
        try {
            if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
                let res = await dispatchWorkerList({
                    APIUrl: localStorage.getItem('tenant').concat(url),
                    Token: Cookies.get('jwt_access_token'),
                })
                dispatch(getCurrentMapRefreshDispatchCallsBGT(JSON.parse(decrypt(res))));
            }
        } catch (e) {
        }
    };

    const dispatchUnitListBGT = async (url) => {
        try {
            if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
                let res = await dispatchWorkerUnits({
                    APIUrl: localStorage.getItem('tenant').concat(url),
                    Token: Cookies.get('jwt_access_token'),
                })
                let data = JSON.parse(decrypt(res))
                dispatch(getCurrentUnitsLocationRefreshBGT(data));
            }
        } catch (e) {
        }
    };

    useEffect(() => {
        interval = setInterval(() => {
            dispatchCallListBGT('dispatch/api/dispatch/DispatchSummary');
            if (localStorage.getItem("currentMap_filter") !== "") {
                let ID = branchList.filter((x) => localStorage.getItem("currentMap_filter").split(",").indexOf(x.branchID) !== -1).map((branch) => branch.branchID)
                dispatchUnitListBGT(`dispatch/api/dispatch/CurrentUnitLocationByBranch/${ID}`);
            } else {
                //dispatchUnitListBGT('dispatch/api/dispatch/CurrentUnitLocation');
                dispatchUnitListBGT(`dispatch/api/dispatch/CurrentUnitLocationV3/-1/${isIncludeOffDuty}`);
            }
            setIntervalEnabled(true);
        }, 5000);

        return () => {
            setIntervalEnabled(false);
            clearInterval(interval);
        };
        // eslint-disable-next-line
    }, [tabValue, darkMode, mapView, isIncludeOffDuty]);

    useEffect(() => {
        setDarkMode(themes.isMapDarkMode);
        setMapKey((prevKey) => prevKey + 1);
    }, [themes]);


    const handleDarkMode = async (event) => {
        //setDarkMode(event.target.checked);
        //setMapKey((prevKey) => prevKey + 1);
        const id = localStorage.getItem('userId');
        const isMapDarkMode = event.target.checked
        const data = { isMapDarkMode, userId: id };
        dispatch(SaveMapDarkMode(data));
    };


    const selectedUnitCall = (item) => {
        setSelectedUnitID(item.unitID)
        setMarkarData(item);
        setSelectMarkerUnit(true)
        setmarkerZommset(true)
        getLatestMarkerPoints(item.unitID)
        setRefreshMap(prevState => !prevState);
    };

    const handleMarkerClick = (item) => {
        setSelectedUnitID(item.unitID)
        setMarkarData(item);
        setSelectMarkerUnit(true)
        setmarkerZommset(true)
        getLatestMarkerPoints(item.unitID)
        setRefreshMap(prevState => !prevState);
    }

    const handleCallListPanel = () => {
        if (isCallListVisible) {
            setisCallListVisible(false);
        } else {
            setisCallListVisible(true);
        }
    };

    const getLatestMarkerPoints = (id) => {
        if (id !== null && id !== undefined) {
            //--------------- Get latest lat lang based on unit id for markar zoom.. 
            let data = currentUnitLocation.filter(x => x.unitID == id);
            if (data.length > 0) {
                setMarkarData(data[0]);
                setSelectMarkerUnit(true)
            }
            else {
                return;
            }


        }
    };

    useEffect(() => {
        if (selectedUnitID !== null && selectedUnitID !== undefined) {
            getLatestMarkerPoints(selectedUnitID)
        }
    }, [markerZommset, selectedUnitID, currentUnitLocation]);

    let leftGrid = 2;
    let cssClass = isCallListVisible ? "leftGridBlock" : "leftGrid";
    let rightGrid = isCallListVisible ? 10 : 12;

    const setCallLocation = (currentUnitLocation, defaultlatlan) => {
        if (isSelectUnit) {
            return markarData
        } else {
            return getDefaultUnitLocation(currentUnitLocation, defaultlatlan)
        }
    }

    return (
        <Grid container>
            <Backdrop className={classes.backdrop} open={loader}>
                <FuseLoading variant="determinate" />
            </Backdrop>
            <Grid item xs={12} sm={leftGrid} md={leftGrid} lg={leftGrid} xl={leftGrid} className={cssClass}>
                <AppBar position="static">
                    <Tabs
                        style={tab_css}
                        value={tabValue}
                        onChange={handleTabChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        aria-label="scrollable auto tabs example"
                        indicatorColor="primary"
                        textColor="primary"
                    >
                        <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("showAll")} wrapped {...a11yProps(0)} />
                        <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("calls")} wrapped {...a11yProps(1)} />
                        <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("units")} wrapped {...a11yProps(2)} />
                        <Tab style={{ color: navbarTheme.palette.primary.contrastText }} label={t("unitsFilter")} wrapped {...a11yProps(4)} />
                    </Tabs>
                </AppBar>
                <TabPanel value={tabValue} index={0}>
                    <div style={scrollCallDiv}>
                        {dispatchCalls.length > 0 ? (
                            dispatchCalls.map((value, index) => (
                                <div key={index} name={index}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />}
                                        onReset={() => { }}>
                                        <CallInfo value={value} selectedCallId={[]}></CallInfo>
                                    </ErrorBoundary>
                                </div>
                            ))
                        ) : (
                            <Card className='middleGrid'>
                                <CardContent style={{ textAlign: 'center' }}>
                                    {t('noCallsFound')}
                                </CardContent>
                            </Card>
                        )}
                        {currentUnitLocation.length > 0 ? (
                            currentUnitLocation.slice().sort((a, b) => (a.displayName - b.displayName || a.agencyName.localeCompare(b.agencyName, "en", { numeric: true }))).map((value, index) => {
                                return value.hasLocation == true ? <div key={index} name={index} onClick={() => selectedUnitCall(value)}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="UnitInfo" />}
                                        onReset={() => { }}>
                                        <UnitInfo value={value} selectedUnitID={selectedUnitID}></UnitInfo>
                                    </ErrorBoundary>
                                </div> : null;
                            })
                        ) : (
                            <Card className='middleGrid'>
                                <CardContent style={{ textAlign: 'center' }}>
                                    {t('noUnitsFound')}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </TabPanel>
                <TabPanel value={tabValue} index={1}>
                    {dispatchCalls.length > 0 ?
                        <div style={scrollCallDiv}>
                            {dispatchCalls.map((value, index) => (
                                <div key={index} name={index}>
                                    <ErrorBoundary
                                        FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />}
                                        onReset={() => { }}>
                                        <CallInfo value={value} selectedCallId={[]}></CallInfo>
                                    </ErrorBoundary>
                                </div>
                            ))}
                        </div> :
                        <Card className='middleGrid'>
                            <CardContent style={{ textAlign: 'center' }}>
                                {t('noCallsFound')}
                            </CardContent>
                        </Card>
                    }
                </TabPanel>
                <TabPanel value={tabValue} index={2}>
                    <div style={scrollCallDiv}>
                        {currentUnitLocation.length > 0 ? currentUnitLocation.slice().sort((a, b) => (a.displayName - b.displayName || a.agencyName.localeCompare(b.agencyName, "en", { numeric: true }))).map((value, index) => {
                            return value.hasLocation == true ? <div key={index} name={index} onClick={() => selectedUnitCall(value)}>
                                <ErrorBoundary
                                    FallbackComponent={(props) => <ErrorPage {...props} componentName="UnitInfo" />}
                                    onReset={() => { }}>
                                    <UnitInfo value={value} selectedUnitID={selectedUnitID}></UnitInfo>
                                </ErrorBoundary>
                            </div> : null;
                        })
                            : <Card className='middleGrid'>
                                <CardContent style={{ textAlign: 'center' }}>
                                    {t('noUnitsFound')}
                                </CardContent>
                            </Card>}
                    </div>

                </TabPanel>
                <TabPanel value={tabValue} index={3}>
                    <div style={scrollCallDiv}>
                        <ErrorBoundary
                            FallbackComponent={(props) => <ErrorPage {...props} componentName="UnitFilter" />}
                            onReset={() => { }}>
                            <UnitFilter classes={classes} handleToggle={handleToggle} checked={checked}
                                saveBranchFilter={saveBranchFilter} setChecked={setChecked}
                            ></UnitFilter>
                        </ErrorBoundary>
                    </div>
                </TabPanel>
            </Grid>
            <Grid item xs={12} sm={rightGrid} md={rightGrid} lg={rightGrid} xl={rightGrid}>
                <Button
                    className={clsx("Muibutton pinButton")}
                    fullWidth={false}
                    onClick={() => handleCallListPanel()}
                >
                    {isCallListVisible ? (
                        <Icon className={clsx("Icon pinButtonIcon")}>
                            arrow_back_ios
                        </Icon>
                    ) : (
                        <Icon className={clsx("Icon pinButtonIcon")}>
                            arrow_forward_ios
                        </Icon>
                    )}
                </Button>
                <Grid container spacing={1} justifyContent="flex-end">
                    <Grid item container xs={12} sm={12} md={12} lg={12} xl={12} justifyContent="flex-end" spacing={25}>
                        <Grid item xs="auto">
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="IncludeOffDuty" />}
                                onReset={() => { }}>
                                <CommonCheckbox
                                    label={t("includeOffDuty")}
                                    checked={isIncludeOffDuty}
                                    onChange={handleIncludeOffDutyChange}
                                />
                            </ErrorBoundary>
                        </Grid>

                        <Grid item xs="auto">
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="ZoomLevelComponent" />}
                                onReset={() => { }}>
                                <ZoomLevelComponent
                                    passChildCityCountyDataData={setCityCountyRadioValue}
                                    cityCountyRadioValue={cityCountyRadioValue}
                                />
                            </ErrorBoundary>
                        </Grid>

                        <Grid item xs="auto">
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />}
                                onReset={() => { }}>
                                <SwitchToggle
                                    value={darkMode}
                                    onchange={handleDarkMode}
                                    label={t('darkMode')}
                                />
                            </ErrorBoundary>
                        </Grid>
                    </Grid>
                </Grid>


                {tabValue === 0 && (dispatchCalls.length > 0 || currentUnitLocation.length > 0) &&
                    <div style={scrollCallDiv}>
                        <ErrorBoundary
                            FallbackComponent={(props) => <ErrorPage {...props} componentName="CurrentLocationMap" />}
                            onReset={() => { }}>
                            <CurrentLocationMap
                                key={mapKey}
                                selectedCall={dispatchCalls[0]}
                                callLocations={getDefaultLocation(dispatchCalls, defaultlatlan)}
                                defaultlatlan={getDefaultLocation(dispatchCalls, defaultlatlan)}
                                mapHeight={100}
                                darkMode={darkMode}
                                data={[...dispatchCalls, ...currentUnitLocation]}
                                cityCountyRadioValue={cityCountyRadioValue}
                                markarData={markarData}
                                isSelectUnit={isSelectUnit}
                                handleMarkerClick={handleMarkerClick}
                                refreshMap={refreshMap}
                            >
                            </CurrentLocationMap>
                        </ErrorBoundary>
                    </div>
                }

                {tabValue === 1 && dispatchCalls.length > 0 &&
                    <div style={scrollCallDiv}>
                        <ErrorBoundary
                            FallbackComponent={(props) => <ErrorPage {...props} componentName="CurrentLocationMap" />}
                            onReset={() => { }}>
                            <CurrentLocationMap
                                key={mapKey}
                                selectedCall={dispatchCalls[0]}
                                callLocations={getDefaultLocation(dispatchCalls, defaultlatlan)}
                                mapHeight={100}
                                darkMode={darkMode}
                                data={dispatchCalls}
                                cityCountyRadioValue={cityCountyRadioValue}
                            >
                            </CurrentLocationMap>
                        </ErrorBoundary>
                    </div>
                }

                {tabValue === 2 && currentUnitLocation.length > 0 &&
                    <div style={scrollCallDiv}>
                        <ErrorBoundary
                            FallbackComponent={(props) => <ErrorPage {...props} componentName="CurrentLocationMap" />}
                            onReset={() => { }}>
                            <CurrentLocationMap
                                key={mapKey}
                                selectedCall={currentUnitLocation.filter(x => x.hasLocation === true)[0]}
                                callLocations={setCallLocation(currentUnitLocation, defaultlatlan)}
                                mapHeight={100}
                                darkMode={darkMode}
                                supportedUnitType={user.data.supportedUnitTypeList}
                                data={currentUnitLocation}
                                cityCountyRadioValue={cityCountyRadioValue}
                                markarData={markarData}
                                handleMarkerClick={handleMarkerClick}
                                markerZommset={markerZommset}
                                refreshMap={refreshMap}
                                isSelectUnit={isSelectUnit}
                                permantTooltip={true}
                            >
                            </CurrentLocationMap>
                        </ErrorBoundary>
                    </div>
                }
            </Grid>
        </Grid>
    );
}

export default CurrentMap;