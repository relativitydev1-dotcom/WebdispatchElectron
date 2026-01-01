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
import "./CitationPerson.css";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import AddCitationPerson from "./AddCitationPerson/AddCitationPerson";
import CitationPersonDetails from './CitationPersonDetails/CitationPersonDetails';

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

export default function CitationPerson(props) {
    const { t } = useTranslation("languageConfig");
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const [callPersonsExpanded, setCallPersonsExpanded] = React.useState(true);
    const dispatch = useDispatch();

    const handleCallPersonsExpandClick = () => {
        setCallPersonsExpanded(!callPersonsExpanded);
    };

    useEffect(() => {
    }, [selectedCitationCall]);

    const classes = useStyles(props);
    const personRef = useRef();

    const onClickAdd = (e) => {
        e.stopPropagation();
        personRef.current.handleClickOpen(props.title, null);
    };

    return (
        <div>
            <div className="App" style={cardStyle}>
                <Card>
                    <Grid>
                        <Grid item xs={12}>
                            <div onClick={handleCallPersonsExpandClick}>
                                <CardActions disableSpacing>
                                    <Icon aria-label="add to favorites">person</Icon>
                                    <StyledBadge showZero color="secondary">
                                        <Typography color="textPrimary" component="span">
                                            {t("persons")}
                                        </Typography>
                                    </StyledBadge>

                                    <div style={{ marginLeft: "auto" }}>
                                        {selectedCitationCall !== undefined && selectedCitationCall.citationPerson !== undefined && selectedCitationCall.citationPerson.length >= 1 ? "" :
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
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CitaionPersonDetails" />} onReset={() => { }}>
                                <CitationPersonDetails title={props.title} deletemsg={props.deletemsg} code={props.code} />
                            </ErrorBoundary>
                        </div>
                    </Collapse>
                </Card>
            </div>

            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitationPerson" />} onReset={() => { }}>
                <AddCitationPerson title={props.title} ref={personRef} code={props.code} />
            </ErrorBoundary>
        </div>
    );
}