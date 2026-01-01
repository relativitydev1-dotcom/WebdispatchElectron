import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ModeEditOutlineOutlinedIcon from "@mui/icons-material/ModeEditOutlineOutlined";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import Collapse from "@mui/material/Collapse";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { makeStyles } from "@mui/styles";
import clsx from "clsx";
import moment from "moment/moment";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { checkValueEmptyOrNull } from "src/app/main/utils/utils";
import IncidentMetadataDialog from "./IncidentMetadataDialog";

const useStyles = makeStyles((theme) => ({
  expand: {
    transform: "rotate(0deg)",
    transition: theme.transitions.create("transform", {
      duration: theme.transitions.duration.shortest,
    }),
  },

  expandOpen: {
    transform: "rotate(180deg)",
  },
}));

const cardStyle = {
  margin: "2px",
  cursor: "pointer",
};

const IncidentMetadata = (props) => {
  const [isIncidentMetaExpanded, setIsIncidentMetaExpanded] = useState(true);
  const [isEdit, setIsEdit] = useState(false);
  const { t } = useTranslation("languageConfig");
  const agencyByCode = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.agencyData
  );
  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) =>
      dispatchCallReducer.incident.selectedIncidentCall
  );
  const classes = useStyles(props);

  useEffect(() => {
    setIsIncidentMetaExpanded(props.expandAll);
  }, [props.expandAll]);

  const handleEditIncident = () => {
    setIsEdit(true);
  };

  const handleIncidentExpandClick = (event) => {
    event.stopPropagation();
    setIsIncidentMetaExpanded((prev) => !prev);
  };

  return (
    <>
      <div className="App" style={cardStyle}>
        <Card>
          <Grid>
            <Grid item xs={12}>
              <div onClick={handleIncidentExpandClick}>
                <CardActions disableSpacing>
                  <Icon aria-label="metadata">info</Icon>
                  <Typography color="textPrimary" component="span">
                    {t("incidentInformation")}
                  </Typography>

                  <div style={{ marginLeft: "auto" }}>
                    <Tooltip title={t("edit")}>
                      <IconButton
                        className="Muibutton"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleEditIncident();
                        }}
                      >
                        <ModeEditOutlineOutlinedIcon />
                      </IconButton>
                    </Tooltip>
                    <IconButton
                      className={clsx(classes.expand, {
                        [classes.expandOpen]: isIncidentMetaExpanded,
                      })}
                      onClick={handleIncidentExpandClick}
                      aria-expanded={isIncidentMetaExpanded}
                      aria-label="show more"
                    >
                      <ExpandMoreIcon />
                    </IconButton>
                  </div>
                </CardActions>
              </div>
            </Grid>
          </Grid>

          <Collapse in={isIncidentMetaExpanded} timeout="auto" unmountOnExit>
            <Grid container spacing={0} sx={{ padding: "0 14px 14px 14px" }}>
              {/* Remove below commented code */}
              {/* <Grid item xs={10}>
                <div className="callCaller">
                  {checkValueEmptyOrNull(agencyByCode) &&
                    `Agency: ${checkValueEmptyOrNull(agencyByCode?.name)}`}
                </div>
                <div className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `Incident Number: ${checkValueEmptyOrNull(
                      selectedIncidentCall?.incidentNumber
                    )}`}
                </div>
              </Grid> */}

              {/* <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `Report Date: ${
                      checkValueEmptyOrNull(
                        selectedIncidentCall?.reportDate
                      ) !== ""
                        ? moment(selectedIncidentCall?.reportDate).format(
                            "MM/DD/YYYY, HH:mm"
                          )
                        : t("noReportDate")
                    }`}
                </span>
              </Grid> */}

              <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `Reporting officer: ${checkValueEmptyOrNull(
                      selectedIncidentCall?.reportingOfficer
                    )}`}
                </span>
              </Grid>

              <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `Incident Status: ${checkValueEmptyOrNull(
                      selectedIncidentCall?.incidentStatus
                    )}`}
                </span>
              </Grid>

              <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `Exceptional clearance: ${checkValueEmptyOrNull(
                      selectedIncidentCall?.exceptionalClearance?.Description
                    )}`}
                </span>
              </Grid>

              <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `${t("exceptionalClearanceDate")}: ${
                      checkValueEmptyOrNull(
                        selectedIncidentCall?.exceptionalClearanceDate
                      ) !== ""
                        ? moment(
                            selectedIncidentCall?.exceptionalClearanceDate
                          ).format("MM/DD/YYYY, HH:mm")
                        : "no clearance date"
                    }`}
                </span>
              </Grid>

              <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `${t("cargoTheft")}: ${
                      selectedIncidentCall?.incidentViolations?.some(
                        (violation) => violation.cargoTheft
                      )
                        ? "true"
                        : "false"
                    }`}
                </span>
              </Grid>

              <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `${t("domesticViolence")}: ${
                      selectedIncidentCall?.domesticViolenceReport
                        ? "true"
                        : "false"
                    }`}
                </span>
              </Grid>

              <Grid item xs={10}>
                <span className="callCaller">
                  {checkValueEmptyOrNull(selectedIncidentCall) &&
                    `${t("sealed")}: ${
                      selectedIncidentCall?.sealedReport ? "true" : "false"
                    }`}
                </span>
              </Grid>
            </Grid>
          </Collapse>
        </Card>
      </div>

      {isEdit && (
        <IncidentMetadataDialog
          incident={selectedIncidentCall}
          onClose={() => setIsEdit(false)}
        />
      )}
    </>
  );
};

export default IncidentMetadata;
