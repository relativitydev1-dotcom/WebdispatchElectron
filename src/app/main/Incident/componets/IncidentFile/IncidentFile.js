import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  Grid,
  CardActions,
  Icon,
  Typography,
  IconButton,
  Collapse,
  Badge,
} from "@mui/material";
import { makeStyles, withStyles } from "@mui/styles";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AttachmentIcon from "@mui/icons-material/Attachment";
import clsx from "clsx";
import { ErrorBoundary } from "react-error-boundary";
import { useTranslation } from "react-i18next";

import ErrorPage from "../../../SharedComponents/ErrorPage/ErrorPage";
import AddIncidentFile from "./AddIncidentFile/AddIncidentFile";
import IncidentFileDetails from "./IncidentFileDetails/IncidentFileDetails";
import "./IncidentFile.css";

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

const StyledBadge = withStyles((theme) => ({
  badge: {
    right: -12,
    top: 6,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: "0 4px",
  },
}))(Badge);

const cardStyle = {
  margin: "2px",
  cursor: "pointer",
};

const IncidentFile = (props) => {
  const { expandAll, code } = props;
  const dispatch = useDispatch();
  const { t } = useTranslation("languageConfig");
  const classes = useStyles();
  const incidentFileRef = useRef();

  const [incidentFileExpanded, setIncidentFileExpanded] = useState(true);

  const selectedIncidentCall = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall
  );

  useEffect(() => {
    setIncidentFileExpanded(expandAll);
  }, [expandAll]);

  const handleExpandClick = () => {
    setIncidentFileExpanded(!incidentFileExpanded);
  };

  const handleAddClick = (e) => {
    e.stopPropagation();
    incidentFileRef.current?.handleClickOpen?.("Add");
  };

  const getTotalFilesCount = () => {
    return (
      selectedIncidentCall?.incidentFiles?.reduce(
        (total, group) => total + (group.files?.length || 0),
        0
      ) || 0
    );
  };

  const canAddFiles =
    selectedIncidentCall &&
    selectedIncidentCall._id;

  return (
    <div className="App" style={cardStyle}>
      <Card>
        <Grid>
          <Grid item xs={12}>
            <div onClick={handleExpandClick}>
              <CardActions disableSpacing>
                <AttachmentIcon />
                <StyledBadge
                  badgeContent={getTotalFilesCount()}
                  showZero
                  color="secondary"
                >
                  <Typography color="textPrimary" component="span">
                    {t("files")}
                  </Typography>
                </StyledBadge>

                <div style={{ marginLeft: "auto" }}>
                  {canAddFiles && (
                    <IconButton onClick={handleAddClick} aria-label="add file">
                      <Icon>add</Icon>
                    </IconButton>
                  )}
                  <IconButton
                    className={clsx(classes.expand, {
                      [classes.expandOpen]: incidentFileExpanded,
                    })}
                    onClick={handleExpandClick}
                    aria-expanded={incidentFileExpanded}
                    aria-label="expand"
                  >
                    <ExpandMoreIcon />
                  </IconButton>
                </div>
              </CardActions>
            </div>
          </Grid>
        </Grid>

        <Collapse in={incidentFileExpanded} timeout="auto" unmountOnExit>
          <ErrorBoundary
            FallbackComponent={(props) => (
              <ErrorPage {...props} componentName="IncidentFileDetails" />
            )}
          >
            <IncidentFileDetails value={selectedIncidentCall} code={code} />
          </ErrorBoundary>
        </Collapse>
      </Card>

      <ErrorBoundary
        FallbackComponent={(props) => (
          <ErrorPage {...props} componentName="AddIncidentFile" />
        )}
      >
        <AddIncidentFile title="Add" ref={incidentFileRef} code={code} />
      </ErrorBoundary>
    </div>
  );
};

export default IncidentFile;
