import React, { useRef, useEffect } from "react";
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
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { makeStyles } from "@mui/styles";
import { withStyles } from "@mui/styles";
import clsx from "clsx";
import Badge from "@mui/material/Badge";
import "./CitationVehicle.css";
import CitationVehicleDetails from "./CitationVehicleDetails/CitationVehicleDetails";
import { useTranslation } from "react-i18next";
import AddCitationVehicle from "./AddCitationVehicle/AddCitationVehicle";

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

export default function CitationVehicle(props) {
    const { t } = useTranslation('languageConfig');
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const [vehiclesExpanded, setVehiclesExpanded] = React.useState(true);
    const handleVehiclesExpandClick = () => {
        setVehiclesExpanded(!vehiclesExpanded);
    };

    const classes = useStyles(props);
    const vehicleRef = useRef();
    const dispatch = useDispatch();

    const onClickAdd = (e) => {
        e.stopPropagation();
        vehicleRef.current.handleClickOpen(props.title);
    };

    return (
        <div>
            <div className="App" style={cardStyle}>
                <Card>
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleVehiclesExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">drive_eta</Icon>
                                    <StyledBadge showZero color="secondary">
                                        <Typography color="textPrimary" component="span">
                                            {t("vehicles")}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        {selectedCitationCall !== undefined && selectedCitationCall.citationVehicle !== undefined && selectedCitationCall.citationVehicle.length >= 1 ? "" :
                                            <IconButton
                                                onClick={(e) => onClickAdd(e)}
                                                aria-label="show more"
                                            >
                                                <Icon>add</Icon>
                                            </IconButton>
                                        }
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: vehiclesExpanded,
                                            })}
                                            onClick={handleVehiclesExpandClick}
                                            aria-expanded={vehiclesExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>
                                </CardActions>
                            </div>
                        </Grid>
                    </Grid>
                    <Collapse in={vehiclesExpanded} timeout="auto" unmountOnExit>
                        <div>
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CitationVehicleDetails" />} onReset={() => { }}>
                                <CitationVehicleDetails code={props.code} deletemsg={props.deletemsg} />
                            </ErrorBoundary>
                        </div>
                    </Collapse>
                </Card>
            </div>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitationVehicle" />} onReset={() => { }}>
                <AddCitationVehicle title={props.title} ref={vehicleRef} code={props.code} />
            </ErrorBoundary>
        </div>
    );
}