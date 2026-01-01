import { Card, CardContent, } from "@mui/material";
import { purple, blue } from "@mui/material/colors";
import withStyles from "@mui/styles/withStyles";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import IconButton from "@mui/material/IconButton";
import EmailIcon from "@mui/icons-material/Email";
import PrintIcon from "@mui/icons-material/Print";
import SaveIcon from "@mui/icons-material/Save";
import Icon from "@mui/material/Icon";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";
import InfoDialog from "./InfoDialog";
import MapChart from "./Chart";
import ZoomLevelComponent from "../../SharedComponents/ZoomLevelComponent/ZoomLevelComponent";
import SwitchToggle from "../../SharedComponents/SwitchToggle/Switch";
import 'leaflet-rotatedmarker';
import ReplayHistoryMapNew from "./ReplayHistoryMapNew";
import { SaveMapDarkMode } from "src/app/auth/store/userSlice";

const mapMode = {
    position: "absolute",
    top: 138,
    right: 130,
    padding: 10,
    zIndex: 401,
};

const zoomMode = {
    position: "absolute",
    top: 175,
    right: 51,
    padding: 10,
    zIndex: 401,
    display: "flex",
};

const ColorButton = withStyles((theme) => ({
    root: {
        color: theme.palette.getContrastText(blue[500]),
        backgroundColor: blue[500],
        height: "30px",
        width: "30px",
        marginLeft: theme.spacing(1),
        "&:hover": {
            backgroundColor: purple[700],
        },
    },
}))(IconButton);

function ReplayHistoryMap(props) {
    const { t } = useTranslation("languageConfig");
    const navbarTheme = useSelector(selectNavbarTheme);
    const user = useSelector(({ auth }) => auth.user);
    const Color = navbarTheme.palette.mode === 'light' ? 'black' : 'white';
    const [darkMode, setDarkMode] = React.useState(false);
    const [maxSpeed, setMaxSpeed] = React.useState(0);
    const [cityCountyRadioValue, setCityCountyRadioValue] = React.useState("UNITZOOM");
    const [key, setKey] = useState(0);
    const [lineChartData, setLineChartData] = useState({
        series: [
            {
                name: "Speed",
                data: [],
            },
        ],
        options: {
            annotations: {},
            chart: {
                height: 350,
                type: "line",
            },

            stroke: {
                curve: "straight",
            },
            title: {
                text: t("speedByTime"),
                align: "left",
                style: {
                    color: Color
                },
            },
            grid: {
                row: {
                    colors: ["#f3f3f3", "transparent"],
                    opacity: 0.5,
                },
            },
            tooltip: {
                x: {
                    show: false,
                    format: "MM/dd/yyyy hh:mm:ss",
                },
                fixed: {
                    enabled: true,
                    position: "topRight",
                    offsetX: -650,
                    offsetY: 10,
                },
            },
            labels: [],
            xaxis: {
                type: "datetime",
                labels: {
                    datetimeUTC: false,
                },
            },
        },
    });

    const infoRef = useRef(null);
    const dispatch = useDispatch();
    const replaySearchDataCalls = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByCalls);
    const replayHistoryByUnit = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replayHistoryByUnit);
    const themes = useSelector(({ fuse }) => fuse.settings.current);


    useEffect(() => {
        setKey((prevKey) => prevKey + 1);
    }, [props.selectedIUnitID, props.showSelected, props.isPlay, props.replayHistory, props.lstUnits]);

    useEffect(() => {
        setDarkMode(themes.isMapDarkMode);
        setKey((prevKey) => prevKey + 1);
    }, [themes]);


    const handleDarkMode = async (event) => {
        debugger
        //setDarkMode(event.target.checked);
        //setKey((prevKey) => prevKey + 1);
        const id = localStorage.getItem('userId');
        const isMapDarkMode = event.target.checked
        const data = { isMapDarkMode, userId: id };
        dispatch(SaveMapDarkMode(data));
    };

    const handleLineChartData = (data) => {
        setLineChartData(data);
    };

    const handleMaxSpeed = (data) => {
        setMaxSpeed(data);
    };

    return (
        <>
            <Card>
                <CardContent>
                    <div>
                        <MapChart maxSpeed={maxSpeed} lineChartData={lineChartData} />

                        <div style={mapMode}>
                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SwitchToggle" />} onReset={() => { }}>
                                <SwitchToggle value={darkMode}
                                    onchange={handleDarkMode} label={t('darkMode')}
                                ></SwitchToggle>
                            </ErrorBoundary>
                            <ColorButton onClick={() => infoRef.current.handleClickOpenDialog(props.selectedIUnitID, props.replayHistory)} >
                                <Icon>info</Icon>
                            </ColorButton>
                            <ColorButton><SaveIcon /></ColorButton>
                            <ColorButton><PrintIcon /></ColorButton>
                            <ColorButton><EmailIcon /></ColorButton>
                        </div>

                        <div className="grid grid-cols-4" style={{...zoomMode, color: darkMode ? 'white' : 'black'}}>
                            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ZoomLevelComponent" />} onReset={() => { }}>
                                <ZoomLevelComponent passChildCityCountyDataData={setCityCountyRadioValue}
                                    cityCountyRadioValue={cityCountyRadioValue}
                                ></ZoomLevelComponent>
                            </ErrorBoundary>
                        </div>

                        <ReplayHistoryMapNew
                            selectedIUnitID={props.selectedIUnitID} replayHistory={props.replayHistory}
                            lstUnits={props.lstUnits} selectedCallId={props.selectedCallId}
                            isPlay={props.isPlay} showSelected={props.showSelected}
                            unitColor={props.unitColor} setMaxSpeed={handleMaxSpeed}
                            key={key} setLineChartData={handleLineChartData} filterUnits={props.filterUnits}
                            darkMode={darkMode} cityCountyRadioValue={cityCountyRadioValue}
                            replaySearchDataCalls={replaySearchDataCalls}
                            replayHistoryByUnit={replayHistoryByUnit}
                        ></ReplayHistoryMapNew>
                    </div>
                </CardContent>
            </Card >
            <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="InfoDialog" />} onReset={() => { }} >
                <InfoDialog ref={infoRef} />
            </ErrorBoundary>
        </>
    )
}

export default ReplayHistoryMap;