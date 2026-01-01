import { makeStyles } from "@mui/styles";
import Typography from "@mui/material/Typography";
import clsx from "clsx";
import React, { useEffect, useRef } from "react";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import { useDispatch, useSelector } from "react-redux";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { useTranslation } from "react-i18next";
import {
  getDashboardUnitStatusBGT, getDashboardEMSUnitBGT,
  getCurrentUnitsLocation,
} from "../../main/store/dispatchCallSlice";
import "leaflet/dist/leaflet.css";
import * as L from "leaflet";
import { useWorker } from "@koale/useworker";
// eslint-disable-next-line import/no-webpack-loader-syntax
import getDataUsingWorker from '../../security/backgroundThread.worker'
import { decrypt } from "src/app/security";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import TooltipTheme from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import FuseSvgIcon from '@fuse/core/FuseSvgIcon';
import "./DashboardUnitStatus.css";
import Cookies from "js-cookie";
import { isEmptyOrNull } from "src/app/main/utils/utils";
import { MapContainer, Tooltip, Marker } from "react-leaflet";
import VectorTileLayer from "react-leaflet-vector-tile-layer";

const useStyles = makeStyles((theme) => ({
  root: {
    "& .logo-text": {
      transition: theme.transitions.create("opacity", {
        duration: theme.transitions.duration.shortest,
        easing: theme.transitions.easing.easeInOut,
      }),
    },
    height: "75px",
    overflowY: "hidden",
    whiteSpace: "nowrap",
    display: "flex",
  },
}));

const btnstyle = {
  cursor: "pointer",
  display: "inline-block",
  maxHeight: "54px",
  minHeight: "25px",
};

const emsbtnstyle = {
  marginTop: "-7px",
  fontSize: "11px",
};

