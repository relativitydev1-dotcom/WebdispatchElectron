import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import { getVehicleOptionsListFromDB } from "../store/vehicleSlice";
import { getCitationData, getDispatchCitationDetails, clearCitationDetails, setSelectedCitationCall } from '../store/citationSlice';
import { selectNavbarTheme } from 'app/store/fuse/settingsSlice';
import Typography from '@mui/material/Typography';
import { makeStyles } from '@mui/styles';
import { ErrorBoundary } from 'react-error-boundary';
import CitationInfo from './components/CitationInfo/CitationInfo';
import AddCitation from './components/AddCitation/AddCitation';
import CitationDetails from './components/CitationDetails/CitationDetails';
import CitationViolation from './components/CitationViolation/CitationViolation';
import CitationPerson from './components/CitationPerson/CitationPerson';
import CitationVehicle from './components/CitationVehicle/CitationVehicle';
import "./Citation.css";
import InfiniteScroll from 'react-infinite-scroll-component';
import { useParams } from "react-router";
import CircularProgressLoader from "../../main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import CommonButton from "../SharedComponents/CommonButton/CommonButton";
import { useWindowResizeHeight } from '../utils/utils';
import { getCountryList } from '../store/masterAddressSlice';
import { getNDXData, getAgencyDetailsWithCode, getAgeTypes, getLocationTypes, getTypes, getAgencyByCode } from '../store/incidentSlice';
import ErrorPage from "../SharedComponents/ErrorPage/ErrorPage";
const useStyles = makeStyles(theme => ({
    title: {
        fontSize: 20,
        fontStyle: 'bold',
        textAlign: 'center'
    },
}));

