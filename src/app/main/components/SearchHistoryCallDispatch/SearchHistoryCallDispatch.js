import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { getSearchHistoryCallData, setAllMapView, updateSelectedCall } from '../../store/dispatchCallSlice';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
// import DatePicker from '@mui/lab/DatePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Controller, useForm } from 'react-hook-form';
import "./SearchHistoryCallDispatch.css";
import { makeStyles } from '@mui/styles';

const inputStyle = {
    padding: '5px',
    border: '1px solid lightgray',
    borderRadius: '1px',
    cursor: 'pointer'
}

const useStyles = makeStyles((theme) => ({
    title: {
        fontSize: 20,
        fontStyle: 'bold',
        textAlign: 'center',
    }
}));

let selectedCallId = [];

function SearchHistoryCall(props) {
    const classes = useStyles(props);
    const { t } = useTranslation('languageConfig');
    const formRef = useRef(null);
    const dispatch = useDispatch();

    var fromDate = new Date();
    fromDate = fromDate.setDate(fromDate.getDate() - 1);

    if (localStorage.getItem("fromDate") === null) {
        localStorage.setItem("fromDate", new Date(fromDate).toString());
    }

    if (localStorage.getItem("toDate") === null) {
        localStorage.setItem("toDate", new Date().toString());
    }

    const [selectedFromDate, setSelectedFromDate] = useState(new Date(localStorage.getItem("fromDate")));
    const [selectedToDate, setSelectedToDate] = useState(new Date(localStorage.getItem("toDate")));

    const handleFromDateChange = (date) => {
        setSelectedFromDate(new Date(date));
    };

    const handleToDateChange = (date) => {
        setSelectedToDate(new Date(date));
    };

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
    });

    const { isValid, dirtyFields, errors } = formState;

    function onSubmit(model) {
        var data = {
            startDate: selectedFromDate.toISOString(),
            endDate: selectedToDate.toISOString(),
            callType: model.callType,
            address: model.address,
            unitName: model.unitName,
            officerName: model.officerName
        }
        localStorage.setItem("fromDate", new Date(selectedFromDate).toString());
        localStorage.setItem("toDate", new Date(selectedToDate).toString());
        dispatch(getSearchHistoryCallData(data));
        dispatch(setAllMapView());
        props.clickSearchData();
        props.setSearchCall(false);
    }

    return <div>
        <Card variant="outlined" style={{ cursor: 'pointer' }}>
            <CardContent>
                <Typography className={classes.title} variant="h3">
                    {t('callHistorySearch')}
                </Typography>
                <form
                    ref={formRef}
                    //</CardContent>onValidSubmit={handleSubmit}
                    onSubmit={handleSubmit(onSubmit)}>
                    <Grid container spacing={1}>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-1" style={{ textAlign: 'left' }}>
                            <DatePicker
                                disableFuture
                                label={t('from')}
                                id="date-picker-inline"
                                openTo="day"
                                views={['month', 'day', 'year']}
                                value={selectedFromDate}
                                onChange={handleFromDateChange}
                                renderInput={(params) => <TextField {...params} />}
                                ampm={false}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-1" style={{ textAlign: 'left' }}>
                            <DatePicker
                                disableFuture
                                variant="inline"
                                id="date-picker-inline"
                                label={t('to')}
                                openTo="day"
                                views={['month', 'day', 'year']}
                                value={selectedToDate}
                                onChange={handleToDateChange}
                                renderInput={(params) => <TextField {...params} />}
                                ampm={false}
                                fullWidth
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-1">
                            <Controller
                                name="callType"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t('callType')}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-1">
                            <Controller
                                name="address"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t('address')}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-1">
                            <Controller
                                name="unitName"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t('unitName')}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="mb-1">
                            <Controller
                                name="officerName"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t('officerName')}
                                        variant="outlined"
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={6} sm={6} md={6} lg={6} xl={6}>
                            <Button type="submit" onClick={() => props.passChildData()} autoFocus color="primary" variant="contained">
                                {t('cancel')}
                            </Button>
                        </Grid>
                        <Grid item xs={6} sm={6} md={6} lg={6} xl={6}>
                            <Button type="submit" color="primary" autoFocus variant="contained" >
                                {t('search')}
                            </Button>
                        </Grid>
                    </Grid>
                </form>
            </CardContent>
        </Card>
    </div>
}

export default SearchHistoryCall;