function DashboardUnitStatus() {
  const classes = useStyles();
  const { t } = useTranslation('languageConfig');
  const dispatch = useDispatch();

  const numOfficersOnDuty = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.numOfficersOnDuty);
  const officerStatusList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.officerStatusList);
  const officerAvailableList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.officerAvailableList);
  const displayDashboard = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.displayDashboard);
  const emsStatusList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.emsStatusList);
  const user = useSelector(({ auth }) => auth.user);

  const [dispatchDashboardUnitStatus] = useWorker(getDataUsingWorker, { autoTerminate: true, });
  const [dispatchDashboardEMSUnitStatus] = useWorker(getDataUsingWorker, { autoTerminate: true, });

  const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));
  const [open, setOpen] = React.useState(false);
  const [openEMS, setEMSOpen] = React.useState(false);
  const [dialogTitle, setDialogTitle] = React.useState("");
  const [dialogFlag, setDialogFlag] = React.useState(0);

  const dispatchDashboardUnitStatusBGT = async (url) => {
    try {
      if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
        let res = await dispatchDashboardUnitStatus({
          APIUrl: localStorage.getItem('tenant').concat(url),
          Token: Cookies.get('jwt_access_token')
        });
        const result = JSON.parse(decrypt(res));
        if (result.length !== 0) {
          dispatch(getDashboardUnitStatusBGT(result));
        }
      }
    } catch (e) {
    }
  };

  const dispatchDashboardEMSUnitStatusBGT = async (url) => {
    try {
      if (Cookies.get('jwt_access_token') !== null && Cookies.get('jwt_access_token') !== undefined) {
        let res = await dispatchDashboardEMSUnitStatus({
          APIUrl: localStorage.getItem('tenant').concat(url),
          Token: Cookies.get('jwt_access_token')
        });
        const emsresult = JSON.parse(decrypt(res))
        if (emsresult.length !== 0) {
          dispatch(getDashboardEMSUnitBGT(emsresult));
        }
      }
    } catch (e) {
    }
  };

  useEffect(() => {
    const timer = () => setTimeout(() => {
      if (displayDashboard) {
        if (currentRPSUserDetails !== null && currentRPSUserDetails !== undefined) {
          if (currentRPSUserDetails.userName !== "" && currentRPSUserDetails.password !== "") {
            dispatchDashboardEMSUnitStatusBGT(`dispatch/api/dispatch/Dashboard/DashboardEMS`);
            dispatchDashboardUnitStatusBGT(`dispatch/api/dispatch/Dashboard/DashboardOfficer`);
          }
        }
      }
    }, 90000);
    const timerId = timer();
    return () => {
      clearTimeout(timerId);
    };
  }, [emsStatusList, officerStatusList]);

  const handleClickOpen = (labelText, flag) => {
    setDialogTitle(labelText);
    setDialogFlag(flag);
    setOpen(true);
  };

  const handleClickEMSOpen = (labelText) => {
    dispatch(getCurrentUnitsLocation());
    setDialogTitle(labelText);
    setEMSOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleEMSClose = () => {
    setEMSOpen(false);
  };

  const scrollRef = useRef(null);
  const [scrollLeft, setScrollLeft] = React.useState(0);

  const handleScroll = (event) => {
    const delta = Math.sign(event.deltaY) * 100; // Adjust the scroll speed here
    scrollRef.current.scrollLeft += delta;
    setScrollLeft(scrollRef.current.scrollLeft);
    event.preventDefault();
  };

  const scroll = (scrollOffset) => {
    if (scrollRef.current) {
      const newScrollLeft = scrollLeft + scrollOffset;
      scrollRef.current.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
      setScrollLeft(newScrollLeft);
    }
  };

  return (
    <div>
      <div className={clsx(classes.root, "items-center", "horizontal-scroll-menu")} onWheel={handleScroll}>
        {displayDashboard === true &&
          (user.data.userAccess[0].Dispatch ||
            user.data.userAccess[0].Current) && (
            <TooltipTheme title={t("scrollLeft")} placement="bottom">
              <IconButton
                onClick={() => scroll(-200)}
                className={clsx('w-40 h-40')}
                size="large"
              >
                <FuseSvgIcon>material-outline:chevron_left</FuseSvgIcon>
              </IconButton>
            </TooltipTheme>
          )}
        <div className="scroll-container" ref={scrollRef}>
          {displayDashboard === true &&
            (user.data.userAccess[0].Dispatch ||
              user.data.userAccess[0].Current) && (
              <Grid container style={{ display: "contents" }} >
                {emsStatusList
                  .filter((value) => value.emsStatusName === "Available - ALS")
                  .map((status, index) => (
                    <Grid
                      item
                      style={{ fontSize: "1.15rem", padding: "0px" }}
                      className="items-center"
                      key={index}
                    >
                      <Card variant="outlined">
                        <Typography
                          className="text-12 mx-8 font-bold logo-text labelFontCls"
                          color="inherit"
                        >
                          {t("alsAvail")}
                        </Typography>
                        <Button
                          color="primary"
                          variant="contained"
                          fullWidth
                          style={btnstyle}
                          onClick={() => handleClickEMSOpen(status.emsStatusName)}
                        >
                          <div className="text-12 font-bold logo-text labelFontCls">
                            {status.numEMSUnits}
                          </div>
                          <div className="text-12 font-bold logo-text labelFontCls" style={emsbtnstyle}>{t("ems")}</div>
                        </Button>
                      </Card>
                    </Grid>
                  ))}

                {emsStatusList
                  .filter((value) => value.emsStatusName === "Available - BLS")
                  .map((status, index) => (
                    <Grid
                      item
                      style={{ fontSize: "1.15rem", padding: "0px" }}
                      className="items-center"
                      key={index}
                    >
                      <Card variant="outlined">
                        <Typography
                          className="text-12 mx-8 font-bold logo-text labelFontCls"
                          color="inherit"
                        >
                          {t("blsAvail")}
                        </Typography>
                        <Button
                          color="primary"
                          variant="contained"
                          fullWidth
                          style={btnstyle}
                          onClick={() => handleClickEMSOpen(status.emsStatusName)}
                        >
                          <div className="text-12 font-bold logo-text labelFontCls">
                            {status.numEMSUnits}
                          </div>
                          <div className="text-12 font-bold logo-text labelFontCls" style={emsbtnstyle}>{t("ems")}</div>
                        </Button>
                      </Card>
                    </Grid>
                  ))}

                {emsStatusList
                  .filter((value) => value.emsStatusName === "Unavailable")
                  .map((status, index) => (
                    <Grid
                      item
                      style={{ fontSize: "1.15rem", padding: "0px" }}
                      className="items-center"
                      key={index}
                    >
                      <Card variant="outlined">
                        <Typography
                          className="text-12 mx-8 font-bold logo-text labelFontCls"
                          color="inherit"
                        >
                          {t("notAvail")}
                        </Typography>
                        <Button
                          color="primary"
                          variant="contained"
                          fullWidth
                          style={btnstyle}
                          onClick={() => handleClickEMSOpen(status.emsStatusName)}
                        >
                          <div className="text-12 font-bold logo-text labelFontCls">
                            {status.numEMSUnits}
                          </div>
                          <div className="text-12 font-bold logo-text labelFontCls" style={emsbtnstyle}>{t("ems")}</div>
                        </Button>
                      </Card>
                    </Grid>
                  ))}

                <Grid
                  item
                  style={{ fontSize: "1.15rem", padding: "0px" }}
                  className="items-center"
                >
                  <Card variant="outlined">
                    <Typography
                      className="text-12 mx-8 font-bold logo-text labelFontCls"
                      color="inherit"
                    >
                      {t("onDuty")}
                    </Typography>
                    <Button
                      color="secondary"
                      variant="contained"
                      fullWidth
                      style={btnstyle}
                      onClick={() => handleClickOpen("On Duty", 0)}
                    >
                      {numOfficersOnDuty}
                    </Button>
                  </Card>
                </Grid>

                <Grid
                  item
                  style={{ fontSize: "1.15rem", padding: "0px" }}
                  className="items-center"
                >
                  <Card variant="outlined">
                    <Typography
                      className="text-12 mx-8 font-bold logo-text labelFontCls"
                      color="inherit"
                    >
                      {t("available")}
                    </Typography>
                    <Button
                      color="secondary"
                      variant="contained"
                      fullWidth
                      style={btnstyle}
                      onClick={() => handleClickOpen("Available", 1)}
                    >
                      {officerAvailableList.length}
                    </Button>
                  </Card>
                </Grid>

                {officerStatusList.map((status, index) => (
                  <Grid
                    item
                    style={{ fontSize: "1.15rem", padding: "0px" }}
                    className="items-center"
                    key={index}
                  >
                    <Card variant="outlined">
                      <Typography
                        className="text-12 mx-8 font-bold logo-text labelFontCls"
                        color="inherit"
                      >
                        {status.officerStatusName}
                      </Typography>
                      <Button
                        color="secondary"
                        variant="contained"
                        fullWidth
                        style={btnstyle}
                        onClick={() => handleClickOpen(status.officerStatusName, 3)}
                      >
                        {status.numOfficers}
                      </Button>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
        </div>
        {displayDashboard === true &&
          (user.data.userAccess[0].Dispatch ||
            user.data.userAccess[0].Current) && (
            <TooltipTheme title={t("scrollRight")} placement="bottom">
              <IconButton
                onClick={() => scroll(200)}
                className={clsx('w-40 h-40')}
                size="large"
              >
                <FuseSvgIcon>material-outline:chevron_right</FuseSvgIcon>
              </IconButton>
            </TooltipTheme>
          )}
      </div>


      {open && (
        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="UnitDialog" />} onReset={() => { }}>
          <UnitDialog
            dialogTitle={dialogTitle}
            open={open}
            dialogFlag={dialogFlag}
            handleClose={handleClose}
          ></UnitDialog>
        </ErrorBoundary>
      )}

      {openEMS && (
        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="EMSDialog" />} onReset={() => { }}>
          <EMSDialog
            dialogTitle={dialogTitle}
            openEMS={openEMS}
            handleEMSClose={handleEMSClose}
          ></EMSDialog>
        </ErrorBoundary>
      )}
    </div>
  );
}

function EMSDialog(props) {
  const emsCurrentList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.emsCurrentList);
  const emsAvailableList = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.emsAvailableList);
  const currentUnitLocation = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.currentUnitLocation);

  const { t } = useTranslation("languageConfig");
  const formEMSRef = useRef(null);
  const mapRef = useRef(null);
  const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));

  const [styleUrl, setStyleUrl] = React.useState(null);

  useEffect(() => {
    setStyleUrl(require('../../main/stadiaMapJson/osm_bright.json'));
  }, []);

  const [emsUnitsList, setEmsUnitsList] = React.useState([]);
  const [emsUnitsLocation, setEmsUnitsLocation] = React.useState([]);

  const customIcon = L.icon({
    iconUrl: require("../../main/mapIcon/sideViewCarIcon.png"),
    iconSize: [20, 30],
  });

  useEffect(() => {
    if (emsCurrentList.length > 0) {
      if (props.dialogTitle !== "Unavailable") {
        setEmsUnitsList(emsCurrentList.filter(
          (value) => value.emsStatus === props.dialogTitle
        ));
      }
    }
  }, [emsCurrentList]);

  useEffect(() => {
    if (currentUnitLocation.length > 0) {
      if (props.dialogTitle !== "Unavailable") {
        setEmsUnitsLocation(currentUnitLocation.filter(
          (element) =>
            emsUnitsList
              .map((value) => value.emsUnitName)
              .includes(element.displayName) && element.hasLocation === true
        ));
      }
    }
  }, [currentUnitLocation, emsUnitsList]);

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView(
        [emsUnitsLocation[0].latitude, emsUnitsLocation[0].longitude],
        12
      );
    }
  }, [emsUnitsLocation]);

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth="md"
        open={props.openEMS}
        onClose={props.handleEMSClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle id="responsive-dialog-title">
          {t(props.dialogTitle)}
        </DialogTitle>
        <DialogContent dividers>
          <form ref={formEMSRef}>
            <Grid container spacing={1}>
              <Grid item xs={12} className="pb-8">
                <div
                  style={
                    props.dialogTitle !== "Unavailable"
                      ? { maxHeight: "300px", overflow: "auto" }
                      : { minHeight: "300px" }
                  }
                >
                  {emsAvailableList.filter(
                    (value) => value.emsStatus === props.dialogTitle
                  ).length > 0 && (
                      <div>
                        <TableContainer component={Paper}>
                          <Table aria-label="simple table">
                            <TableHead>
                              <TableRow>
                                <TableCell>{t("emsUnitName")}</TableCell>
                                <TableCell>{t("unitNumber")}</TableCell>
                                <TableCell>{t("unitBranchName")}</TableCell>
                                <TableCell>{t("callType")}</TableCell>
                                <TableCell>{t("location")}</TableCell>
                                <TableCell>{t("status")}</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {emsAvailableList
                                .filter(
                                  (value) => value.emsStatus === props.dialogTitle
                                )
                                .map((row) => (
                                  <TableRow key={row.officerName}>
                                    <TableCell component="th" scope="row">
                                      {row.emsUnitName}
                                    </TableCell>
                                    <TableCell>{row.emsUnitNumber}</TableCell>
                                    <TableCell>{row.emsBranchName}</TableCell>
                                    <TableCell>{row.callType}</TableCell>
                                    <TableCell>
                                      {
                                        emsCurrentList.filter(
                                          (value) =>
                                            value.emsUnitName === row.emsUnitName
                                        )[0].location
                                      }
                                    </TableCell>
                                    <TableCell>{row.emsStatus}</TableCell>
                                  </TableRow>
                                ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </div>
                    )}
                </div>
              </Grid>
              <Grid item xs={12} className="pb-8">
                {props.dialogTitle !== "Unavailable" &&
                  <MapContainer
                    ref={mapRef}
                    center={!isEmptyOrNull(emsUnitsLocation) ?
                      [emsUnitsLocation[0].latitude, emsUnitsLocation[0].longitude] :
                      [defaultlatlan.MinY, defaultlatlan.MinX]}
                    zoom={12}
                    style={{ height: '400px', width: '99%' }}
                    attributionControl={false}
                  >
                    <VectorTileLayer
                      styleUrl={styleUrl}
                    />
                    {emsUnitsLocation && emsUnitsLocation.length > 0 && emsUnitsLocation.map((name, index) => {
                      return (
                        <Marker key={index} position={[name.latitude, name.longitude]} icon={customIcon}>
                          <Tooltip direction="top" opacity={0.9} permanent className="noPadding">
                            {name.displayName.startsWith(name.dispatchNumber)
                              ? name.displayName
                              : `${name.dispatchNumber}-${name.displayName}`}
                          </Tooltip>
                        </Marker>
                      );
                    })}
                  </MapContainer>
                }
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <DialogActions>
          <Button
            autoFocus
            onClick={props.handleEMSClose}
            color="primary"
            variant="contained"
          >
            {t("cancel")}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

function UnitDialog(props) {
  const officerCurrentList = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.dispatchCall.officerCurrentList
  );
  const officerAvailableList = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.dispatchCall.officerAvailableList
  );
  const { t } = useTranslation("languageConfig");
  const formRef = useRef(null);

  return (
    <div>
      <Dialog
        fullWidth={true}
        maxWidth="md"
        open={props.open}
        onClose={props.handleClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle id="responsive-dialog-title">
          {t(props.dialogTitle)}
        </DialogTitle>
        <DialogContent dividers>
          <form ref={formRef}>
            <Grid container spacing={1}>
              <Grid
                item
                xs={12}
                className="pb-8"
                style={{ minHeight: "300px" }}
              >
                {props.dialogFlag === 0 && (
                  <TableContainer component={Paper}>
                    <Table aria-label="simple table">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("officerName")}</TableCell>
                          <TableCell>{t("officerStatus")}</TableCell>
                          <TableCell>{t("jobName")}</TableCell>
                          <TableCell>{t("callType")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {officerCurrentList.map((row) => (
                          <TableRow key={row.officerName}>
                            <TableCell component="th" scope="row">
                              {row.officerName}
                            </TableCell>
                            <TableCell>{row.officerStatus}</TableCell>
                            <TableCell>{row.jobName}</TableCell>
                            <TableCell>{row.callType}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
                {props.dialogFlag === 1 && (
                  <TableContainer component={Paper}>
                    <Table aria-label="simple table">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t("officerName")}</TableCell>
                          <TableCell>{t("officerStatus")}</TableCell>
                          <TableCell>{t("jobName")}</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {officerAvailableList.map((row) => (
                          <TableRow key={row.officerName}>
                            <TableCell component="th" scope="row">
                              {row.officerName}
                            </TableCell>
                            <TableCell>{row.officerStatus}</TableCell>
                            <TableCell>{row.jobName}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}

                {props.dialogFlag === 3 && (
                  <div>
                    {officerAvailableList.filter(
                      (value) => value.officerStatus === props.dialogTitle
                    ).length > 0 && (
                        <div>
                          <Typography
                            className="text-18 mx-8 font-bold"
                            color="inherit"
                          >
                            {t("available")}:
                          </Typography>
                          <TableContainer component={Paper}>
                            <Table aria-label="simple table">
                              <TableHead>
                                <TableRow>
                                  <TableCell>{t("officerName")}</TableCell>
                                  <TableCell>{t("officerStatus")}</TableCell>
                                  <TableCell>{t("jobName")}</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {officerAvailableList
                                  .filter(
                                    (value) =>
                                      value.officerStatus === props.dialogTitle
                                  )
                                  .map((row) => (
                                    <TableRow key={row.officerName}>
                                      <TableCell component="th" scope="row">
                                        {row.officerName}
                                      </TableCell>
                                      <TableCell>{row.officerStatus}</TableCell>
                                      <TableCell>{row.jobName}</TableCell>
                                    </TableRow>
                                  ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </div>
                      )}
                    {officerCurrentList.filter(
                      (value) => value.officerStatus === props.dialogTitle
                    ).length > 0 && (
                        <div>
                          <Typography
                            className="text-18 mx-8 font-bold"
                            color="inherit"
                          >
                            {t("onDuty")}:
                          </Typography>
                          <TableContainer component={Paper}>
                            <Table aria-label="simple table">
                              <TableHead>
                                <TableRow>
                                  <TableCell>{t("officerName")}</TableCell>
                                  <TableCell>{t("officerStatus")}</TableCell>
                                  <TableCell>{t("jobName")}</TableCell>
                                  <TableCell>{t("callType")}</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {officerCurrentList
                                  .filter(
                                    (value) =>
                                      value.officerStatus === props.dialogTitle
                                  )
                                  .map((row) => (
                                    <TableRow key={row.officerName}>
                                      <TableCell component="th" scope="row">
                                        {row.officerName}
                                      </TableCell>
                                      <TableCell>{row.officerStatus}</TableCell>
                                      <TableCell>{row.jobName}</TableCell>
                                      <TableCell>{row.callType}</TableCell>
                                    </TableRow>
                                  ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </div>
                      )}
                  </div>
                )}
              </Grid>
            </Grid>
          </form>
        </DialogContent>
        <DialogActions>
          <Button
            autoFocus
            onClick={props.handleClose}
            color="primary"
            variant="contained"
          >
            {t("cancel")}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default DashboardUnitStatus;