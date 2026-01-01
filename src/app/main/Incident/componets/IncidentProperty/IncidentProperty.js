import React, { useEffect, useRef } from "react";
import "./IncidentProperty.css";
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
import AddIncidentProperty from "./AddIncidentProperty/AddIncidentProperty";
import IncidentPropertyDetails from "./IncidentPropertyDetails/IncidentPropertyDetails";
import { getBrands, getCaliber, getCategory, getPropertyInvolvements } from "src/app/main/store/incidentPropertySlice";
import { getEvidenceNextAction, getNDXData } from "src/app/main/store/incidentSlice";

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

export default function IncidentProperty(props) {
    const classes = useStyles(props);
    const dispatch = useDispatch();
    const propertyRef = useRef(null);
    const { t } = useTranslation("languageConfig");
    const selectedIncidentCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.selectedIncidentCall);

    useEffect(() => {
    }, [selectedIncidentCall]);

    useEffect(() => {
        dispatch(getPropertyInvolvements());
        dispatch(getBrands());
        dispatch(getCategory());
        dispatch(getCaliber());
        dispatch(getNDXData("NDX_DrugCategoryCodeType"));
        dispatch(getNDXData("NDX_DrugMeasurementCodeType"));
        dispatch(getNDXData("NDX_GTYPCodeType"));
        dispatch(getNDXData("NDX_GTYP2CodeType"));
        dispatch(getEvidenceNextAction(props.code));
    }, []);

    const [incidentPropertyExpanded, setIncidentPropertyExpanded] = React.useState(true);

    const handlePropertyExpanded = () => {
        setIncidentPropertyExpanded(!incidentPropertyExpanded);
    };

    useEffect(() => {
        setIncidentPropertyExpanded(props.expandAll);
    }, [props.expandAll]);

    const onClickAdd = (e) => {
        propertyRef.current.handleClickOpen("Add");
    };

    return (
        <div className="App" style={cardStyle}>
            <Card>
                <Grid>
                    <Grid item xs={12}>
                        <div onClick={handlePropertyExpanded}>
                            <CardActions disableSpacing>
                                <Icon aria-label="add to favorites">house</Icon>
                                <StyledBadge
                                    badgeContent={selectedIncidentCall?.incidentProperty?.length ?? 0}
                                    showZero
                                    color="secondary"
                                >
                                    <Typography color="textPrimary" component="span">
                                        {t("property")}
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
                                            [classes.expandOpen]: incidentPropertyExpanded,
                                        })}
                                        onClick={handlePropertyExpanded}
                                        aria-expanded={incidentPropertyExpanded}
                                        aria-label="show more"
                                    >
                                        <ExpandMoreIcon />
                                    </IconButton>
                                </div>
                            </CardActions>
                        </div>
                    </Grid>
                </Grid>

                <Collapse in={incidentPropertyExpanded} timeout="auto" unmountOnExit>
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="IncidentPropertyDetails" />} onReset={() => { }}>
                        <IncidentPropertyDetails code={props.code} />
                    </ErrorBoundary>
                </Collapse>
            </Card>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddIncidentProperty" />} onReset={() => { }}>
                <AddIncidentProperty ref={propertyRef} value={selectedIncidentCall} code={props.code} />
            </ErrorBoundary>
        </div>
    );
}
