
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { isEmptyOrNull } from '../../utils/utils'
import Button from '@mui/material/Button';
import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { GetCountyExtentsData, GetCityExtentsData, UserDefaultLocationUpdate } from '../../store/UserSlice';
import "./UserDefaultLocationSettings.css";
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { getUserDefaultSettings } from "../../../auth/store/userSlice";
import { Controller, useForm } from 'react-hook-form';
import CommonAutoComplete, { handleKeyDown } from '../CommonAutoComplete/CommonAutoComplete';

const schema = yup.object().shape({
    defaultlocationtype: yup.string().required('Please select location type.'),
});

const defaultValues = {
    defaultlocationtype: '',
    city: '',
    county: ''
}

function UserDefaultLocationSetting(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const [isFormValid, setIsFormValid] = useState(false);
    const [success, setSuccess] = React.useState(false);

    const user = useSelector(({ auth }) => auth.user);
    const register = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.user);
    const defaultlocation = useSelector(({ auth }) => auth.user.defaultlocation);
    const [defaultLocationValue, setdefaultLocationValue] = React.useState('CITY');

    const [cityValue, setCityValue] = React.useState(null);
    const [countyValue, setCountyValue] = React.useState(null);

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        defaultValues,
        resolver: yupResolver(schema),
    });

    useEffect(() => {
        let id = localStorage.getItem("userId");
        dispatch(getUserDefaultSettings(id));
    }, []);

    const { isValid, dirtyFields, errors } = formState;

    useEffect(() => {
        dispatch(GetCountyExtentsData());
        dispatch(GetCityExtentsData());
        setSelectedDefaultValue();
    }, []);

    function setSelectedDefaultValue() {
        if (!isEmptyOrNull(defaultlocation.defaultLocation)) {
            setdefaultLocationValue(defaultlocation.defaultLocationType)
            if (defaultlocation.defaultLocationType === "CITY") {
                const defaultLocationCityObj = register && register.cityData && register.cityData.find(x => x.CITYNAME === defaultlocation.defaultLocation);
                setCityValue(defaultLocationCityObj);
            } else {
                const defaultLocationCountyObj = register && register.countyData && register.countyData.find(x => x.COUNTY === defaultlocation.defaultLocation)
                setCountyValue(defaultLocationCountyObj);
            }
        }
    }

    const handleDefaultLocationTypeChange = (event) => {
        setdefaultLocationValue(event.target.value);
        setValue('defaultlocationtype', event.target.value);
        setCountyValue(null);
        setCityValue(null);
    };

    const handleCityChange = (event, newValue) => {
        setCityValue(newValue);
        setCountyValue(null);
    };

    const handleCountyChange = (event, newValue) => {
        setCountyValue(newValue);
        setCityValue(null);
    };

    const onSDefaultLocationSubmit = (model) => {
        if (!cityValue && !countyValue) {
            ShowErroMessage("Please choose a location to continue.");
        }
        else {
            dispatch(UserDefaultLocationUpdate({
                _id: isEmptyOrNull(props.user._id) ? props.user.id : props.user._id,
                defaultLocation: !cityValue ? countyValue?.COUNTY : cityValue?.CITYNAME,
                defaultLocationType: model.defaultlocationtype
            }));
        }

    };

    function ShowErroMessage(message) {
        dispatch(showMessage({
            message: message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
        }));
    }

    return <>
        <form key={1} className="flex flex-col justify-center w-full" onSubmit={handleSubmit(onSDefaultLocationSubmit)}>

            <div style={{ paddingLeft: '10px' }}>
                <FormControl component="fieldset">
                    <FormLabel component="legend">{t("defaultLocationType")}</FormLabel>
                    <RadioGroup
                        row aria-label="gender"
                        name="defaultlocationtype"
                        value={defaultLocationValue}
                        onChange={handleDefaultLocationTypeChange}
                    >
                        <FormControlLabel value="CITY" control={<Radio />} label={t("city")} />
                        <FormControlLabel value="COUNTY" control={<Radio />} label={t("county")} />
                    </RadioGroup>
                </FormControl>

                <FormLabel component="legend">{t("defaultLocation")} </FormLabel>
            </div>
            {defaultLocationValue === "CITY" ?
                <FormControl sx={{ m: 1, minWidth: 120 }}>
                    <CommonAutoComplete
                        parentCallback={handleCityChange}
                        options={register.cityData || []}
                        value={cityValue}
                        fieldName={t('selectLocation')}
                        optionLabel={"CITYNAME"}
                        onKeyDown={handleKeyDown}
                    />
                </FormControl>
                :
                <FormControl sx={{ m: 1, minWidth: 120 }}>
                    <CommonAutoComplete
                        parentCallback={handleCountyChange}
                        options={register.countyData || []}
                        value={countyValue}
                        fieldName={t('selectLocation')}
                        optionLabel={"COUNTY"}
                        onKeyDown={handleKeyDown}
                    />
                </FormControl>
            }

            <div>
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    className="normal-case m-16"
                    aria-label="UPDATE"
                    value="legacy">
                    {t("update")}
                </Button>
            </div>
        </form>
    </>
}


export default UserDefaultLocationSetting;