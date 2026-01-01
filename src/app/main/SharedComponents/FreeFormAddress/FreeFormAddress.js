import { Button, Grid, TextField } from "@mui/material";
import { Box } from "@mui/system";
import { ErrorBoundary } from "react-error-boundary";
import { Controller, useForm } from "react-hook-form";
import ErrorPage from '../ErrorPage/ErrorPage';
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { SaveAddressForCall } from '../../store/dispatchCallSlice';
import React, { useEffect, useRef, useState } from "react";
import CommonAddressReactAutoComplete from '../CommonAddressReactAutoComplete/CommonAddressReactAutoComplete';

const defaultValues = {
    address: '',
    city: '',
    state: '',
    zip: '',
};

function FreeFormAddress(props) {
    const { t } = useTranslation('languageConfig');
    const dispatch = useDispatch();
    const addressformRef = useRef(null);

    const [selectedItem, setSelectedItem] = React.useState(null);

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        defaultValues
    });

    const onAddressSubmit = (model) => {
        let address = {
            "CallID": props.selectedCall.callID,
            "CallAddress":
            {
                "AddressType": 0,
                "Style": selectedItem !== null ? 0 : 3,
                "streetNumber": "",
                "dir": "",
                "streetName": "",
                "city": model.city,
                "state": model.state,
                "zipCode": model.zip,
                "intersection": model.address,
                "locationID": 0,
                "apartmentNum": "",
                "streetType": "",
                "postDir": "",
                "apt": 0,
                "zipExt": "",
                "addressID": 0,
                "latitude": 0.0,
                "longitude": 0.0,
                "createByID": 0,
                "dateCreated": ""
            }
        }
        dispatch(SaveAddressForCall(props.selectedCall.callID, address));
        clearAll();
    };

    const clearAll = () => {
        setSelectedItem(null);
        setValue("address", "");
        setValue("city", "");
        setValue("state", "");
        setValue("zip", "");
    };

    const handleOnSelect = (data) => {
        setSelectedItem(data);
        setValue("address", data.StNam_Full);
        setValue("city", data.Post_Comm);
        setValue("state", data.State);
        setValue("zip", data.Post_Code);
    };

    const handleOnClear = () => {
        clearAll();
    };

    return (
        <form ref={addressformRef}
            id="traffic-stop-address-form"
            onSubmit={handleSubmit(onAddressSubmit)}
            autoSave={false}
            autoComplete="off"
        >
            <Box sx={{
                paddingBottom: '50px', marginTop: '10px',
                paddingLeft: '20px', paddingRight: '20px', paddingTop: '10px'
            }}>
                <Grid container spacing={1}>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                        <ErrorBoundary
                            FallbackComponent={(props) => <ErrorPage {...props} componentName="CommonAddressReactAutoComplete" />} onReset={() => { }}>
                            <CommonAddressReactAutoComplete
                                onSelect={handleOnSelect}
                                handleClear={handleOnClear}
                            />
                        </ErrorBoundary>
                    </Grid>
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                        <Controller
                            name="address"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>
                    <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
                        <Controller
                            name="city"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("city")}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>
                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                        <Controller
                            name="state"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("state")}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>
                    <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                        <Controller
                            name="zip"
                            rules={{
                                maxLength: {
                                    value: 5,
                                    message: "Zip code must not exceed 5 digits"
                                }
                            }}
                            control={control}
                            render={({ field, fieldState: { error } }) => (
                                <>
                                    <TextField
                                        {...field}
                                        className="w-full"
                                        type="text"
                                        label={t("zip")}
                                        variant="outlined"
                                        error={!!error} // Show error styling if validation fails
                                        helperText={error ? error.message : null} // Display the error message
                                    />
                                </>
                            )}
                        />
                    </Grid>
                </Grid>
                <div className="float-right">
                    <Button
                        onClick={handleSubmit(onAddressSubmit)}
                        color="secondary"
                        className="m-4 dialogButtonCls"
                        type="submit"
                        autoFocus
                        variant="contained"
                    >
                        {t('save')}
                    </Button>
                </div>
            </Box>
        </form>
    );
}

export default FreeFormAddress;