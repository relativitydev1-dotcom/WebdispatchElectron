import Icon from "@mui/material/Icon";
import Tooltip from "@mui/material/Tooltip";
import makeStyles from "@mui/styles/makeStyles";
import React, { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import ListSubheader from "@mui/material/ListSubheader";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Collapse from "@mui/material/Collapse";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import { Grid, Card, CardContent, AppBar, Typography, Backdrop, } from "@mui/material";
import "./replayHistory.css";
import IconButton from "@mui/material/IconButton";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import PauseIcon from "@mui/icons-material/Pause";
import {
  ReplaySearchByCalls, ReplaySearchByUnit, GetReplayHistoryByUnit, GetReplayHistoryByCall,
  ReplaySearchByOfficer, GetReplayHistoryByOfficers, setSelectedUnit, SetSelectedUnitID,
} from "../store/replayHistorySlice";
import { setDashboardDisplay } from "../store/dispatchCallSlice";
import { newUserAudit } from "../store/userAuditSlice";
import { useSelector, useDispatch } from "react-redux";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import FuseLoading from "@fuse/core/FuseLoading";
import moment from "moment";
import FuseUtils from "@fuse/utils";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import { ErrorBoundary } from "react-error-boundary";
import { Controller, useForm } from 'react-hook-form';
import CallInfo from "./Components/CallInfo";
import TabPanel from "./Components/TabPanel";
import ReplayHistoryMap from "./Components/ReplayHistoryMap";
import DateFilter from "./Components/DateFilter";
import { getMapIcon } from "../utils/utils";

const useStyles = makeStyles((theme) => ({
  root: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: theme.palette.background.paper,
  },
  nested: {
    paddingLeft: theme.spacing(4),
  },
  nestedItem: {
    paddingLeft: theme.spacing(6),
  },
  divstyleCenter: {
    overflow: "auto",
    height: window.innerHeight - 170,
  },
  controls: {
    display: "flex",
    alignItems: "flex-end",
    paddingLeft: "15px",
    paddingBottom: "10px",
  },
  purpleColor: {
    color: "#1c54b2",
  },
  scrollDiv: {
    overflow: "scroll",
    height: window.innerHeight - 170,
  },
  scrollCallDiv: {
    overflow: "scroll",
    height: window.innerHeight - 170,
  },
  title: {
    fontSize: 20,
    fontStyle: "bold",
    textAlign: "center",
  },
  playUnit: {
    fontSize: 16,
    fontWeight: "bold",
  },
  backdrop: {
    zIndex: theme.zIndex.drawer + 1,
    color: "#fff",
  },
  listtext: {
    fontSize: "500px"
  }
}));

var arrPolice = [];
var arrSanitation = [];
var arrEMS = [];
var arrFire = [];
var lstUnits = [];
var selectedCallId = 0;

