import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import React, { useState, useEffect, useRef } from 'react';
import Typography from '@mui/material/Typography';
import { useDispatch, useSelector } from 'react-redux';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import { setSelectedWathCall, GetWatchActivityType } from '../../store/watchesSlice';
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import PlaceIcon from '@mui/icons-material/Place';
// eslint-disable-next-line import/no-webpack-loader-syntax
import WatchTypeCount from './WatchTypeCount';
import "./WatchSummary.css"
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';
import { ErrorBoundary } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';

const fw_4 = {
    fontWeight: '400',
    fontSize: '12px',
    // color: 'black'
};

const fw_80 = {
    fontWeight: '800',
    fontSize: '14px',
    //color: 'black'
}

const mdfw_4 = {
    fontWeight: '400',
    fontSize: '10px',
    // color: 'black'
};

const mdfw_80 = {
    fontWeight: '800',
    fontSize: '10px'
}

let isFirstUpdate = false;
function WatchSummary(props) {
    const dispatch = useDispatch();
    const navbarTheme = useSelector(selectNavbarTheme);
    const nav_css = {
        backgroundColor: navbarTheme.palette.primary.main,
        color: navbarTheme.palette.primary.contrastText,
    }
    const { t } = useTranslation('languageConfig');
    const watchHistory = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.WatchTypesActivitydata);
    const selectecWatchCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.watchesSlice.selectecWatchCall);

    const showSelectedCall = (item, isSelected) => {
        dispatch(setSelectedWathCall(item));
        let WatchID = item.watchID;
        let NumActivity = item.numActivity;
        dispatch(GetWatchActivityType({ WatchID, NumActivity }));
    }
    const keyStore = (item) => {
        props.newFunc(item);
    }

    return (
        <>
            {Object.keys(props.watchSummary1).map(function (key, index) {
                { !isFirstUpdate ? showSelectedCall(props.watchSummary1[key][index], true) : "" }
                isFirstUpdate = true;
                return (
                    <>{props.watchSummary1[key].filter(value => props.watchTypeFilter !== "All" ? value.watchtype == props.watchTypeFilter : value.watchtype !== props.watchTypeFilter).slice().length > 0 &&
                        <Accordion >
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon style={nav_css} />}
                                aria-controls="panel2a-content"
                                id={key}
                                style={nav_css}
                            >
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="flex flex-cols">
                                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                        <Typography className='zone'>{t("zone")} - {key} </Typography>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                                        <span className="float-right pl-32" title="Show All Zone Wise Location.."><PlaceIcon onClick={() => keyStore(key)} /></span><br></br>
                                    </Grid>
                                </Grid>

                            </AccordionSummary>
                            <AccordionDetails className='paddingAccordian'>
                                <Typography>
                                    {props.watchSummary1[key] && props.watchSummary1[key]
                                        .filter(value => props.watchTypeFilter !== "All" ? value.watchtype == props.watchTypeFilter : value.watchtype !== props.watchTypeFilter).slice()
                                        .map(((item, index) => (
                                            <>
                                                <Card header={item.zone} variant="outlined" style={{ cursor: 'pointer', margin: '3px' }} key={index} onClick={() => showSelectedCall(item, true)}>
                                                    <CardContent
                                                        style={
                                                            selectecWatchCall.watchID === item.watchID
                                                                ? { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText }
                                                                : { backgroundColor: 'white', color: 'black' }
                                                        }
                                                    >
                                                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className='flex flex-cols'>
                                                                <span className='font-extrabold pl-8 flex flex-cols' style={screen.width > 1280 ? fw_80 : mdfw_80}>{item.address} </span>
                                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12} >
                                                                    <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="WatchTypeCount" />} onReset={() => { }}>
                                                                        <WatchTypeCount WatchID={item.watchID} numActivity={item.numActivity}> </WatchTypeCount>
                                                                    </ErrorBoundary>
                                                                </Grid>
                                                            </Grid>
                                                            <Grid item xs={12} sm={6} md={6} lg={6} xl={6} >
                                                                <span className='whitespace-nowrap font-extrabold pl-8 fw_4' style={screen.width > 1280 ? fw_4 : mdfw_4}>{item.city}</span><br></br>
                                                            </Grid>
                                                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} >
                                                                <span className='whitespace-nowrap font-extrabold pl-8 fw_4' style={screen.width > 1280 ? fw_4 : mdfw_4}>{item.extraPatrolReason}</span><br></br>
                                                                <span className='whitespace-nowrap font-extrabold pl-8 flex flex-row-reverse fw_80' style={screen.width > 1280 ? fw_80 : mdfw_80}>{item.watchTimeText}</span>
                                                            </Grid>
                                                        </Grid>
                                                    </CardContent>
                                                </Card>
                                            </>
                                        )))
                                    }
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                    }
                    </>
                )
            })}
        </>
    );
}



export default WatchSummary;



