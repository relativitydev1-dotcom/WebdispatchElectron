import React, { useEffect, useRef } from "react";
import "./IncidentCommunicationLogs.css";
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
import ErrorPage from "../../../SharedComponents/ErrorPage/ErrorPage";
import AddIncidentCommunicationLogs from "./AddIncidentCommunicationLogs/AddIncidentCommunicationLogs";
import IncidentCommunicationDetails from "./IncidentCommunicationLogsDetails/IncidentCommunicationLogsDetails";

const useStyles = makeStyles((theme) => ({
    rootTab: {
        flexGrow: 1,
        width: "100%",
        backgroundColor: theme.palette.background.paper,
    },
    root: {
        maxWidth: 345,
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
    titleRight: {
        fontSize: 12,
        fontStyle: "medium",
        textAlign: "center",
    },
    scrollDiv: {
        overflow: "scroll",
        height: window.innerHeight - 114,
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
        // '& > *': {
        //   margin: theme.spacing(1),
        // },
    },
    backdrop: {
        zIndex: theme.zIndex.drawer + 1,
        color: "#fff",
    },
    darkOff: {
        color: "blue",
    },
    darkOn: {
        color: "red",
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

export default function IncidentCommunicationLogs(props) {
    const classes = useStyles(props);

    const communicationRef = useRef(null);
    const { t } = useTranslation("languageConfig");
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);

    useEffect(() => {
    }, [selectedIncidentCall]);

    const [incidentCommunication, setIncidentCommunicationExpanded] = React.useState(true);

    const handleCommunicationExpanded = () => {
        setIncidentCommunicationExpanded(!incidentCommunication);
    };

    useEffect(() => {
        setIncidentCommunicationExpanded(props.expandAll);
    }, [props.expandAll]);

    const onClickAdd = (e) => {
        communicationRef.current.handleClickOpen("Add");
    };

    return (
        <div className="App" style={cardStyle}>
            <Card>
                <Grid>
                    <Grid item xs={12}>
                        <div onClick={handleCommunicationExpanded}>
                            <CardActions disableSpacing>
                                <Icon aria-label="add to favorites">speaker_notes</Icon>
                                <StyledBadge
                                    badgeContent={selectedIncidentCall?.incidentCommunicationLogs?.length || 0}
                                    showZero
                                    color="secondary"
                                >
                                    <Typography color="textPrimary" component="span">
                                        {t("communicationLogs")}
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
                                            [classes.expandOpen]: incidentCommunication,
                                        })}
                                        onClick={handleCommunicationExpanded}
                                        aria-expanded={incidentCommunication}
                                        aria-label="show more"
                                    >
                                        <ExpandMoreIcon />
                                    </IconButton>
                                </div>
                            </CardActions>
                        </div>
                    </Grid>
                </Grid>

                <Collapse in={incidentCommunication} timeout="auto" unmountOnExit>
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="IncidentCommunicationDetails" />} onReset={() => { }}>
                        <IncidentCommunicationDetails code={props.code} />
                    </ErrorBoundary>
                </Collapse>
            </Card>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentCommunicationLogs" />} onReset={() => { }}>
                <AddIncidentCommunicationLogs ref={communicationRef} value={selectedIncidentCall} code={props.code} />
            </ErrorBoundary>
        </div>
    );
}
