import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import CardActions from "@mui/material/CardActions";
import Icon from "@mui/material/Icon";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Collapse from "@mui/material/Collapse";
import { ErrorBoundary } from "react-error-boundary";
import { makeStyles } from "@mui/styles";
import { withStyles } from "@mui/styles";
import clsx from "clsx";
import Badge from "@mui/material/Badge";
import "./IncidentPerson.css";
import AddIncidentPerson from "./AddIncidentPerson/AddIncidentPerson";
import IncidentPersonDetails from "./IncidentPersondetails/IncidentPersonDetails";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";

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

const StyledBadge = withStyles((theme) => ({
  badge: {
    right: -12,
    top: 6,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: "0 4px",
  },
}))(Badge);

export default function IncidentPerson(props) {
  const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);
  const [callPersonsExpanded, setCallPersonsExpanded] = React.useState(true);
  const dispatch = useDispatch();

  const handleCallPersonsExpandClick = () => {
    setCallPersonsExpanded(!callPersonsExpanded);
  };

  useEffect(() => {
    setCallPersonsExpanded(props.expandAll);
  }, [props.expandAll]);

  useEffect(() => {
  }, [selectedIncidentCall]);

  const classes = useStyles(props);
  const personRef = useRef();

  const onClickAdd = (e) => {
    e.stopPropagation();
    personRef.current.handleClickOpen(props.title, null);
  };
  const { t } = useTranslation("languageConfig");

  return (
    <div>
      <div className="App" style={cardStyle}>
        <Card>
          <Grid>
            <Grid item xs={12}>
              <div onClick={handleCallPersonsExpandClick}>
                <CardActions disableSpacing>
                  <Icon aria-label="add to favorites">person</Icon>
                  <StyledBadge badgeContent={selectedIncidentCall?.incidentPersons?.length || 0} showZero color="secondary">
                    <Typography color="textPrimary" component="span">
                      {t("persons")}
                    </Typography>
                  </StyledBadge>
                  <div style={{ marginLeft: "auto" }}>
                    {selectedIncidentCall !== undefined && selectedIncidentCall !== null && selectedIncidentCall._id !== undefined &&
                      <IconButton
                        onClick={(e) => onClickAdd(e)}
                        aria-label="show more"
                      >
                        <Icon>add</Icon>
                      </IconButton>
                    }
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
            <div>
              <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="IncidentPersonDetails" />} onReset={() => { }}>
                <IncidentPersonDetails title={props.title} deletemsg={props.deletemsg} code={props.code}></IncidentPersonDetails>
              </ErrorBoundary>
            </div>
          </Collapse>
        </Card>
      </div>

      <ErrorBoundary
        FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentPerson" />} onReset={() => { }}>
        <AddIncidentPerson title={"Add"} ref={personRef} code={props.code} />
      </ErrorBoundary>
    </div>
  );
}
