import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Badge from "@mui/material/Badge";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import Collapse from "@mui/material/Collapse";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { makeStyles, withStyles } from "@mui/styles";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router";
import { getVehicleOptionsListFromDB } from "src/app/main/store/vehicleSlice";
import CircularProgressLoader from "../../main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import ConfirmationDialog from "../components/ConfirmationDialog/ConfirmationDialog";
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
import {
  IncidentAuditHistory,
  clearIncidentDetails,
  getAgeTypes,
  getAgencyByCode,
  getAgencyDetailsWithCode,
  getDispatchIncidentDetails,
  getFarmEquipmentBrands,
  getIncidentData,
  getLocationTypes,
  getNDXData,
  getTypes,
  getVehicleMake,
  removeIncident,
  setSelectedIncidentCall,
} from "../store/incidentSlice";
import {
  getBiasMotivations,
  getCriminalActivities,
  getWeaponTypes,
} from "../store/incidentViolationSlice";
import { getCountryList } from "../store/masterAddressSlice";
import { useWindowResizeHeight } from "../utils/utils";
import AddIncident from "./componets/AddIncident/AddIncident";
import IncidentMetadata from "./componets/AddIncident/IncidentMetadata/IncidentMetadata";
import IncidentAudit from "./componets/IncidentAudit/IncidentAudit";
import IncidentCommunicationLogs from "./componets/IncidentCommunicationLogs/IncidentCommunicationLogs";
import IncidentDetails from "./componets/IncidentDetails/IncidentDetails";
import IncidentFile from "./componets/IncidentFile/IncidentFile";
import IncidentNotes from "./componets/IncidentNotes/IncidentNotes";
import IncidentOrganisation from "./componets/IncidentOrganisation/IncidentOrganisation";
import IncidentPerson from "./componets/IncidentPerson/IncidentPerson";
import IncidentProperty from "./componets/IncidentProperty/IncidentProperty";
import IncidentSecurity from "./componets/IncidentSecurity/IncidentSecurity";
import IncidentVehicle from "./componets/IncidentVehicle/IncidentVehicle";
import IncidentViolation from "./componets/IncidentViolation/IncidentViolation";
import PDFGenerate from "./componets/PDFGenerate/PDFGenerate";
import "./Incident.css";
import IncidentHeader from "./IncidentHeader";
import { getGunMakes } from "../store/personSlice";

const useStyles = makeStyles((theme) => ({
  title: { fontSize: 20, fontStyle: "bold", textAlign: "center" },
  expand: {
    transform: "rotate(0deg)",
    transition: theme.transitions.create("transform", {
      duration: theme.transitions.duration.shortest,
    }),
  },
  expandOpen: { transform: "rotate(180deg)" },
}));

const StyledBadge = withStyles((theme) => ({
  badge: {
    right: -12,
    top: 6,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: "0 4px",
  },
}))(Badge);

const StyledBadgeForIncident = withStyles((theme) => ({
  badge: {
    right: -22,
    top: 12,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: "0 4px",
  },
}))(Badge);