function Citation(props) {
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');
    const dialogtitle = t("citation");
    const msg = t("citationDeleteMsg");
    const violationmsg = t("citationViolationDeleteMsg");
    const personmsg = t("citationPersonDeleteMsg");
    const vehiclemsg = t("citationVehicleDeleteMsg");

    const routeParams = useParams();
    const classes = useStyles(props);
    const citationRef = useRef();
    const centerRef = useRef(null);
    const navbarTheme = useSelector(selectNavbarTheme);
    const nav_css = { backgroundColor: navbarTheme.palette.primary.main, color: navbarTheme.palette.primary.contrastText };

    const user = useSelector(({ auth }) => auth.user);
    const citation = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.citationData);
    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.isloading);

    const [loading, setLoading] = useState();
    const [listCount, setListCount] = useState({ prev: 0, next: 7 });
    const [hasMore, setHasMore] = useState(true);
    const [current, setCurrent] = useState([]);

    useEffect(() => {
        dispatch(getCitationData(user?.data?.defaultAgency));
    }, []);

    useEffect(() => {
        setHasMore(true);
        setListCount({ prev: 0, next: 7 });
        setCurrent(citation);
    }, [citation, current]);

    useEffect(() => {
        if (citation?.length > 0) {
            setCurrent(current?.concat(citation?.slice(listCount.prev, listCount.next)));
            if (citation?.length < 8) {
                setHasMore(false);
            }
        } else {
            dispatch(clearCitationDetails());
        }
    }, [citation]);

    const showSelectedCall = (selectedCitationCall, refresh) => {
        if (refresh) {
            dispatch(getDispatchCitationDetails());
        }
        dispatch(setSelectedCitationCall(selectedCitationCall));
    };

    const getMoreData = () => {
        if (current?.length === citation?.length) {
            setHasMore(false);
            return;
        }
        setTimeout(() => {
            setCurrent(current?.concat(citation?.slice(listCount.next, listCount.next + 5)));
        }, 1000);
        setListCount(prevState => ({ prev: prevState.prev + 5, next: prevState.next + 5 }));
    };

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    const listHeight = useWindowResizeHeight(window.innerHeight, 180);
    const detailsHeight = useWindowResizeHeight(window.innerHeight, 65);
    const scrollCallDiv = { overflow: "scroll", height: listHeight };
    const scrollCallDivForDetails = { overflow: "scroll", height: detailsHeight };

    const getAgency = async () => {
        await dispatch(getAgencyByCode(user?.data?.defaultAgency));
    };

    useEffect(() => {
        if (user?.data?.defaultAgency) {
            dispatch(getCitationData(user?.data?.defaultAgency));
            dispatch(getAgencyDetailsWithCode(user?.data?.defaultAgency));
            getAgency();
        }
    }, [user]);

    useEffect(() => {
        dispatch(getLocationTypes());
        dispatch(getVehicleOptionsListFromDB());
        dispatch(getTypes());
        dispatch(getCountryList());
        dispatch(getAgeTypes());
        dispatch(getNDXData("NDX_PersonHairLengthCodeType"));
        dispatch(getNDXData("NDX_PersonEyewearCodeType"));
        dispatch(getNDXData("NDX_PersonHairStyleCodeType"));
        dispatch(getNDXData("REL_DEMEANOR"));
        dispatch(getNDXData("NDX_PersonFacialHairCodeType"));
        dispatch(getNDXData("NDX_PersonHandedCodeType"));
        dispatch(getNDXData("NDX_PersonSpeechCodeType"));
        dispatch(getNDXData("NDX_PersonBuildCodeType"));
        dispatch(getNDXData("NDX_PersonDentalCharacteristicCodeType"));
        dispatch(getNDXData("NDX_SKINCodeType"));
        dispatch(getNDXData("NDX_EYECodeType"));
        dispatch(getNDXData("NDX_HAIRCodeType"));
        dispatch(getNDXData("NDX_ResidentCodeType"));
        dispatch(getNDXData("NDX_CountryAlpha2CodeType"));
        dispatch(getNDXData("NDX_ArresteeWeaponCodeType"));
        dispatch(getNDXData("NDX_JuvenileDispositionCodeType"));
        dispatch(getNDXData("NDX_EthnicityCodeType"));
        dispatch(getNDXData("NDX_SEXCodeType"));
        dispatch(getNDXData("NDX_RACCodeType"));
    }, []);

    return (
        <div>
            {loading && < CircularProgressLoader loading={loading} />}
            <Grid container>
                <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                    <Card className="borderRdaius" variant="outlined">
                        <CardContent className="p-4" style={nav_css}>
                            <Grid container spacing={2} alignItems="center" className="mb-4">
                                <Grid item xs={12}>
                                    <Typography className={classes.title} variant="h2">
                                        {t('citation')}
                                    </Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                    <Card className="borderRdaius">
                        <ErrorBoundary
                            FallbackComponent={(props) => (
                                <ErrorPage
                                    {...props}
                                    componentName="CommonButton_addCitation"
                                />
                            )}
                            onReset={() => window.location.reload()}
                        >
                            <CommonButton
                                styleClass="AddIncident"
                                btnName={t("addCitation")}
                                parentCallback={() => citationRef.current.handleClickOpen(dialogtitle, null)} // Use handler instead of inline call
                            />
                        </ErrorBoundary>
                    </Card>

                    <Card className="borderRdaius" >
                        <CardContent>
                            <Grid container>
                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                    <div style={scrollCallDiv} id="scrollableDiv" tabIndex="10">
                                        <InfiniteScroll
                                            dataLength={current?.length ?? 0}
                                            scrollableTarget="scrollableDiv"
                                            next={getMoreData}
                                            hasMore={hasMore}
                                            endMessage={
                                                <p style={{ textAlign: 'center' }}>
                                                    <b>{t('citiationEndMsg')}</b>
                                                </p>
                                            }
                                        >
                                            <div>
                                                {current !== undefined &&
                                                    current.map((item, index) => (
                                                        <div
                                                            key={index}
                                                            onClick={() => showSelectedCall(item, true)}
                                                        >
                                                            <ErrorBoundary
                                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CitationInfo" />} onReset={() => { }}>
                                                                <CitationInfo value={item}></CitationInfo>
                                                            </ErrorBoundary>
                                                        </div>
                                                    ))
                                                }
                                            </div>
                                        </InfiniteScroll>
                                    </div>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={10} md={10} lg={10} xl={10} style={scrollCallDivForDetails} ref={centerRef}>
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="CitationDetails" />} onReset={() => { }}>
                        <CitationDetails code={user?.data?.defaultAgency} title={dialogtitle} deletemsg={msg} />
                    </ErrorBoundary>

                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="CitationViolation" />} onReset={() => { }}>
                        <CitationViolation code={user?.data?.defaultAgency} title={dialogtitle} deletemsg={violationmsg} />
                    </ErrorBoundary>

                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="CitationPerson" />} onReset={() => { }}>
                        <CitationPerson code={user?.data?.defaultAgency} title={dialogtitle} deletemsg={personmsg} />
                    </ErrorBoundary>
                    <ErrorBoundary
                        FallbackComponent={(props) => <ErrorPage {...props} componentName="CitationVehicle" />} onReset={() => { }}>
                        <CitationVehicle code={user?.data?.defaultAgency} title={dialogtitle} deletemsg={vehiclemsg} />
                    </ErrorBoundary>
                </Grid>
            </Grid>
            <ErrorBoundary
                FallbackComponent={(props) => <ErrorPage {...props} componentName="AddCitation" />} onReset={() => { }} >
                <AddCitation ref={citationRef} code={user?.data?.defaultAgency} />
            </ErrorBoundary>
        </div>
    );
}

export default Citation;