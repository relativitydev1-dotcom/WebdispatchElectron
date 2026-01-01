import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import { submitMapZoomLevelUpdate } from '../../store/UserSlice';
import { isEmptyOrNull } from '../../utils/utils';
import Switch from '@mui/material/Switch';

function MapZoomLevel(props) {

    const user = useSelector(({ auth }) => auth.user);
    const dispatch = useDispatch();
    const { t } = useTranslation('languageConfig');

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

    const handleDarkMode = (event) => {
        props.handleDarkMode(event);
    };

    return (
        <div>
            <Card variant="outlined">
                <CardContent>
                    <Grid container style={{ width: "100%", flexDirection: "row-reverse" }}>
                        <Grid item xs={12} sm={2} md={2} lg={2.8} xl={2.5} style={{ padding: '0px' }}>
                            <Grid className="flex grid-cols-6">
                                <FormControl component="fieldset" >
                                    <FormLabel component="legend" className="text-14 dispatchzoomLevelLegend">
                                        {t("zoomlevel")}:
                                    </FormLabel>
                                    <RadioGroup
                                        className="dispatchzoomLevelCityCounty"
                                        //aria-label="Layout Style"
                                        row aria-label="gender"
                                        name="direction"
                                        value={isEmptyOrNull(props.cityCountyRadioValue) ? user.data.mapZoomLevel : props.cityCountyRadioValue}
                                        onChange={handleCityCounty}
                                    >
                                        <FormControlLabel key="CITY" value="CITY" control={<Radio />} label={t("city")} />
                                        <FormControlLabel key="COUNTY" value="COUNTY" control={<Radio />} label={t("county")} />
                                        <FormControlLabel key="UNITZOOM" value="UNITZOOM" control={<Radio />} label={t("unit")} />

                                        <FormControlLabel
                                            className="pl-4"
                                            control={<Switch
                                                checked={props.darkMode}
                                                onChange={handleDarkMode}
                                                name="checked"
                                                inputProps={{ 'aria-label': 'secondary checkbox' }}
                                            />}
                                            label={t('darkMode')}
                                            color='primary'
                                        />
                                    </RadioGroup>
                                </FormControl>
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </div>
    );
}

export default MapZoomLevel;