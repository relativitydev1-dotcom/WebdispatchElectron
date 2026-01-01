import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { Button, Grid } from '@mui/material';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../ErrorPage/ErrorPage';
import { isEmptyOrNull } from '../../utils/utils';
import { useDispatch, useSelector } from 'react-redux';
import NCICPersonSearchForm from '../../components/NcicPersonSearchForm/NcicPersonSearchForm';
import { Box } from '@mui/system';
import Loader from '../Loader/Loader';
import { GetNcicHistoryByCallId, setNcicDataByCallId, setNcicPersonTimer, setNCICTrafficStopSearch } from '../../store/personSlice';
import { AddTrafficPerson } from '../../store/dispatchCallSlice';

const fw_9 = {
    fontWeight: '900',
    fontSize: '14px',
    paddingBottom: "10px"
};

const fw_7 = {
    fontWeight: '500',
    fontSize: '13px'
};

const fw_8 = {
    fontWeight: '800',
    fontSize: '14px',
};

const AddNCICPerson = (props) => {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);
    const currentRPSUserDetails = JSON.parse(localStorage.getItem('RPSUserDetails'));

    const { control, handleSubmit } = useForm({
        mode: 'onChange',
    });

    const [personSearchData, setPersonSearchData] = React.useState(null);

    const selectedCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.selectedCall);
    const personLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.personLoader);
    const NCICTrafficStopSearchData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.NCICTrafficStopSearchData);
    const ncicPersonTimer = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicPersonTimer);
    const ncicDataByCallId = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.person.ncicDataByCallId);

    const handlePersonSearchDataCancel = () => {
        setPersonSearchData(null);
        dispatch(setNcicDataByCallId([]));
    }

    const handleClose = () => {
        setPersonSearchData(null);
        dispatch(setNCICTrafficStopSearch(null));
        props.handleClose();
    };

    useEffect(() => {
        if (ncicPersonTimer) {
            const timer = setTimeout(() => {
                if (NCICTrafficStopSearchData === null) {
                    props.handleTabChange(0);
                }
                dispatch(setNcicPersonTimer(false)); // Stop the timer in both cases
            }, 10000); // Wait for 10 seconds

            // Cleanup the timer if the component unmounts or ncicPersonTimer changes
            if (NCICTrafficStopSearchData !== null) {
                return () => clearTimeout(timer);
            }
        }
    }, [ncicPersonTimer, NCICTrafficStopSearchData, dispatch]);

    useEffect(() => {
        dispatch(GetNcicHistoryByCallId(selectedCall.callID, user.data.defaultAgency));
    }, []);

    useEffect(() => {
        if (ncicDataByCallId !== undefined && ncicDataByCallId !== null && ncicDataByCallId.length > 0) {
            const searchedData = ncicDataByCallId.filter((x) => x.searchType === "PersonSearchByName" || x.searchType === "PersonSearchByDL");
            if (searchedData.length > 0) {
                if (searchedData[0].parsedResponse !== undefined) {
                    setPersonSearchData(searchedData[0].parsedResponse);
                }
            }
        }
    }, [ncicDataByCallId])

    useEffect(() => {
        setPersonSearchData(null);
        if (NCICTrafficStopSearchData !== null) {
            if (NCICTrafficStopSearchData.parsedResponse !== undefined) {
                switch (NCICTrafficStopSearchData.searchType) {
                    case 'PersonSearchByName':
                        setPersonSearchData(NCICTrafficStopSearchData.parsedResponse);
                    case 'PersonSearchByDL':
                        setPersonSearchData(NCICTrafficStopSearchData.parsedResponse);
                        break;
                    default:
                        break;
                }
            }
        }
    }, [NCICTrafficStopSearchData]);

    function parseAddress(address) {
        // Remove extra spaces
        address = address.trim().replace(/\s+/g, ' ');

        // Regular expression to match the address components
        const addressPattern = /^(\d+)\s+(.*?)\s+(\w+)\s+(\w+)\s+(\w{2})\s+(\d{5})(?:-\d{4})?$/;

        // Match the address against the pattern
        const match = address.match(addressPattern);

        if (match) {
            const [, streetNumber, streetName, city, county, state, zip] = match;
            return {
                streetNumber,
                streetName,
                city,
                county,
                state,
                zip
            };
        } else {
            return null;
        }
    };

    function extractVehicleFields(data) {
        const result = {};
        const addedAbbs = new Set();

        data.forEach((item) => {
            if (item) {
                if (item.persons && item.persons.length > 0) {
                    item.persons.forEach((person) => {
                        if (person.fields) {
                            person.fields.forEach((field) => {
                                if (field.value != null && !addedAbbs.has(field.abb)) {
                                    result[field.abb] = field.value;
                                    addedAbbs.add(field.abb);
                                }
                            });
                        }
                    });
                }
            }
        });
        return result;
    }

    const onSubmit = async (model) => {
        if (selectedCall.callID !== undefined) {
            let data;
            if (Array.isArray(personSearchData) && personSearchData.length > 0) {
                const person = extractVehicleFields(personSearchData);
                let address;
                if (person.ADD) {
                    address = await parseAddress(person.ADD);
                }
                if (person) {
                    data = {
                        "callID": selectedCall.callID,
                        "callArrestID": 0,
                        "arrestID": 0,
                        "arrestType": 0,
                        "arrestDateTime": new Date(),
                        "arrestingOfficerID": 0,
                        "locationTypeID": 25,
                        "zoneID": 0,
                        "warrantNumber": "",
                        "arrestNotes": "",
                        "associationTypeID": 0,
                        "arrested": 0,
                        "ArrestAddress":
                        {
                            "addressType": 0,
                            "streetNumber": "",
                            "dir": "",
                            "streetName": "",
                            "city": "",
                            "state": "",
                            "zipCode": 0,
                            "intersection": "",
                            "locationID": 0,
                            "apartmentNum": "",
                            "streetType": "",
                            "style": 0,
                            "postDir": "",
                            "apt": "",
                            "zipExt": "",
                            "addressID": 0,
                            "latitude": 0.0,
                            "longitude": 0.0,
                            "createByID": 1,
                            "dateCreated": ""
                        },
                        "individualDetails":
                        {
                            "indivID": 0,
                            "ssn": "",
                            "title": "",
                            "fName": person.FIRST_NAME ?? "",
                            "mName": person.MIDDLE_NAME ?? "",
                            "lName": person.LAST_NAME ?? person.NAM,
                            "suffix": "",
                            "aliases": "",
                            "dlNumber": "",
                            "dlState": "",
                            "birthCity": "",
                            "birthState": "",
                            "maritalStatus": 0,
                            "natTypeID": 0,
                            "immigDocTypeID": 0,
                            "immigDocNum": "",
                            "legalAlien": "",
                            "usCitizen": "",
                            "ageType": 5,
                            "dob": person.DOB,
                            "ageFrom": 0,
                            "ageTo": 0,
                            "race": person.RACE ?? person.RAC,
                            "sex": person.SEX,
                            "ethnicity": "",
                            "residentStatus": "",
                            "Email": "",
                            "IndivAddress":
                            {
                                "addressType": 0,
                                "streetNumber": isEmptyOrNull(address) ? "" : address.streetNumber,
                                "dir": "",
                                "streetName": person.ADDRESS ?? isEmptyOrNull(address) ? "" : address.streetNumber,
                                "city": isEmptyOrNull(address) ? "" : address.city,
                                "state": isEmptyOrNull(address) ? "" : address.state,
                                "zipCode": isEmptyOrNull(address) ? "" : address.zip,
                                "intersection": "",
                                "locationID": 0,
                                "apartmentNum": "",
                                "streetType": "",
                                "style": 0,
                                "postDir": "",
                                "apt": 0,
                                "zipExt": "",
                                "addressID": 0,
                                "latitude": 0.0,
                                "longitude": 0.0,
                                "createByID": 1,
                                "dateCreated": ""
                            },
                            "phoneNumbers":
                                [
                                    {
                                        "phoneID": 0,
                                        "indivID": 0,
                                        "phoneType": 1,
                                        "phoneNumber": "",
                                        "ext": ""
                                    }
                                ]
                        }
                    }
                }
            }
            dispatch(AddTrafficPerson(data));
        }
        handleClose();
    };

    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={personLoader} />
            <form >
                <Box style={{ height: "500px", overflowY: "auto" }}
                    sx={{
                        border: '1px solid lightgrey',
                        borderTop: 0,
                        borderRadius: '2px',
                        paddingBottom: '0px',
                        paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px'
                    }}
                >
                    {personSearchData === null &&
                        <ErrorBoundary
                            FallbackComponent={(props) => <ErrorPage {...props} componentName="NCICPersonSearchForm" />} onReset={() => { }}>
                            <NCICPersonSearchForm callId={selectedCall.callID} incidentId={""} handleCancel={handlePersonSearchDataCancel}></NCICPersonSearchForm>
                        </ErrorBoundary>
                    }
                    {personSearchData !== null &&
                        <>
                            {personSearchData?.map((response, index) => (
                                <>
                                    {response !== null &&
                                        <>
                                            {/* Person Parsing UI */}
                                            {response.persons !== undefined && response.persons.length > 0 &&
                                                <Box component="fieldset" style={{ height: "400px", overflowY: "auto" }}
                                                    sx={{
                                                        border: "1px solid #ccc",
                                                        borderRadius: "8px",
                                                        padding: "16px",
                                                        boxSizing: "border-box",
                                                    }} >
                                                    <legend style={{ padding: '0 10px', fontSize: '1.3rem' }}>{t("parsedResponse")}</legend>
                                                    <div style={{ paddingBottom: "10px", overflow: "auto" }}>
                                                        {response.persons.map((item, index) => (
                                                            <>
                                                                <label style={fw_9}>{item.type} :</label>
                                                                <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                                                                    {item.fields.map((x, index) => (
                                                                        <Grid item xs={6} style={fw_8} key={index}>
                                                                            {x.title}: <span style={fw_7}>{x.value}</span>
                                                                        </Grid>
                                                                    ))}
                                                                </Grid>
                                                                <br />
                                                            </>
                                                        ))}
                                                    </div>
                                                </Box>
                                            }
                                            <br />
                                        </>
                                    }
                                </>
                            ))}
                        </>
                    }
                </Box>
                {personSearchData !== null &&
                    <Grid container spacing={1} className="mb-4">
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="float-right mt-4 ">
                            <div className="float-right">
                                <Button
                                    onClick={handleSubmit(onSubmit)}
                                    color="secondary"
                                    className="m-4"
                                    autoFocus
                                    variant="contained"
                                >
                                    {t('save')}
                                </Button>
                                <Button
                                    onClick={handlePersonSearchDataCancel}
                                    className="m-4"
                                    color="primary"
                                    variant="contained"
                                >
                                    {t('cancel')}
                                </Button>
                            </div>
                        </Grid>
                    </Grid>
                }
            </form>
        </div>
    )
}

export default AddNCICPerson;