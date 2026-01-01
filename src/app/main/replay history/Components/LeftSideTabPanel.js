import { useTranslation } from "react-i18next";
import CallInfo from "./CallInfo";
import Button from "@mui/material/Button";
import ListSubheader from "@mui/material/ListSubheader";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Collapse from "@mui/material/Collapse";
import {
    Grid, Card, CardContent, AppBar, Typography, FormControlLabel, Switch, Dialog, DialogTitle,
    DialogContent, DialogActions, Backdrop,
} from "@mui/material";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import React, { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import TabPanel from "./TabPanel";
import Icon from "@mui/material/Icon";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import {
    ReplaySearchByCalls, ReplaySearchByUnit, GetReplayHistoryByUnit, GetReplayHistoryByCall,
    ReplaySearchByOfficer, GetReplayHistoryByOfficers, setSelectedUnit, SetSelectedUnitID,
} from "../../store/replayHistorySlice";
import moment from "moment";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../../SharedComponents/ErrorPage/ErrorPage";



function LeftSideTabPanel(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const replaySearchDataCalls = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByCalls);
    const replaySearchByOfficer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByOfficer);

    const [fireUnits, setFireUnit] = useState({});
    const [policeUnits, setPoliceUnit] = useState({});
    const [emsUnits, setEMSUnit] = useState({});
    const [selectedFireUnits, setSelectedFireUnit] = useState({});
    const [selectedPoliceUnits, setSelectedPoliceUnit] = useState({});
    const [selectedEmsUnits, setSelectedEMSUnit] = useState({});
    const [enableButton, setEnableButton] = useState(false);
    const [fireUnitsOfCall, setFireUnitOfCall] = useState({});
    const [policeUnitsOfCall, setPoliceUnitOfCall] = useState({});
    const [emsUnitsOfCall, setEMSUnitOfCall] = useState({});
    const [enableButtonForCall, setEnableButtonForCall] = useState(false);
    const [unitColor, setUnitColor] = React.useState([]);
    const [pageLoad, setPageLoad] = useState(false);
    const [unitId, setUnitId] = React.useState("");
    const [selectedOfficerID, setSelectedOfficerID] = React.useState([]);

    function getSelectedOfficersHistory(array) {
        props.setProgress(true);
        dispatch(
            GetReplayHistoryByOfficers(
                props.selectedFromDate,
                props.selectedToDate,
                array.map((x) => x.officerID)
            )
        );
    }

    const handleChange = (event, newValue) => {
        props.setlstUnits([]);
        props.setSelectedUnitID(0);
        setUnitColor([]);
        props.setValue(newValue);
        setEnableButton(false);
        props.handleClearSelection();
        setPageLoad(!pageLoad);
        if (newValue === 0) {
            setEnableButtonForCall(true);
        } else {
            setEnableButtonForCall(false);
        }
        if (moment(props.selectedFromDate) !== moment(props.selectedToDate))
            props.handleSearchClick(newValue);
        setUnitId("");
    };

    const showSelectedCallUnits = (CallID) => {
        localStorage.setItem("CallID", CallID);
        setEnableButton(true);
        setEnableButtonForCall(true);
        props.setProgress(true);
        dispatch(GetReplayHistoryByCall(CallID));
        props.setselectedCallId(CallID);
    };

    return (
        <Grid container>
            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <div>
                    <AppBar position="static">
                        <Tabs
                            value={props.value}
                            onChange={handleChange}
                            variant="scrollable"
                            scrollButtons="auto"
                            aria-label="scrollable auto tabs example"
                            id="unitTab"
                            className="unitTab"
                            indicatorColor="secondary"
                            textColor="inherit"
                        >
                            <Tab label={t("calls")} wrapped {...a11yProps(0)} />
                            <Tab label={t("units")} wrapped {...a11yProps(1)} />
                            <Tab label={t("officer")} wrapped {...a11yProps(2)} />
                        </Tabs>
                    </AppBar>

                    <TabPanel value={props.value} index={0} className={props.classes.scrollCallDiv} >
                        <List
                            component="nav"
                            aria-labelledby="nested-list-subheader"
                            subheader={
                                <ListSubheader
                                    component="div"
                                    id="nested-list-subheader"
                                    className="listHeader"
                                >
                                    {t("high")}{" "}
                                    <span
                                        style={{
                                            borderLeft: "15px solid #d84315",
                                            padding: "1px",
                                        }}
                                    ></span>
                                    {t("medium")}{" "}
                                    <span
                                        style={{
                                            borderLeft: "15px solid #ff9800",
                                            paddingRight: "8px",
                                            padding: "1px",
                                            marginRight: "3px",
                                        }}
                                    ></span>
                                    {t("low")}{" "}
                                    <span
                                        style={{
                                            borderLeft: "15px solid #039be5",
                                            padding: "1px",
                                            paddingRight: "8px",
                                            marginLeft: "3px",
                                        }}
                                    ></span>
                                </ListSubheader>
                            }
                            className={props.classes.root}
                        >
                            {replaySearchDataCalls.map((value, index) => (
                                <div
                                    key={index}
                                    name={index}
                                    onClick={() => showSelectedCallUnits(value.callID)}
                                >
                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                                        <CallInfo value={value} selectedCallId={props.selectedCallId}></CallInfo>
                                    </ErrorBoundary>
                                </div>
                            ))}
                        </List>
                    </TabPanel>
                    <TabPanel value={props.value} index={1}>
                        <Card className={props.classes.scrollDiv}>
                            <CardContent>
                                <List
                                    component="nav"
                                    aria-labelledby="nested-list-subheader"
                                    subheader={
                                        <ListSubheader
                                            component="div"
                                            id="nested-list-subheader"
                                            className="listHeader"
                                        >
                                            {t("unitsAvailableDateTime")}
                                        </ListSubheader>
                                    }
                                    className={props.classes.root}
                                >
                                    <ListItem
                                        button onClick={() => handleAllFireClick(Object.entries(fireUnits))} >
                                        <Icon className={props.classes.purpleColor}>
                                            local_fire_department
                                        </Icon>
                                        <ListItemText primary="Fire" />
                                    </ListItem>
                                    <Collapse in={open} timeout="auto" unmountOnExit>
                                        {useMemo(() => {
                                            return (
                                                <>
                                                    <List component="div" disablePadding>
                                                        {Object.entries(fireUnits).map(
                                                            ([key, value], index) => (
                                                                <div>
                                                                    <ListItem
                                                                        button
                                                                        onClick={() => handleFireClick(value)}
                                                                        className={props.classes.nested}
                                                                        key={index}
                                                                    >
                                                                        <ListItemText primary={key} />
                                                                    </ListItem>
                                                                    <List component="div" disablePadding>
                                                                        {value
                                                                            .sort((a, b) =>
                                                                                a.unitName.localeCompare(
                                                                                    b.unitName,
                                                                                    "en",
                                                                                    { numeric: true }
                                                                                )
                                                                            )
                                                                            .map((value1) => (
                                                                                <ListItem
                                                                                    button
                                                                                    onClick={() =>
                                                                                        selectFireUnits(value1)
                                                                                    }
                                                                                    className={props.classes.nestedItem}
                                                                                    key={value1.unitID}
                                                                                >
                                                                                    <ListItemText className={props.classes.listtext}
                                                                                        primary={getUnitNameWithOfficerName(
                                                                                            value1
                                                                                        )}
                                                                                    />
                                                                                </ListItem>
                                                                            ))}
                                                                    </List>
                                                                </div>
                                                            )
                                                        )}
                                                    </List>
                                                </>
                                            );
                                            // eslint-disable-next-line react-hooks/exhaustive-deps
                                        }, [fireUnits])}
                                    </Collapse>

                                    <ListItem
                                        button
                                        onClick={() =>
                                            handleAllPoliceClick(Object.entries(policeUnits))
                                        }
                                    >
                                        <Icon className={props.classes.purpleColor}>
                                            local_police
                                        </Icon>
                                        <ListItemText primary="Police" />
                                    </ListItem>
                                    <Collapse in={open} timeout="auto" unmountOnExit>
                                        {useMemo(() => {
                                            return (
                                                <>
                                                    <List component="div" disablePadding>
                                                        {Object.entries(policeUnits).map(
                                                            ([key, value], index) => (
                                                                <div>
                                                                    <ListItem
                                                                        button
                                                                        onClick={() => handlePoliceClick(value)}
                                                                        className={props.classes.nested}
                                                                        key={index}
                                                                    >
                                                                        <ListItemText primary={key} />
                                                                    </ListItem>
                                                                    <List component="div" disablePadding>
                                                                        {value
                                                                            .sort((a, b) =>
                                                                                a.unitName.localeCompare(
                                                                                    b.unitName,
                                                                                    "en",
                                                                                    { numeric: true }
                                                                                )
                                                                            )
                                                                            .map((value1) => (
                                                                                <ListItem
                                                                                    button
                                                                                    onClick={() => {
                                                                                        selectPoliceUnits(value1);
                                                                                    }}
                                                                                    className={props.classes.nestedItem}
                                                                                    key={value1.unitID}
                                                                                >
                                                                                    <ListItemText
                                                                                        primary={getUnitNameWithOfficerName(
                                                                                            value1
                                                                                        )}
                                                                                    />
                                                                                </ListItem>
                                                                            ))}
                                                                    </List>
                                                                </div>
                                                            )
                                                        )}
                                                    </List>
                                                </>
                                            );
                                        }, [policeUnits])}
                                    </Collapse>
                                    <ListItem
                                        button
                                        onClick={() =>
                                            handleAllEMSClick(Object.entries(emsUnits))
                                        }
                                    >
                                        <Icon className={props.classes.purpleColor}>
                                            local_pharmacy
                                        </Icon>
                                        <ListItemText primary="EMS" />
                                    </ListItem>
                                    <Collapse in={open} timeout="auto" unmountOnExit>
                                        {useMemo(() => {
                                            return (
                                                <>
                                                    <List component="div" disablePadding>
                                                        {Object.entries(emsUnits).map(
                                                            ([key, value], index) => (
                                                                <div>
                                                                    <ListItem
                                                                        button
                                                                        onClick={() => handleEMSClick(value)}
                                                                        className={props.classes.nested}
                                                                        key={index}
                                                                    >
                                                                        <ListItemText primary={key} />
                                                                    </ListItem>
                                                                    <List component="div" disablePadding>
                                                                        {value
                                                                            .sort((a, b) =>
                                                                                a.unitName.localeCompare(
                                                                                    b.unitName,
                                                                                    "en",
                                                                                    { numeric: true }
                                                                                )
                                                                            )
                                                                            .map((value1) => (
                                                                                <ListItem
                                                                                    button
                                                                                    onClick={() =>
                                                                                        selectEMSUnits(value1)
                                                                                    }
                                                                                    className={props.classes.nestedItem}
                                                                                    key={value1.unitID}
                                                                                >
                                                                                    <ListItemText
                                                                                        primary={getUnitNameWithOfficerName(
                                                                                            value1
                                                                                        )}
                                                                                    />
                                                                                </ListItem>
                                                                            ))}
                                                                    </List>
                                                                </div>
                                                            )
                                                        )}
                                                    </List>
                                                </>
                                            );
                                            // eslint-disable-next-line react-hooks/exhaustive-deps
                                        }, [emsUnits])}
                                    </Collapse>
                                </List>
                            </CardContent>
                        </Card>
                    </TabPanel>
                    <TabPanel value={props.value} index={2}>
                        <Card className={props.classes.scrollDiv}>
                            <CardContent>
                                <List
                                    component="nav"
                                    aria-labelledby="nested-list-subheader"
                                    subheader={
                                        <ListSubheader
                                            component="div"
                                            id="nested-list-subheader"
                                            className="listHeader"
                                        >
                                            {t("officerAvailableDateTime")}
                                        </ListSubheader>
                                    }
                                    className={props.classes.root}
                                >
                                    {useMemo(() => {
                                        function groupByOfficer(arrList) {
                                            return arrList.reduce((acc, obj) => {
                                                const key = obj["agencyname"];
                                                if (!acc[key]) {
                                                    acc[key] = [];
                                                }
                                                acc[key].push(obj);
                                                return acc;
                                            }, {});
                                        }
                                        const handleOfficerClick = () => { };
                                        const selectOfficer = (req) => {
                                            if (!arrPolice.includes(req)) {
                                                arrPolice.push(req);
                                                props.setSelectedOfficerID(
                                                    arrPolice.map((x) => x.officerID)
                                                );
                                                setEnableButtonForCall(true);
                                                setEnableButton(true);
                                                getSelectedOfficersHistory(arrPolice);
                                            }
                                        };
                                        const officerList = groupByOfficer(
                                            replaySearchByOfficer
                                        );
                                        return (
                                            <>
                                                <List component="div" disablePadding>
                                                    {Object.entries(officerList).map(
                                                        ([key, value], index) => (
                                                            <div>
                                                                <ListItem
                                                                    button
                                                                    onClick={() => handleOfficerClick(value)}
                                                                    className={props.classes.nested}
                                                                    key={index}
                                                                >
                                                                    <ListItemText primary={key} />
                                                                </ListItem>
                                                                <List component="div" disablePadding>
                                                                    {value.map((value1) => (
                                                                        <ListItem
                                                                            button
                                                                            style={
                                                                                selectedOfficerID.includes(
                                                                                    value1.officerID
                                                                                )
                                                                                    ? { border: "solid 1px" }
                                                                                    : { cursor: "pointer" }
                                                                            }
                                                                            onClick={() => selectOfficer(value1)}
                                                                            className={props.classes.nestedItem}
                                                                            key={value1.officerID}
                                                                        >
                                                                            <ListItemText
                                                                                primary={value1.officerName}
                                                                                className="officerList"
                                                                            />
                                                                        </ListItem>
                                                                    ))}
                                                                </List>
                                                            </div>
                                                        )
                                                    )}
                                                </List>
                                            </>
                                        );
                                    }, [replaySearchByOfficer, selectedOfficerID])}
                                </List>
                            </CardContent>
                        </Card>
                    </TabPanel>
                </div>
            </Grid>

            <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                <Card className="centerCard" style={props.nav_css}>
                    <CardContent style={props.nav_css}>
                        <Typography className="centerHeader whitespace-nowrap">
                            {" "}
                            {t("selectedUnits")}
                        </Typography>
                    </CardContent>
                </Card>
                <Card style={{ margin: "5px" }}>
                    <CardContent>
                        <Grid container justify="space-between">
                            <Grid className="grid grid-cols-3 whitespace-nowrap">
                                <Tooltip
                                    title={
                                        !props.showSelected
                                            ? "Show single unit on map"
                                            : "Show all units on map"
                                    }
                                >
                                    <IconButton
                                        variant="contained"
                                        color="primary"
                                        onClick={() => setShowSelected(!props.showSelected)}
                                        style={{ maxHeight: 33 }}
                                        disabled={props.lstUnits.length < 1 || props.isPlay}
                                    >
                                        <p className="iconButtonLable">{t("SHOWALLLBL")}</p>
                                        {!props.showSelected ? (
                                            <Icon style={{ color: "#43a047" }}>toggle_on</Icon>
                                        ) : (
                                            <Icon>toggle_off</Icon>
                                        )}
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title={t("PLAYALLSINGLEUNITLBL")}>
                                    <IconButton
                                        variant="contained"
                                        color="primary"
                                        onClick={() => setPlay(!props.isPlay)}
                                        style={{ maxHeight: 33 }}
                                        disabled={props.lstUnits.length < 1 || props.showSelected}
                                    >
                                        <p className="iconButtonLable">{t("PLAYALLLBL")}</p>
                                        {props.isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Clear">
                                    <IconButton
                                        variant="contained"
                                        color="primary"
                                        style={{ maxHeight: 33 }}
                                        onClick={() => props.handleClearSelection()}
                                        disabled={!enableButton}
                                    >
                                        {<p className="iconButtonLable">{t("CLEARLBL")}</p>}
                                        <Icon>clear</Icon>
                                    </IconButton>
                                </Tooltip>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
                <Grid>
                    <Card
                        style={{ margin: "2px" }}
                        className={props.classes.divstyleCenter}
                    >
                        <CardContent>
                            <List
                                subheader={
                                    <ListSubheader
                                        component="div"
                                        id="nested-list-subheader"
                                        className="listHeader"
                                    >
                                        {t("selectedUnits")}
                                    </ListSubheader>
                                }
                            >
                                <ListItem>
                                    <Icon className={props.classes.purpleColor}>
                                        local_fire_department
                                    </Icon>
                                    <ListItemText primary="Fire" />
                                </ListItem>
                                <Collapse in={open} timeout="auto" unmountOnExit>
                                    {useMemo(() => {
                                        return (
                                            <>
                                                <List component="div" disablePadding>
                                                    {Object.entries(
                                                        enableButtonForCall
                                                            ? fireUnitsOfCall
                                                            : selectedFireUnits
                                                    ).map(([key, value], index) => (
                                                        <div>
                                                            <ListItem
                                                                className={props.classes.nested}
                                                                key={index}
                                                            >
                                                                <ListItemText primary={key} />
                                                            </ListItem>
                                                            <List component="div" disablePadding>
                                                                {value.map((value1) => (
                                                                    <ListItem
                                                                        button
                                                                        className={props.classes.nestedItem}
                                                                        key={value1.unitID}
                                                                        onClick={() => {
                                                                            setSelectedUnitID(value1.unitID);
                                                                            dispatch(
                                                                                SetSelectedUnitID(value1.unitID)
                                                                            );
                                                                        }}
                                                                    >
                                                                        <ListItemText
                                                                            classes={{
                                                                                primary:
                                                                                    props.selectedIUnitID === value1.unitID
                                                                                        ? props.classes.playUnit
                                                                                        : "",
                                                                            }}
                                                                            primary={value1.unitName}
                                                                        />
                                                                        <Icon
                                                                            style={{
                                                                                color: unitColor.filter(
                                                                                    (x) => x.unitID === value1.unitID
                                                                                )[0].color,
                                                                            }}
                                                                        >
                                                                            label_important
                                                                        </Icon>
                                                                    </ListItem>
                                                                ))}
                                                            </List>
                                                        </div>
                                                    ))}
                                                </List>
                                            </>
                                        );
                                        // eslint-disable-next-line react-hooks/exhaustive-deps
                                    }, [
                                        enableButtonForCall
                                            ? fireUnitsOfCall
                                            : selectedFireUnits,
                                        props.selectedIUnitID,
                                        unitColor,
                                    ])}
                                </Collapse>
                                <ListItem>
                                    <Icon className={props.classes.purpleColor}>local_police</Icon>
                                    <ListItemText primary="Police" />
                                </ListItem>
                                <Collapse in={open} timeout="auto" unmountOnExit>
                                    {useMemo(() => {
                                        return (
                                            <>
                                                <List component="div" disablePadding>
                                                    {Object.entries(
                                                        enableButtonForCall
                                                            ? policeUnitsOfCall
                                                            : selectedPoliceUnits
                                                    ).map(([key, value], index) => (
                                                        <div>
                                                            <ListItem
                                                                className={props.classes.nested}
                                                                key={index}
                                                            >
                                                                <ListItemText primary={key} />
                                                            </ListItem>
                                                            <List component="div" disablePadding>
                                                                {value.map((value1) => (
                                                                    <ListItem
                                                                        button
                                                                        className={props.classes.nestedItem}
                                                                        key={value1.unitID}
                                                                        onClick={() => {
                                                                            dispatch(
                                                                                SetSelectedUnitID(value1.unitID)
                                                                            );
                                                                            setSelectedUnitID(value1.unitID);
                                                                        }}
                                                                    >
                                                                        <ListItemText
                                                                            classes={{
                                                                                primary:
                                                                                    props.selectedIUnitID === value1.unitID
                                                                                        ? props.classes.playUnit
                                                                                        : "",
                                                                            }}
                                                                            primary={value1.unitName}
                                                                        />
                                                                        <Icon
                                                                            style={{
                                                                                color: unitColor.filter(
                                                                                    (x) => x.unitID === value1.unitID
                                                                                )[0].color,
                                                                            }}
                                                                        >
                                                                            label_important
                                                                        </Icon>
                                                                    </ListItem>
                                                                ))}
                                                            </List>
                                                        </div>
                                                    ))}
                                                </List>
                                            </>
                                        );
                                    }, [
                                        enableButtonForCall
                                            ? policeUnitsOfCall
                                            : selectedPoliceUnits,
                                        props.selectedIUnitID,
                                        unitColor,
                                    ])}
                                </Collapse>
                                <ListItem>
                                    <Icon className={props.classes.purpleColor}>
                                        local_pharmacy
                                    </Icon>
                                    <ListItemText primary="EMS" />
                                </ListItem>
                                <Collapse in={open} timeout="auto" unmountOnExit>
                                    {useMemo(() => {
                                        return (
                                            <>
                                                <List component="div" disablePadding>
                                                    {Object.entries(
                                                        enableButtonForCall
                                                            ? emsUnitsOfCall
                                                            : selectedEmsUnits
                                                    ).map(([key, value], index) => (
                                                        <div>
                                                            <ListItem
                                                                className={props.classes.nested}
                                                                key={index}
                                                            >
                                                                <ListItemText primary={key} />
                                                            </ListItem>
                                                            <List component="div" disablePadding>
                                                                {value.map((value1) => (
                                                                    <ListItem
                                                                        button
                                                                        className={props.classes.nestedItem}
                                                                        key={value1.unitID}
                                                                        onClick={() => {
                                                                            dispatch(
                                                                                SetSelectedUnitID(value1.unitID)
                                                                            );
                                                                            setSelectedUnitID(value1.unitID);
                                                                        }}
                                                                    >
                                                                        <ListItemText
                                                                            classes={{
                                                                                primary:
                                                                                    props.selectedIUnitID === value1.unitID
                                                                                        ? props.classes.playUnit
                                                                                        : "",
                                                                            }}
                                                                            primary={value1.unitName}
                                                                        />
                                                                        <Icon
                                                                            style={{
                                                                                color: unitColor.filter(
                                                                                    (x) => x.unitID === value1.unitID
                                                                                )[0].color,
                                                                            }}
                                                                        >
                                                                            label_important
                                                                        </Icon>
                                                                    </ListItem>
                                                                ))}
                                                            </List>
                                                        </div>
                                                    ))}
                                                </List>
                                            </>
                                        );
                                    }, [
                                        enableButtonForCall ? emsUnitsOfCall : selectedEmsUnits,
                                        props.selectedIUnitID,
                                        unitColor,
                                    ])}
                                </Collapse>
                            </List>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Grid>
    );
}

export default LeftSideTabPanel;

function a11yProps(index) {
    return {
        id: `scrollable-auto-tab-${index}`,
        "aria-controls": `scrollable-auto-tabpanel-${index}`,
    };
}