function ReplayHistory(props) {
  const { control } = useForm({
    mode: 'all',
  });
  const { t } = useTranslation("languageConfig");
  const classes = useStyles();
  const dispatch = useDispatch();
  const [open] = useState(true);
  const dtFrom = new Date();
  dtFrom.setHours(dtFrom.getHours() - 2);

  const [selectedFromDate, setSelectedFromDate] = useState(
    localStorage.getItem("selectedFromDate") === null
      ? dtFrom
      : new Date(localStorage.getItem("selectedFromDate"))
  );
  const [selectedToDate, setSelectedToDate] = useState(
    localStorage.getItem("selectedToDate") === null
      ? new Date()
      : new Date(localStorage.getItem("selectedToDate"))
  );
  const [isPlay, setPlay] = React.useState(false);
  const [showSelected, setShowSelected] = React.useState(true);

  const replaySearchDataUnit = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByUnit);
  const replaySearchDataCalls = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByCalls);
  const replayHistoryByUnit = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replayHistoryByUnit);
  const replayHistoryByCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replayHistoryByCall);
  const replayHistoryByOfficer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replayHistoryByOfficer);
  const replaySearchByOfficer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByOfficer);
  const downloadProgress = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replayHitoryByUnitsuccess);
  const replaySearch = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch);
  const loader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.isloading);
  const user = useSelector(({ auth }) => auth.user);
  const [fireUnits, setFireUnit] = useState({});
  const [policeUnits, setPoliceUnit] = useState({});
  const [emsUnits, setEMSUnit] = useState({});
  const [sanitationUnits, setSanitationUnit] = useState({});


  const [selectedFireUnits, setSelectedFireUnit] = useState({});
  const [selectedPoliceUnits, setSelectedPoliceUnit] = useState({});
  const [selectedEmsUnits, setSelectedEMSUnit] = useState({});
  const [selectedSanitationUnits, setSelectedSanitationUnit] = useState({});
  const [enableButton, setEnableButton] = useState(false);

  const [fireUnitsOfCall, setFireUnitOfCall] = useState({});
  const [policeUnitsOfCall, setPoliceUnitOfCall] = useState({});
  const [emsUnitsOfCall, setEMSUnitOfCall] = useState({});
  const [sanitationUnitsOfCall, setSanitationUnitOfCall] = useState({});
  const [enableButtonForCall, setEnableButtonForCall] = useState(false);
  const sanitationIcon = getMapIcon("sanitation")
  const [selectedIUnitID, setSelectedUnitID] = useState(0);
  const [value, setValue] = React.useState(
    localStorage.getItem("pValue") === undefined
      ? 1
      : parseInt(localStorage.getItem("pValue"))
  );
  const navbarTheme = useSelector(selectNavbarTheme);
  const [replayHistory, setReplayHistory] = useState([]);
  const [unitColor, setUnitColor] = React.useState([]);

  const [selectedOfficerID, setSelectedOfficerID] = React.useState([]);
  const [progress, setProgress] = React.useState(downloadProgress);
  const [pageLoad, setPageLoad] = useState(false);

  const nav_css = {
    backgroundColor: navbarTheme.palette.primary.main,
    color: navbarTheme.palette.primary.contrastText,
  };


  //For Auto resize browser
  const [windowWidth, setWindowWidth] = useState(window.innerWidth)
  const [windowHeight, setWindowHeight] = useState(window.innerHeight)

  const setWindowDimensions = () => {
    setWindowWidth(window.innerWidth)
    setWindowHeight(window.innerHeight)
  }
  useEffect(() => {
    window.addEventListener('resize', setWindowDimensions);
    return () => {
      window.removeEventListener('resize', setWindowDimensions)
    }
  }, [])

  const scrollDiv = {
    overflow: "auto",
    height: windowHeight - 198,
  }

  const divstyleCenter = {
    overflow: "auto",
    margin: "2px",
    height: windowHeight - 255,
  }


  useEffect(() => {
    dispatch(setDashboardDisplay(false));
    dispatch(
      newUserAudit({
        activity: "Access Replay History",
        user: user,
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFromDateChange = (date) => {
    removeDatefromStorage();
    setSelectedFromDate(date);
  };

  const handleToDateChange = (date) => {
    removeDatefromStorage();
    setSelectedToDate(date);
  };

  function removeDatefromStorage() {
    localStorage.removeItem("selectedToDate");
    localStorage.removeItem("selectedFromDate");
    localStorage.removeItem("pValue");
  }

  const resetClick = () => {
    removeDatefromStorage();
    let dtFrom = new Date();
    dtFrom.setHours(dtFrom.getHours() - 2);
    setSelectedFromDate(dtFrom);
    setSelectedToDate(new Date());
    setValue(1);
    dispatch(ReplaySearchByUnit(selectedFromDate, selectedToDate));
    handleClearSelection();
  };

  function isValue(value) {
    if (value !== null && value !== "" && value !== undefined) {
      return true;
    } else {
      return false;
    }
  }

  const handleSearchClick = (pValue) => {
    let isFromDateValue = isValue(localStorage.getItem("selectedFromDate"));
    let isTODateValue = isValue(localStorage.getItem("selectedToDate"));
    if (isFromDateValue === false && isTODateValue === false) {
      localStorage.setItem("selectedFromDate", selectedFromDate);
      localStorage.setItem("selectedToDate", selectedToDate);
    }
    localStorage.setItem("pValue", pValue);
    if (pValue === 0)
      dispatch(ReplaySearchByCalls(selectedFromDate, selectedToDate));
    else if (pValue === 1)
      dispatch(ReplaySearchByUnit(selectedFromDate, selectedToDate));
    else if (pValue === 2)
      dispatch(ReplaySearchByOfficer(selectedFromDate, selectedToDate));
    handleClearSelection();
  };

  const handleReplayClick = (array) => {
    array.map((value) => {
      if (!lstUnits.includes(value.unitID)) lstUnits.push(value.unitID);
    });
    setSelectedUnitID(lstUnits[0]);
    setProgress(true);
    dispatch(
      GetReplayHistoryByUnit(selectedFromDate, selectedToDate, lstUnits)
    );
  };

  function getSelectedOfficersHistory(array) {
    setProgress(true);
    dispatch(
      GetReplayHistoryByOfficers(
        selectedFromDate,
        selectedToDate,
        array.map((x) => x.officerID)
      )
    );
  }

  function groupBy(arrList) {
    return arrList.reduce((acc, obj) => {
      const key = obj["unitBranchName"];
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(obj);
      return acc;
    }, {});
  }

  const filterCallUnits = (PreplayHistory) => {
    if (value === 0 || value === 2) {
      debugger;
      if (PreplayHistory.length > 0) {
        lstUnits = PreplayHistory.map((res) => res.unitID);
        if (value === 0) setReplayHistory(replayHistoryByCall);
        else if (value === 2) setReplayHistory(replayHistoryByOfficer);
        PreplayHistory.map((res) => {
          setUnitColor((unitColor) => [
            ...unitColor,
            {
              unitID: res.unitID,
              color: FuseUtils.randomMatColor(),
            },
          ]);
        });
      }
      setSelectedUnitID(lstUnits[0]);
      const emsData = PreplayHistory.filter(
        (call) =>
          call.unitBranchType.toLowerCase() === "ems" ||
          call.unitBranchType.toLowerCase() === "medical"
      );
      setEMSUnitOfCall(groupBy(emsData));

      const policeData = PreplayHistory.filter(
        (call) =>
          call.unitBranchType.toLowerCase() === "police" ||
          call.unitBranchType.toLowerCase() === "sheriff"
      );
      setPoliceUnitOfCall(groupBy(policeData));

      const fireData = PreplayHistory.filter(
        (call) => call.unitBranchType.toLowerCase() === "fire"
      );
      setFireUnitOfCall(groupBy(fireData));

      const sanitationData = PreplayHistory.filter(
        (call) => call.unitBranchType.toLowerCase() === "sanitation"
      );
      setSanitationUnitOfCall(groupBy(sanitationData));
    }
  };

  function getUnitNameWithOfficerName(value) {
    let str = "";
    if (value.officerID !== 0) {
      str = `${value.unitName} - ${value.officerID} - ${value.officerName}`;
    } else {
      str = `${value.unitName}`;
    }
    return str;
  }

  const handleAllFireClick = (allFireUnits) => {
    allFireUnits.map((value) => {
      value[1].map((data) => {
        if (!arrFire.includes(data)) {
          arrFire.push(data);
          setSelectedFireUnit(groupBy(arrFire));
          setEnableButton(true);
          setEnableButtonForCall(false);
          setUnitColor((unitColor) => [
            ...unitColor,
            {
              unitID: data.unitID,
              color: FuseUtils.randomMatColor(),
            },
          ]);
        }
      });
    });
    handleReplayClick(arrFire);
  };

  const handleFireClick = (value) => {
    value.map((data) => {
      if (!arrFire.includes(data)) {
        arrFire.push(data);
        setSelectedFireUnit(groupBy(arrFire));
        setEnableButton(true);
        setEnableButtonForCall(false);
        setUnitColor((unitColor) => [
          ...unitColor,
          {
            unitID: data.unitID,
            color: FuseUtils.randomMatColor(),
          },
        ]);
      }
    });
    handleReplayClick(arrFire);
  };

  const selectFireUnits = (req, isPageLoad) => {
    if (!arrFire.find((x) => x.unitID == req.unitID)) {
      arrFire = Object.assign([], arrFire);
      arrFire.push(req);
      setSelectedFireUnit(groupBy(arrFire));
      setEnableButton(true);
      setEnableButtonForCall(false);
      !isPageLoad && handleReplayClick(arrFire);
      setUnitColor((unitColor) => [
        ...unitColor,
        {
          unitID: req.unitID,
          color: FuseUtils.randomMatColor(),
        },
      ]);
    }
  };

  const handleAllEMSClick = (allEMSUnits) => {
    // eslint-disable-next-line
    allEMSUnits.map((value) => {
      // eslint-disable-next-line
      value[1].map((data) => {
        if (!arrEMS.includes(data)) {
          arrEMS.push(data);
          setSelectedEMSUnit(groupBy(arrEMS));
          setEnableButton(true);
          setEnableButtonForCall(false);
          setUnitColor((unitColor) => [
            ...unitColor,
            {
              unitID: data.unitID,
              color: FuseUtils.randomMatColor(),
            },
          ]);
        }
      });
    });
    handleReplayClick(arrEMS);
  };

  const handleEMSClick = (value) => {
    // eslint-disable-next-line
    value.map((data) => {
      if (!arrEMS.includes(data)) {
        arrEMS.push(data);
        setSelectedEMSUnit(groupBy(arrEMS));
        setEnableButton(true);
        setEnableButtonForCall(false);
        setUnitColor((unitColor) => [
          ...unitColor,
          {
            unitID: data.unitID,
            color: FuseUtils.randomMatColor(),
          },
        ]);
      }
    });
    handleReplayClick(arrEMS);
  };

  const selectEMSUnits = (req, isPageLoad) => {
    if (!arrEMS.find((x) => x.unitID == req.unitID)) {
      arrEMS = Object.assign([], arrEMS);
      arrEMS.push(req);
      setSelectedEMSUnit(groupBy(arrEMS));
      setEnableButton(true);
      setEnableButtonForCall(false);
      !isPageLoad && handleReplayClick(arrEMS);
      setUnitColor((unitColor) => [
        ...unitColor,
        {
          unitID: req.unitID,
          color: FuseUtils.randomMatColor(),
        },
      ]);
    }
  };

  const handleAllPoliceClick = (allPoliceUnits) => {
    allPoliceUnits.map((value) => {
      value[1].map((data) => {
        if (!arrPolice.includes(data)) {
          arrPolice.push(data);
          setSelectedPoliceUnit(groupBy(arrPolice));
          setEnableButton(true);
          setEnableButtonForCall(false);
          setUnitColor((unitColor) => [
            ...unitColor,
            {
              unitID: data.unitID,
              color: FuseUtils.randomMatColor(),
            },
          ]);
        }
      });
    });
    handleReplayClick(arrPolice);
  };

  const handlePoliceClick = (value) => {
    value.map((data) => {
      if (!arrPolice.includes(data)) {
        arrPolice.push(data);
        setSelectedPoliceUnit(groupBy(arrPolice));
        setEnableButton(true);
        setEnableButtonForCall(false);
        setUnitColor((unitColor) => [
          ...unitColor,
          {
            unitID: data.unitID,
            color: FuseUtils.randomMatColor(),
          },
        ]);
      }
    });
    handleReplayClick(arrPolice);
  };

  const selectPoliceUnits = (req, isPageLoad) => {
    if (!arrPolice.find((x) => x.unitID == req.unitID)) {
      arrPolice = Object.assign([], arrPolice);
      arrPolice.push(req);
      setSelectedPoliceUnit(groupBy(arrPolice));
      setEnableButton(true);
      setEnableButtonForCall(false);
      !isPageLoad && handleReplayClick(arrPolice);
      setUnitColor((unitColor) => [
        ...unitColor,
        {
          unitID: req.unitID,
          color: FuseUtils.randomMatColor(),
        },
      ]);
    }
  };


  const handleAllSanitationClick = (allEMSUnits) => {
    allEMSUnits.map((value) => {
      value[1].map((data) => {
        if (!arrSanitation.includes(data)) {
          arrSanitation.push(data);
          setSelectedSanitationUnit(groupBy(arrSanitation));
          setEnableButton(true);
          setEnableButtonForCall(false);
          setUnitColor((unitColor) => [
            ...unitColor,
            {
              unitID: data.unitID,
              color: FuseUtils.randomMatColor(),
            },
          ]);
        }
      });
    });
    handleReplayClick(arrEMS);
  };

  const handleSanitationClick = (value) => {
    value.map((data) => {
      if (!arrSanitation.includes(data)) {
        arrSanitation.push(data);
        setSelectedSanitationUnit(groupBy(arrSanitation));
        setEnableButton(true);
        setEnableButtonForCall(false);
        setUnitColor((unitColor) => [
          ...unitColor,
          {
            unitID: data.unitID,
            color: FuseUtils.randomMatColor(),
          },
        ]);
      }
    });
    handleReplayClick(arrSanitation);
  };

  const selectSanitationUnits = (req, isPageLoad) => {
    if (!arrSanitation.find((x) => x.unitID == req.unitID)) {
      arrSanitation = Object.assign([], arrSanitation);
      arrSanitation.push(req);
      setSelectedSanitationUnit(groupBy(arrSanitation));
      setEnableButton(true);
      setEnableButtonForCall(false);
      !isPageLoad && handleReplayClick(arrSanitation);
      setUnitColor((unitColor) => [
        ...unitColor,
        {
          unitID: req.unitID,
          color: FuseUtils.randomMatColor(),
        },
      ]);
    }
  };

  const handleClearSelection = () => {
    arrPolice = [];
    setSelectedPoliceUnit({});
    arrEMS = [];
    setSelectedEMSUnit({});
    setSelectedSanitationUnit({})
    arrFire = [];
    lstUnits = [];
    arrSanitation = [];
    setSelectedFireUnit({});
    setEnableButton(false);
    setPoliceUnitOfCall({});
    setEMSUnitOfCall({});
    setSanitationUnitOfCall({})
    setFireUnitOfCall({});
    setSelectedUnitID(0);
    selectedCallId = 0;
    setUnitColor([]);
    setSelectedOfficerID([]);
    setReplayHistory([]);
  };

  const handleChange = (event, newValue) => {
    lstUnits = [];
    setSelectedUnitID(0);
    setUnitColor([]);
    setValue(newValue);
    setEnableButton(false);
    handleClearSelection();
    setPageLoad(!pageLoad);
    if (newValue === 0) {
      setEnableButtonForCall(true);
    } else {
      setEnableButtonForCall(false);
    }
    if (moment(selectedFromDate) !== moment(selectedToDate))
      handleSearchClick(newValue);
  };

  function filterUnitList(lstUnit) {
    if (lstUnit.length > 0) {
      var resArr = [];
      lstUnit.filter(function (item) {
        var i = resArr.findIndex((x) => x.unitNumber === item.unitNumber);
        if (i <= -1) {
          resArr.push(item);
        }
        return null;
      });
      filterCallUnits(resArr);
    }
  }

  function setUnitsOnPageLoad() {
    replaySearch.selectedUnits.Fire.map((x) => selectFireUnits(x, true));
    replaySearch.selectedUnits.Police.map((x) => selectPoliceUnits(x, true));
    replaySearch.selectedUnits.Ems.map((x) => selectEMSUnits(x, true));
    replaySearch.selectedUnits.Sanitation.map((x) => selectSanitationUnits(x, true));
  }

  useEffect(() => {
    let tabvalue = localStorage.getItem("pValue");
    if (tabvalue !== null) {
      if (tabvalue === "0") {
        setValue(0);
        setEnableButtonForCall(true);
        dispatch(ReplaySearchByCalls(selectedFromDate, selectedToDate));
        filterUnitList(replayHistoryByCall);
        setSelectedUnitID(replaySearch.selectedUnitID);
      } else if (tabvalue === "1") {
        dispatch(ReplaySearchByUnit(selectedFromDate, selectedToDate));

        if (replayHistoryByUnit.length > 0) {
          setReplayHistory(replayHistoryByUnit);
          setUnitsOnPageLoad();
          setSelectedUnitID(
            replaySearch.selectedUnitID == 0
              ? replayHistoryByUnit[0].unitID
              : replaySearch.selectedUnitID
          );
        }
        setValue(1);
      } else {
        dispatch(ReplaySearchByOfficer(selectedFromDate, selectedToDate));
        if (replayHistoryByOfficer.length > 0) {
          setUnitsOnPageLoad();
          setSelectedUnitID(
            replaySearch.selectedUnitID == 0
              ? replayHistoryByOfficer[0].unitID
              : replaySearch.selectedUnitID
          );
        }
        setValue(2);
      }
    } else {
      dispatch(ReplaySearchByUnit(selectedFromDate, selectedToDate));
      if (replayHistoryByUnit.length > 0) {
        setReplayHistory(replayHistoryByUnit);
        setUnitsOnPageLoad();
        setSelectedUnitID(
          replaySearch.selectedUnitID == 0
            ? replayHistoryByUnit[0].unitID
            : replaySearch.selectedUnitID
        );
      }
      setValue(1);
    }

    return () => {
      lstUnits = { Ems: arrEMS, Fire: arrFire, Police: arrPolice, Sanitation: arrSanitation };
      dispatch(setSelectedUnit(lstUnits));
      handleClearSelection();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  useEffect(() => {
    setReplayHistory(replayHistoryByUnit);
    setProgress(downloadProgress);
  }, [replayHistoryByUnit, downloadProgress]);

  useEffect(() => {
    filterUnitList(replayHistoryByCall);
    setProgress(downloadProgress);
  }, [replayHistoryByCall]);

  useEffect(() => {
    value == 2 && filterUnitList(replayHistoryByOfficer);
    setProgress(downloadProgress);
  }, [replayHistoryByOfficer]);

  const showSelectedCallUnits = (CallID) => {
    localStorage.setItem("CallID", CallID);
    setEnableButton(true);
    setEnableButtonForCall(true);
    setProgress(true);
    dispatch(GetReplayHistoryByCall(CallID));
    selectedCallId = CallID;
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 1367px)');
    const handleMediaQueryChange = () => window.location.reload();
    mediaQuery.addEventListener('change', handleMediaQueryChange);
    return () => mediaQuery.removeEventListener('change', handleMediaQueryChange);
  }, []);


  const filterUnits = () => {

    const emsData = replaySearchDataUnit.filter(
      (unit) =>
        unit.unitBranchType.toLowerCase() === "ems" ||
        unit.unitBranchType.toLowerCase() === "medical"
    );
    setEMSUnit(groupBy(emsData));

    const policeData = replaySearchDataUnit.filter(
      (unit) =>
        unit.unitBranchType.toLowerCase() === "police" ||
        unit.unitBranchType.toLowerCase() === "sheriff"
    );
    setPoliceUnit(groupBy(policeData));

    const fireData = replaySearchDataUnit.filter(
      (unit) => unit.unitBranchType.toLowerCase() === "fire"
    );
    setFireUnit(groupBy(fireData));

    const sanitationData = replaySearchDataUnit.filter(
      (unit) => unit.unitBranchType.toLowerCase() === "sanitation"
    );
    setSanitationUnit(groupBy(sanitationData));
  };

  useEffect(() => {
    filterUnits()
  }, [replaySearchDataUnit])



  return (
    <Grid container>
      <Backdrop className={classes.backdrop} open={loader}>
        <FuseLoading variant="determinate" />
      </Backdrop>
      <Grid item xs={12} sm={3} md={4} lg={4} xl={4}>
        <AppBar color="default" position="static"
          className="flex flex-row items-center flex-shrink h-48 md:h-44 min-h-24 md:min-h-44 shadow-0"
          style={{ height: "7.4rem" }}
        >
          <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="DateFilter" />} onReset={() => { }}>
            <DateFilter
              selectedFromDate={selectedFromDate} handleFromDateChange={handleFromDateChange} selectedToDate={selectedToDate}
              handleToDateChange={handleToDateChange} handleSearchClick={handleSearchClick} resetClick={resetClick} value={value}
            ></DateFilter>
          </ErrorBoundary>
        </AppBar>

        <Grid container>
          <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
            <div>
              <AppBar position="static">
                <Tabs
                  value={value}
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

              <TabPanel value={value} index={0}  >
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
                          marginRight: "3px",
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
                  style={scrollDiv}
                  className={classes.root}
                >
                  {replaySearchDataCalls.map((value, index) => (
                    <div
                      key={index}
                      name={index}
                      onClick={() => showSelectedCallUnits(value.callID)}
                    >
                      <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CallInfo" />} onReset={() => { }}>
                        <CallInfo value={value} selectedCallId={selectedCallId}></CallInfo>
                      </ErrorBoundary>
                    </div>
                  ))}
                </List>
              </TabPanel>
              <TabPanel value={value} index={1}>
                <Card
                  style={scrollDiv}
                //className={classes.scrollDiv}
                >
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
                      className={classes.root}
                    >
                      <ListItem
                        button onClick={() => handleAllFireClick(Object.entries(fireUnits))} >
                        <Icon className={classes.purpleColor}>
                          local_fire_department
                        </Icon>
                        <ListItemText primary={t("fire")} />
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
                                        className={classes.nested}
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
                                              className={classes.nestedItem}
                                              key={value1.unitID}
                                            >
                                              <ListItemText className={classes.listtext}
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
                        <Icon className={classes.purpleColor}>
                          local_police
                        </Icon>
                        <ListItemText primary={t("police")} />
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
                                        className={classes.nested}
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
                                              className={classes.nestedItem}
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

                      {/* EMS Section */}
                      <ListItem
                        button
                        onClick={() =>
                          handleAllEMSClick(Object.entries(emsUnits))
                        }
                      >
                        <Icon className={classes.purpleColor}>
                          local_pharmacy
                        </Icon>
                        <ListItemText primary={t("ems")} />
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
                                        className={classes.nested}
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
                                              className={classes.nestedItem}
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
                        }, [emsUnits])}
                      </Collapse>

                      {/* Sanitation Section */}

                      <ListItem button onClick={() => handleAllSanitationClick(Object.entries(sanitationUnits))}
                      >
                        <img src={sanitationIcon} alt="Sanitation" />

                        <ListItemText primary={t("sanitation")} />
                      </ListItem>
                      <Collapse in={open} timeout="auto" unmountOnExit>
                        {useMemo(() => {
                          return (
                            <>
                              <List component="div" disablePadding>
                                {Object.entries(sanitationUnits).map(
                                  ([key, value], index) => (
                                    <div>
                                      <ListItem
                                        button
                                        onClick={() => handleSanitationClick(value)}
                                        className={classes.nested}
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
                                              onClick={() => selectSanitationUnits(value1)}
                                              className={classes.nestedItem}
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
                        }, [sanitationUnits])}
                      </Collapse>
                    </List>
                  </CardContent>
                </Card>
              </TabPanel>
              <TabPanel value={value} index={2}>
                <Card
                  style={scrollDiv}
                //className={classes.scrollDiv}
                >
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
                      className={classes.root}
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

                        const handleOfficerClick = (req) => {
                          if (!arrPolice.includes(req)) {
                            arrPolice = req;
                            setSelectedOfficerID(
                              arrPolice.map((x) => x.officerID)
                            );
                            setEnableButtonForCall(true);
                            setEnableButton(true);
                            getSelectedOfficersHistory(arrPolice);
                          }
                        };

                        const selectOfficer = (req) => {
                          if (!arrPolice.includes(req)) {
                            arrPolice.push(req);
                            setSelectedOfficerID(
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
                                      className={classes.nested}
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
                                          className={classes.nestedItem}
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
            <Card className="centerCard" style={nav_css}>
              <CardContent style={nav_css}>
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
                        !showSelected
                          ? "Show single unit on map"
                          : "Show all units on map"
                      }
                    >
                      <IconButton
                        variant="contained"
                        color="primary"
                        onClick={() => setShowSelected(!showSelected)}
                        style={{ maxHeight: 33 }}
                        disabled={lstUnits.length < 1 || isPlay}
                      >
                        <p className="iconButtonLable">{t("showAll")}</p>
                        {!showSelected ? (
                          <Icon style={{ color: "#43a047" }}>toggle_on</Icon>
                        ) : (
                          <Icon>toggle_off</Icon>
                        )}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={t("playAllSingleUnit")}>
                      <IconButton
                        variant="contained"
                        color="primary"
                        onClick={() => setPlay(!isPlay)}
                        style={{ maxHeight: 33 }}
                        disabled={lstUnits.length < 1 || showSelected}
                      >
                        <p className="iconButtonLable">{t("playAll")}</p>
                        {isPlay ? <PauseIcon /> : <PlayArrowIcon />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Clear">
                      <IconButton
                        variant="contained"
                        color="primary"
                        style={{ maxHeight: 33 }}
                        onClick={() => handleClearSelection()}
                        disabled={!enableButton}
                      >
                        {<p className="iconButtonLable">{t("clear")}</p>}
                        <Icon>clear</Icon>
                      </IconButton>
                    </Tooltip>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
            <Grid>
              <Card
                style={divstyleCenter}
              //style={{ margin: "2px" }}
              //className={classes.divstyleCenter}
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
                      <Icon className={classes.purpleColor}>
                        local_fire_department
                      </Icon>
                      <ListItemText primary={t("fire")} />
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
                                    className={classes.nested}
                                    key={index}
                                  >
                                    <ListItemText primary={key} />
                                  </ListItem>
                                  <List component="div" disablePadding>
                                    {value.map((value1) => (
                                      <ListItem
                                        button
                                        className={classes.nestedItem}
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
                                              selectedIUnitID === value1.unitID
                                                ? classes.playUnit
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
                        selectedIUnitID,
                        unitColor,
                      ])}
                    </Collapse>
                    <ListItem>
                      <Icon className={classes.purpleColor}>local_police</Icon>
                      <ListItemText primary={t("police")} />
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
                                    className={classes.nested}
                                    key={index}
                                  >
                                    <ListItemText primary={key} />
                                  </ListItem>
                                  <List component="div" disablePadding>
                                    {value.map((value1) => (
                                      <ListItem
                                        button
                                        className={classes.nestedItem}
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
                                              selectedIUnitID === value1.unitID
                                                ? classes.playUnit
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
                        selectedIUnitID,
                        unitColor,
                      ])}
                    </Collapse>

                    <ListItem>
                      <Icon className={classes.purpleColor}>
                        local_pharmacy
                      </Icon>
                      <ListItemText primary={t("ems")} />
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
                                    className={classes.nested}
                                    key={index}
                                  >
                                    <ListItemText primary={key} />
                                  </ListItem>
                                  <List component="div" disablePadding>
                                    {value.map((value1) => (
                                      <ListItem
                                        button
                                        className={classes.nestedItem}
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
                                              selectedIUnitID === value1.unitID
                                                ? classes.playUnit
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
                        selectedIUnitID,
                        unitColor,
                      ])}
                    </Collapse>

                    {/* Sanitation right section */}
                    <ListItem>
                      <img src={sanitationIcon} alt="Sanitation" />
                      <ListItemText primary={t("sanitation")} />
                    </ListItem>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                      {useMemo(() => {
                        return (
                          <>
                            <List component="div" disablePadding>
                              {Object.entries(
                                enableButtonForCall
                                  ? sanitationUnitsOfCall
                                  : selectedSanitationUnits
                              ).map(([key, value], index) => (
                                <div>
                                  <ListItem
                                    className={classes.nested}
                                    key={index}
                                  >
                                    <ListItemText primary={key} />
                                  </ListItem>
                                  <List component="div" disablePadding>
                                    {value.map((value1) => (
                                      <ListItem
                                        button
                                        className={classes.nestedItem}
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
                                              selectedIUnitID === value1.unitID
                                                ? classes.playUnit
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
                        enableButtonForCall ? sanitationUnitsOfCall : selectedSanitationUnits,
                        selectedIUnitID,
                        unitColor,
                      ])}
                    </Collapse>
                  </List>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      <Grid item xs={12} sm={7} md={8} lg={8} xl={8}>
        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ReplayHistoryMap" />} onReset={() => { }}>
          <ReplayHistoryMap
            selectedIUnitID={selectedIUnitID} replayHistory={replayHistory}
            lstUnits={lstUnits} selectedCallId={selectedCallId} filterUnits={filterUnits}
            isPlay={isPlay} showSelected={showSelected} unitColor={unitColor}
          ></ReplayHistoryMap>
        </ErrorBoundary>
      </Grid>
    </Grid>
  );
}

function a11yProps(index) {
  return {
    id: `scrollable-auto-tab-${index}`,
    "aria-controls": `scrollable-auto-tabpanel-${index}`,
  };
}

export default ReplayHistory