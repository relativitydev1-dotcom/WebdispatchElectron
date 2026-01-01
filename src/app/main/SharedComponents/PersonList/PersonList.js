import { useTranslation } from 'react-i18next';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import 'leaflet/dist/leaflet.css';
import { useDispatch, useSelector } from 'react-redux';
import { useRef } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../ErrorPage/ErrorPage';
import PersonAlerts from '../../Dailog/PersonAlerts';
import { Tooltip } from '@mui/material';
import { Info } from '@mui/icons-material';
import { GetPersonAlerts } from '../../store/personSlice';

const fw_80 = {
    fontWeight: '700',
    fontSize: '17px'
}

const fw_1 = {
    fontWeight: '600',
    fontSize: '15px'
}

function PersonList(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const user = useSelector(({ auth }) => auth.user);
    const personAlertsRef = useRef(null);

    const handleInfo = () => {
        const fullName = props.value.personName || "";
        const [lastName = "", firstName = ""] = fullName.split(",").map(s => s.trim());

        const sexMap = {
            Male: "M",
            Female: "F",
        };

        const payload = {
            firstname: firstName,
            middlename: props.value.mName || "", // if available
            lastname: lastName,
            dob: props.value.dob || "",
            sex: sexMap[props.value.sex] || "U",
            dlNumber: props.value.dlNumber || "",
            dlState: props.value.dlState || "",
            ssn: props.value.ssn || "",
        };

        dispatch(GetPersonAlerts(payload));
        personAlertsRef.current.openPersonAlerts();
    };

    return <div>
        <Card variant="outlined" style={{ cursor: 'pointer', margin: '1px' }}>
            <CardContent>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Grid container spacing={1} style={{ fontSize: '1.15rem' }}>
                        <Grid item xs={6} style={fw_1}>
                            <span >{props.value.association} </span>
                        </Grid>
                        <Grid item xs={6} style={fw_1}>
                            <span style={fw_80}>{props.value.personName} </span>
                        </Grid>

                        <Grid item xs={6} style={fw_1}>
                            {t('callPersonRightSideDobLbl')}:
                            {props.value.dob !== ""
                                ? (
                                    <span style={fw_80}>
                                        {new Date(props.value.dob).toLocaleDateString()}
                                    </span>
                                )
                                : <span style={fw_80}>{props.value.dob} </span>
                            }
                        </Grid>
                        <Grid item xs={6} style={fw_1}>
                            {t('callPersonRightSideGenderLbl')}: <span style={fw_80}>{props.value.sex} </span>
                        </Grid>
                        <Grid item xs={6} style={fw_1}>
                            {t('callPersonRightSideRaceLbl')}: <span style={fw_80}>{props.value.race} </span>
                        </Grid>
                        <Grid item xs={6} style={fw_1}>
                            {t('callPersonRightSideArrestedLbl')}: <span style={fw_80}>{props.value.arrested} </span>
                        </Grid>
                    </Grid>

                    {/* Info icon on the right */}
                    {user?.showPersonAlert &&
                        <Tooltip title="More Info">
                            <Info onClick={handleInfo} size={18} style={{ marginLeft: 8, cursor: 'pointer' }} />
                        </Tooltip>
                    }
                </div>
            </CardContent>
        </Card>
        <ErrorBoundary
            FallbackComponent={(props) => <ErrorPage {...props} componentName="AddNcicToken" />} onReset={() => { }}>
            <PersonAlerts ref={personAlertsRef} />
        </ErrorBoundary>
    </div>
}

export default PersonList;

