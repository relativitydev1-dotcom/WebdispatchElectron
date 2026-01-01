import React, { useEffect, useRef } from "react";
import "./IncidentSecurity.css";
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
import IncidentSecurityDetails from "./IncidentSecurityDetails/IncidentSecurityDetails";
import ErrorPage from "../../../SharedComponents/ErrorPage/ErrorPage";
import AddIncidentSecurity from "./AddIncidentSecurity/AddIncidentSecurity";
import { getUsersByAgency } from "src/app/main/store/usersSlice";
import { ShoMessage } from "src/app/main/utils/utils";
import { showMessage } from "app/store/fuse/messageSlice";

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

export default function IncidentSecurity(props) {
    const classes = useStyles(props);
    const dispatch = useDispatch();
    const securityRef = useRef(null);
    const { t } = useTranslation("languageConfig");
    const loggedInUser = useSelector(({ auth }) => auth.user);
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);

    useEffect(() => {
        if (props.code) {
            dispatch(getUsersByAgency(props.code))
        }
    }, [selectedIncidentCall, props.code]);

    const [incidentSecurityExpanded, setIncidentSecurityExpanded] = React.useState(true);

    const handleSecurityExpanded = () => { setIncidentSecurityExpanded(!incidentSecurityExpanded) };

    useEffect(() => {
        setIncidentSecurityExpanded(props.expandAll);
    }, [props.expandAll]);

    const onClickAdd = (e) => {
        if (loggedInUser.data.id === selectedIncidentCall.reportedById) {
            securityRef.current.handleClickOpen("Add");
        }
        else {
            dispatch(
                showMessage({
                    message: "You are not the owner or creator of this incident, so you cannot add a security user.",
                    autoHideDuration: 6000,
                    anchorOrigin: {
                        vertical: "top",
                        horizontal: "center",
                    },
                    variant: "warning",
                })
            );

        }
    };

    return (
        <div className="App" style={cardStyle}>
            <Card>
                <Grid>
                    <Grid item xs={12}>
                        <div onClick={handleSecurityExpanded}>
                            <CardActions disableSpacing>
                                <Icon aria-label="add to favorites">security</Icon>
                                <StyledBadge
                                    badgeContent={selectedIncidentCall?.incidentSecurity?.length || 0}
                                    showZero
                                    color="secondary"
                                >
                                    <Typography color="textPrimary" component="span">
                                        {t("security")}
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
                                            [classes.expandOpen]: incidentSecurityExpanded,
                                        })}
                                        onClick={handleSecurityExpanded}
                                        aria-expanded={incidentSecurityExpanded}
                                        aria-label="show more"
                                    >
                                        <ExpandMoreIcon />
                                    </IconButton>
                                </div>
                            </CardActions>
                        </div>
                    </Grid>
                </Grid>

                <Collapse in={incidentSecurityExpanded} timeout="auto" unmountOnExit>
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="IncidentSecurityDetails" />} onReset={() => { }}>
                        <IncidentSecurityDetails code={props.code} />
                    </ErrorBoundary>
                </Collapse>
            </Card>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentSecurity" />} onReset={() => { }}>
                <AddIncidentSecurity ref={securityRef} value={selectedIncidentCall} code={props.code} />
            </ErrorBoundary>
        </div>
    );
}
