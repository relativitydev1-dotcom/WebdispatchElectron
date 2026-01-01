import React, { forwardRef, useRef, useImperativeHandle, useEffect, } from "react";
import { useDispatch } from "react-redux";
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
import "./CitationViolation.css";
import { useSelector } from "react-redux";
import CitationViolationDetails from "./CitationViolationDetails/CitationViolationDetails";
import AddCitationVioaltion from "./AddCitationViolation/AddCitationViolation";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { useTranslation } from "react-i18next";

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

export default function CitationViolation(props) {
    const { t } = useTranslation('languageConfig');
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const [callViolationsExpanded, setCallViolationExpanded] = React.useState(true);
    const dispatch = useDispatch();
    const handleCallViolationExpandClick = () => {
        setCallViolationExpanded(!callViolationsExpanded);
    };

    const classes = useStyles(props);
    const violationRef = useRef();

    const onClickAdd = (e) => {
        e.stopPropagation();
        violationRef.current.handleClickOpen(props.title, null, "Save");
    };

    return (
        <div>
            <div className="App" style={cardStyle}>
                <Card>
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleCallViolationExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">call_to_action</Icon>
                                    <StyledBadge showZero color="secondary">
                                        <Typography color="textPrimary" component="span">
                                            {t("violations")}
                                        </Typography>
                                    </StyledBadge>
                                    <div style={{ marginLeft: "auto" }}>
                                        <IconButton
                                            onClick={(e) => onClickAdd(e)}
                                            aria-label="show more"
                                        >
                                            <Icon>add</Icon>
                                        </IconButton>
                                        <IconButton
                                            className={clsx(classes.expand, {
                                                [classes.expandOpen]: callViolationsExpanded,
                                            })}
                                            onClick={handleCallViolationExpandClick}
                                            aria-expanded={callViolationsExpanded}
                                            aria-label="show more"
                                        >
                                            <ExpandMoreIcon />
                                        </IconButton>
                                    </div>

                                </CardActions>
                            </div>
                        </Grid>
                    </Grid>
                    <Collapse in={callViolationsExpanded} timeout="auto" unmountOnExit>
                        <div>
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CitationViolationDetails" />} onReset={() => { }}>
                                <CitationViolationDetails value={props.value} code={props.code} title={props.title} deletemsg={props.deletemsg} />
                            </ErrorBoundary>
                        </div>
                    </Collapse>
                </Card>
            </div>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitationVioaltion" />} onReset={() => { }}>
                <AddCitationVioaltion title={props.title} ref={violationRef} code={props.code} />
            </ErrorBoundary>
        </div>
    );
}  