import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import { submitMapZoomLevelUpdate } from '../../store/UserSlice';
import './ZoomLevelComponent.css';
import { Typography } from '@mui/material';

function ZoomLevelComponent(props) {
    const user = useSelector(({ auth }) => auth.user);
    const dispatch = useDispatch();

    const handleCityCounty = (event) => {
        const data = {
            _id: user.data.id,
            mapZoomLevel: event.target.value
        };
        if (event.target.value !== "UNITZOOM") {
            dispatch(submitMapZoomLevelUpdate(data));
        }
        props.passChildCityCountyDataData(event.target.value);
    };

    const { t } = useTranslation('languageConfig');

    return <div>
        <Grid container style={{ width: "100%" }}>
            <Grid item xs={12} sm={12} md={12} lg={12} xl={12} style={{ padding: '0px' }}>
                <FormControl component="fieldset" >
                    <FormLabel component="legend"
                        className={window.innerWidth < 1612
                            ? "dispatchzoomLevelLegend1366"
                            : "dispatchzoomLevelLegend"}>
                        {t("zoomlevel")}:
                    </FormLabel>
                    <RadioGroup
                        className="dispatchzoomLevelCityCounty"
                        row aria-label="gender"
                        name="direction"
                        value={props.cityCountyRadioValue}
                        onChange={handleCityCounty}
                    >
                        <FormControlLabel key="CITY"
                            value="CITY" control={<Radio />}
                            label={<Typography style={window.innerWidth < 1612 ? { fontSize: "12px" } : { fontSize: "14px" }}
                            >{t("city")}</Typography>}
                        />
                        <FormControlLabel key="COUNTY" value="COUNTY" control={<Radio />}
                            label={<Typography style={window.innerWidth < 1612 ? { fontSize: "12px" } : { fontSize: "14px" }}
                            >{t("county")}</Typography>}
                        />
                        <FormControlLabel key="UNITZOOM" value="UNITZOOM" control={<Radio />}
                            label={<Typography style={window.innerWidth < 1612 ? { fontSize: "12px" } : { fontSize: "14px" }}
                            >{t("unit")}</Typography>}
                        />
                    </RadioGroup>
                </FormControl>
            </Grid>
        </Grid>
    </div>
}

export default ZoomLevelComponent;