function Incident(props) {
  const routeParams = useParams();
  const classes = useStyles(props);
  const incidentRef = useRef(null);
  const centerRef = useRef(null);
  const dispatch = useDispatch();
  const { t } = useTranslation("languageConfig");

  const navbarTheme = useSelector(selectNavbarTheme);
  // const agency = useSelector(({ agency }) => agency.data);
  // const agencyByCode = useSelector(({ agency }) => agency.agencyByCode);
  const user = useSelector(({ auth }) => auth.user);

  const agency = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.agency.data
  );

  const agencyByCode = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.agency.agencyByCode
  );

  const incident = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.incidentData
  );

  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.selectedIncidentCall
  );
  const agencyState = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.agencyState
  );
  const isloadingvalue = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.isloading
  );
  const loggedInUser = useSelector(({ auth }) => auth.user);

  const nav_css = {
    backgroundColor: navbarTheme.palette.primary.main,
    color: navbarTheme.palette.primary.contrastText,
  };
  const dialogtitle = t("Incidents");
  const msg = t("incidentDeleteMsg");
  const violationmsg = t("incidentViolationDeleteMsg");
  const personmsg = t("incidentPersonDeleteMsg");
  const vehiclemsg = t("incidentVehicleDeleteMsg");

  const [loading, setLoading] = useState();
  const [listCount, setListCount] = useState({ prev: 0, next: 7 });
  const [hasMore, setHasMore] = useState(true);
  const [current, setCurrent] = useState([]);
  const [expandAll, setExpandAll] = useState(false);
  const [incidentDetailsExpanded, setincidentDetailsExpanded] = useState(true);
  const [open, setOpen] = useState(false);
  const [removeID, setRemoveID] = useState(0);

  const incidentListHeight = useWindowResizeHeight(window.innerHeight, 180);
  const incidentDetailsHeight = useWindowResizeHeight(window.innerHeight, 70);

  const scrollCallDiv = { overflow: "scroll", height: incidentListHeight };
  const scrollCallDivForIncidentDetails = {
    overflow: "scroll",
    height: incidentDetailsHeight,
  };

  const handleIncidentExpandClick = () => {
    setincidentDetailsExpanded(!incidentDetailsExpanded);
  };

  const getAgency = async () => {
    await dispatch(getAgencyByCode(user?.data?.defaultAgency));
  };

  useEffect(() => {
    setincidentDetailsExpanded(expandAll);
  }, [expandAll]);

  const handleIncidentExpandAllClick = () => {
    setExpandAll(!expandAll);
  };

  useEffect(() => {
    if (user?.data?.defaultAgency) {
      dispatch(getIncidentData(user?.data?.defaultAgency, user?.data?.id));
      dispatch(getAgencyDetailsWithCode(user?.data?.defaultAgency));
      getAgency();
    }
  }, [user]);

  useEffect(() => {
    dispatch(getWeaponTypes());
    dispatch(getCriminalActivities());
    dispatch(getBiasMotivations());
    dispatch(getLocationTypes());
    dispatch(getVehicleOptionsListFromDB());
    dispatch(getTypes());
    dispatch(getCountryList());
    dispatch(getAgeTypes());
    dispatch(getNDXData("NDX_PersonHairLengthCodeType"));
    dispatch(getNDXData("NDX_PersonEyewearCodeType"));
    dispatch(getNDXData("NDX_PersonHairStyleCodeType"));
    dispatch(getNDXData("REL_DEMEANOR"));
    dispatch(getNDXData("NDX_PersonFacialHairCodeType"));
    dispatch(getNDXData("NDX_PersonHandedCodeType"));
    dispatch(getNDXData("NDX_PersonSpeechCodeType"));
    dispatch(getNDXData("NDX_PersonBuildCodeType"));
    dispatch(getNDXData("NDX_PersonDentalCharacteristicCodeType"));
    dispatch(getNDXData("NDX_SKINCodeType"));
    dispatch(getNDXData("NDX_EYECodeType"));
    dispatch(getNDXData("NDX_HAIRCodeType"));
    dispatch(getNDXData("NDX_ResidentCodeType"));
    dispatch(getNDXData("NDX_CountryAlpha2CodeType"));
    dispatch(getNDXData("NDX_ArresteeWeaponCodeType"));
    dispatch(getNDXData("NDX_JuvenileDispositionCodeType"));
    dispatch(getNDXData("NDX_IncidentExceptionalClearanceCodeType"));
    dispatch(getNDXData("NDX_EthnicityCodeType"));
    dispatch(getNDXData("NDX_SEXCodeType"));
    dispatch(getNDXData("NDX_RACCodeType"));
    dispatch(getNDXData("NDX_LEOKAActivityCategoryNDExCodeType"));
    dispatch(getNDXData("NDX_LEOKAOfficerAssignmentCategoryCodeType"));
    dispatch(getNDXData("NDX_LEOKACircumstanceCategoryCodeType"));
    dispatch(getNDXData("nibrsCodes"));
    dispatch(getNDXData("RelationshipofVictim"));
    dispatch(getNDXData("NDX_LocationCategoryCodeType"));
    dispatch(getNDXData("NDX_AggravatedAssaultCircumstanceNDExCodeType"));
    dispatch(getNDXData("NDX_JustifiableHomicideFactorsCodeType"));
    dispatch(getNDXData("NDX_InjuryCategoryCodeType"));
    dispatch(getNDXData("NDX_OrganizationCategoryCodeType"));
    dispatch(getNDXData("titles"));
    dispatch(getNDXData("suffix"));
    dispatch(getNDXData("SMTTypes"));
    dispatch(getNDXData("SMTLocation"));
    dispatch(getNDXData("NDX_BicycleCategoryCodeType"));
    dispatch(getFarmEquipmentBrands());
    dispatch(getGunMakes());
    dispatch(getVehicleMake());
  }, []);

  useEffect(() => {
    setHasMore(true);
    setListCount({ prev: 0, next: 7 });
    setCurrent(incident);
    setincidentDetailsExpanded(true);
  }, [incident, current]);

  useEffect(() => {
    if (incident.length > 0) {
      setCurrent(
        current.concat(incident.slice(listCount.prev, listCount.next))
      );
      if (incident.length < 8) {
        setHasMore(false);
      }
    } else {
      dispatch(clearIncidentDetails());
    }
  }, [incident]);

  const showSelectedCall = (selectedIncidentCall, refresh) => {
    if (refresh) {
      dispatch(getDispatchIncidentDetails(selectedIncidentCall.unitId));
    }
    dispatch(setSelectedIncidentCall(selectedIncidentCall));
  };

  const getMoreData = () => {
    if (current.length === incident.length) {
      setHasMore(false);
      return;
    }
    setTimeout(() => {
      setCurrent(
        current.concat(incident.slice(listCount.next, listCount.next + 5))
      );
    }, 1000);
    setListCount((prevState) => ({
      prev: prevState.prev + 5,
      next: prevState.next + 5,
    }));
  };

  useEffect(() => {
    setLoading(isloadingvalue);
  }, [isloadingvalue]);

  const deleteRecord = (msg, id) => {
    setOpen(true);
    setRemoveID(id);
  };

  const pdfRef = useRef();
  const auditRef = useRef();

  function displayAgencyName(agencyCode) {
    if (agencyCode !== "list") {
      if (agency.length == 0) return "";
      let agencyName = agency.filter((x) => x.code === agencyCode)[0].name;
      return agencyName;
    }
    return "";
  }

  const handleClose = (newValue) => {
    setOpen(false);
    if (newValue) {
      let oldvalue = {
        Add_Number: selectedIncidentCall.Add_Number,
        AddNum_Suf: selectedIncidentCall.AddNum_Suf,
        St_PreDir: selectedIncidentCall.St_PreDir,
        St_Name: selectedIncidentCall.St_Name,
        St_PosTyp: selectedIncidentCall.St_PosTyp,
        St_PosDir: selectedIncidentCall.St_PosDir,
        PlaceType: selectedIncidentCall.PlaceType,
        Building: selectedIncidentCall.Building,
        Unit: selectedIncidentCall.Unit,
        Floor: selectedIncidentCall.Floor,
        Post_Comm: selectedIncidentCall.Post_Comm,
        State: selectedIncidentCall.State,
        PostCodeEx: selectedIncidentCall.PostCodeEx,
        Post_Code: selectedIncidentCall.Post_Code,
        Latitude: selectedIncidentCall.Latitude,
        Longitude: selectedIncidentCall.Longitude,
      };
      let incidentHistory = {
        incidentId: selectedIncidentCall._id,
        changeFrom: "Incident Delete",
        changedBy: loggedInUser.data.fullName,
        email: loggedInUser.data.email,
        userId: loggedInUser.data.id,
        incidentFieldChanged: Object.keys(oldvalue),
        incidentOldValue: Object.values(oldvalue),
        incidentCurrentValue: [],
        code: user?.data?.defaultAgency,
        action: "delete",
      };
      dispatch(
        removeIncident(
          removeID,
          user?.data?.defaultAgency,
          loggedInUser.data.id
        )
      );
      dispatch(IncidentAuditHistory(incidentHistory));
    }
  };

  // Add handler for Add Incident
  const handleAddIncident = () => {
    if (incidentRef.current) {
      incidentRef.current.handleClickOpen("Add", null, undefined, agencyState);
    } else {
      console.error("AddIncident ref is not initialized");
    }
  };

  // Add handler for Edit Incident
  const handleEditIncident = () => {
    if (incidentRef.current && selectedIncidentCall) {
      incidentRef.current.handleClickOpen(
        "Update",
        null,
        selectedIncidentCall,
        agencyState
      );
    } else {
      console.error(
        "AddIncident ref is not initialized or no incident selected"
      );
    }
  };

  return (
    <div>
      {loading && <CircularProgressLoader loading={loading} />}
      <Grid container>
        <>
          {/* <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
            <Card className="borderRdaius" variant="outlined">
              <CardContent className="p-4" style={nav_css}>
                <Grid
                  container
                  spacing={2}
                  alignItems="center"
                  className="mb-4"
                >
                  <Grid item xs={12} md={6}>
                    {
                      incident
                      &&
                      Array.isArray(incident)
                      &&
                      <StyledBadgeForIncident showZero color="secondary" badgeContent={incident?.length}>
                        <Typography className={classes.title} variant="h2">
                          {t("incidents")}
                        </Typography>
                      </StyledBadgeForIncident>
                    }
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
            <Card className="borderRdaius">
              <ErrorBoundary
                FallbackComponent={(props) => (
                  <ErrorPage
                    {...props}
                    componentName="CommonButton_addIncident"
                  />
                )}
                onReset={() => window.location.reload()}
              >
                <CommonButton
                  styleClass="AddIncident"
                  btnName={t("addIncident")}
                  parentCallback={handleAddIncident} // Use handler instead of inline call
                />
              </ErrorBoundary>
            </Card>

            <Card className="borderRdaius">
              <CardContent>
                <Grid container>
                  <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                    <div
                      style={scrollCallDiv}
                      id="scrollableDiv"
                      tabIndex="10"
                    >
                      <InfiniteScroll
                        dataLength={current.length}
                        scrollableTarget="scrollableDiv"
                        next={getMoreData}
                        hasMore={hasMore}
                        endMessage={
                          <p style={{ textAlign: "center" }}>
                            <b>{t("incidentEndMsg")}</b>
                          </p>
                        }
                      >
                        <div>
                          {current !== undefined &&
                            current.map((item, index) => (
                              <div
                                key={index}
                                onClick={() => showSelectedCall(item, true)}
                              >
                                <ErrorBoundary
                                  FallbackComponent={(props) => (
                                    <ErrorPage
                                      {...props}
                                      componentName="IncidentInfo"
                                    />
                                  )}
                                  onReset={() => { }}
                                >
                                  <IncidentInfo
                                    selectedCall={selectedIncidentCall}
                                    value={item}
                                  />
                                </ErrorBoundary>
                              </div>
                            ))}
                        </div>
                      </InfiniteScroll>
                    </div>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid> */}
          <Grid
            item
            xs={12}
            style={{
              display: "flex",
              flexDirection: "column",
              height: incidentDetailsHeight, // full height for this section
              overflow: "hidden",
            }}
            ref={centerRef}
          >
            {/* Fixed Header */}
            <div style={{ background: navbarTheme.palette.background.paper }}>
              <IncidentHeader selectedIncidentCall={selectedIncidentCall} />
            </div>

            {/* Scrollable Card Content */}
            <div
              style={{
                flex: "1 1 auto",
                overflowY: "auto",
                paddingRight: "4px",
              }}
            >
              <Card>
                <Card>
                  <Grid>
                    <Grid item xs={12}>
                      <div onClick={handleIncidentExpandClick}>
                        <CardActions disableSpacing>
                          <Icon aria-label="location">pin_drop</Icon>
                          <StyledBadge showZero color="secondary">
                            <Typography color="textPrimary" component="span">
                              {t("locationPlaceOcurred")}
                            </Typography>
                          </StyledBadge>
                          <div style={{ marginLeft: "auto" }}>
                            <Button
                              onClick={handleIncidentExpandAllClick}
                              aria-expanded={expandAll}
                              aria-label="show more"
                            >
                              <div className="flex items-center">
                                {expandAll && (
                                  <span className="mr-2">Collapse All</span>
                                )}
                                {!expandAll && (
                                  <span className="mr-2">Expand All</span>
                                )}
                                <ExpandMoreIcon
                                  className={clsx(classes.expand, {
                                    [classes.expandOpen]: expandAll,
                                  })}
                                />
                              </div>
                            </Button>
                            <IconButton
                              className={clsx(classes.expand, {
                                [classes.expandOpen]: incidentDetailsExpanded,
                              })}
                              onClick={handleIncidentExpandClick}
                              aria-expanded={incidentDetailsExpanded}
                              aria-label="show more"
                            >
                              <ExpandMoreIcon />
                            </IconButton>
                          </div>
                        </CardActions>
                      </div>
                    </Grid>
                  </Grid>

                  <Collapse
                    in={incidentDetailsExpanded}
                    timeout="auto"
                    unmountOnExit
                  >
                    <Grid style={{ display: "flex" }} ref={centerRef}>
                      <Grid
                        item
                        xs={12}
                        sm={10}
                        md={10}
                        lg={10}
                        xl={10}
                        style={{
                          fontSize: "1.15rem",
                          padding: "0px 10px 15px",
                        }}
                      >
                        <IncidentDetails isPdfView={false} />
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={2}
                        md={2}
                        lg={2}
                        xl={2}
                        style={{ padding: "0px" }}
                      >
                        {selectedIncidentCall !== undefined &&
                          selectedIncidentCall !== null &&
                          selectedIncidentCall._id !== undefined && (
                            <>
                              <span className="callCaller">
                                <Tooltip title={t("edit")}>
                                  <IconButton
                                    className="Muibutton"
                                    onClick={handleEditIncident} // Use handler instead of inline call
                                    fullWidth={false}
                                  >
                                    <Icon className="Icon">edit</Icon>
                                  </IconButton>
                                </Tooltip>
                              </span>
                              {/* <span className="callCaller">
                              <Tooltip title={t("delete")}>
                                <IconButton
                                  className="Muibutton"
                                  fullWidth={false}
                                >
                                  <Icon
                                    className="Icon"
                                    onClick={() =>
                                      deleteRecord(
                                        msg,
                                        selectedIncidentCall._id
                                      )
                                    }
                                  >
                                    delete
                                  </Icon>
                                </IconButton>
                              </Tooltip>
                            </span> */}
                            </>
                          )}
                        {selectedIncidentCall !== undefined &&
                          selectedIncidentCall !== null &&
                          selectedIncidentCall._id !== undefined && (
                            <span className="callCaller">
                              <Tooltip title={t("printPDF")}>
                                <IconButton
                                  className="Muibutton"
                                  fullWidth={false}
                                >
                                  <Icon
                                    className="Icon"
                                    onClick={() =>
                                      pdfRef.current.handleClickOpen(
                                        selectedIncidentCall
                                      )
                                    }
                                    aria-label="show more"
                                  >
                                    print
                                  </Icon>
                                </IconButton>
                              </Tooltip>
                            </span>
                          )}
                        {selectedIncidentCall !== undefined &&
                          selectedIncidentCall !== null &&
                          selectedIncidentCall._id !== undefined && (
                            <span className="callCaller">
                              <Tooltip title={t("audit")}>
                                <IconButton
                                  className="Muibutton"
                                  fullWidth={false}
                                >
                                  <Icon
                                    className="Icon"
                                    onClick={() =>
                                      auditRef.current.handleClickOpen(
                                        selectedIncidentCall
                                      )
                                    }
                                    aria-label="show more"
                                  >
                                    history
                                  </Icon>
                                </IconButton>
                              </Tooltip>
                            </span>
                          )}
                      </Grid>
                    </Grid>
                  </Collapse>
                </Card>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentViolation" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentMetadata expandAll={expandAll} />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentViolation" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentViolation
                    expandAll={expandAll}
                    code={user?.data?.defaultAgency}
                    title={dialogtitle}
                    deletemsg={violationmsg}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentPerson" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentPerson
                    code={user?.data?.defaultAgency}
                    expandAll={expandAll}
                    title={"Add"}
                    deletemsg={personmsg}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentVehicle" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentVehicle
                    code={user?.data?.defaultAgency}
                    expandAll={expandAll}
                    title={dialogtitle}
                    deletemsg={vehiclemsg}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage
                      {...props}
                      componentName="IncidentOrganisation"
                    />
                  )}
                  onReset={() => { }}
                >
                  <IncidentOrganisation
                    expandAll={expandAll}
                    code={user?.data?.defaultAgency}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentProperty" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentProperty
                    expandAll={expandAll}
                    code={user?.data?.defaultAgency}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentNotes" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentNotes
                    expandAll={expandAll}
                    code={user?.data?.defaultAgency}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentFile" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentFile
                    expandAll={expandAll}
                    code={user?.data?.defaultAgency}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage
                      {...props}
                      componentName="IncidentCommunicationLogs"
                    />
                  )}
                  onReset={() => { }}
                >
                  <IncidentCommunicationLogs
                    expandAll={expandAll}
                    code={user?.data?.defaultAgency}
                  />
                </ErrorBoundary>
                <ErrorBoundary
                  FallbackComponent={(props) => (
                    <ErrorPage {...props} componentName="IncidentSecurity" />
                  )}
                  onReset={() => { }}
                >
                  <IncidentSecurity
                    expandAll={expandAll}
                    code={user?.data?.defaultAgency}
                  />
                </ErrorBoundary>
              </Card>
            </div>
          </Grid>
        </>
      </Grid>

      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="AddIncident" />
        )}
        onReset={() => { }}
      >
        <AddIncident ref={incidentRef} code={user?.data?.defaultAgency} />
      </ErrorBoundary>
      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="PDFGenerate" />
        )}
        onReset={() => { }}
      >
        <PDFGenerate ref={pdfRef} code={user?.data?.defaultAgency} />
      </ErrorBoundary>
      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="ConfirmationDialog" />
        )}
        onReset={() => { }}
      >
        <ConfirmationDialog
          id="ringtone-menu"
          keepMounted
          open={open}
          text={msg}
          onClose={handleClose}
          value={removeID}
        />
      </ErrorBoundary>
      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="IncidentAudit" />
        )}
        onReset={() => { }}
      >
        <IncidentAudit ref={auditRef} code={user?.data?.defaultAgency} />
      </ErrorBoundary>
    </div>
  );
}

export default Incident;
