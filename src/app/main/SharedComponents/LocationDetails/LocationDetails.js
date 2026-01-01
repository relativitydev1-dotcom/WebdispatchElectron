import React, {
    forwardRef,
    useRef,
    useImperativeHandle,
    useEffect,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { Controller, useForm } from "react-hook-form";
import { Backdrop, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import Grid from "@mui/material/Grid";

import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "../ErrorPage/ErrorPage";
import FuseLoading from "@fuse/core/FuseLoading";
import { makeStyles } from "@mui/styles";
import SelectDropDown from "../SelectDropDownControl/SelectDropDown";
const axios = require('axios');
import { ReactSearchAutocomplete } from 'react-search-autocomplete';
import { decrypt } from "src/app/security";

const useStyles = makeStyles((theme) => ({
    backdrop: { zIndex: theme.zIndex.drawer + 1, color: '#fff', },
}));

const defaultValues = {
    Number: '',
    Apt: '',
    Zip: '',
    City: '',
};

function LocationDetails(props) {
    const classes = useStyles();
    const dispatch = useDispatch();
    const [dir, setDir] = React.useState("");
    const [type, setType] = React.useState("");
    const [postDir, setPostDir] = React.useState("");
    const [state, setState] = React.useState("");
    const [searchData, setSearchData] = React.useState([]);
    const { t } = useTranslation('languageConfig');

    const { control, setValue, formState, handleSubmit, reset, trigger, setError } = useForm({
        mode: 'onChange',
        defaultValues

    });
    const handleChangeDir = (value) => { setDir(value) }
    const handleChangeType = (value) => { setType(value) }
    const handleChangePostDir = (value) => { setPostDir(value) }
    const handleChangeState = (value) => { setState(value) }
    const AddressTypeData = [
        { id: 0, type: "Home" },
        { id: 1, type: "Work" },
        { id: 8, type: "Dispatch Arrest Location" },
    ]

    const getDataFromApi = async (search) => {
        const data = await axios.get(`admin/api/personMaster/getAddressDetails/${search}`, {

        })
        let finalData = await JSON.parse(decrypt(data.data));
        let searchingdata = await finalData.map(obj => {
            return { ...obj, ["FullAddress"]: getOptionLabelString(obj) };
        });
        setSearchData(searchingdata);
    }

    const handleOnSearch = async (value) => {
        if (value !== "") {
            const data = await getDataFromApi(value)
        }
    };

    const getChildDataChange = (data) => {
        setDir(data.St_PreDir)
        setType(data.St_PosTyp)
        setPostDir(data.St_PosDir)
        setState(data.State)
        setValue("Number", data.Add_Number);
        setValue("Apt", data.Building);
        setValue("Zip", data.Zip_Code);
        setValue("City", data.Post_City);
    }

    const handleOnHover = (result) => {
    };

    const handleOnSelect = (item) => {
        getChildDataChange(item);
    };

    const handleOnFocus = () => {
    };

    const handleOnClear = () => {
        dispatch(setSearchData([]))
    };

    const getOptionLabelString = (option) => {
        let stringvalue = `${option.StNam_Full !== undefined ? option.StNam_Full : ""}, ${option.Add_Number !== undefined ? option.Add_Number : ""}, ${option.State !== undefined ? option.State : ""}, ${option.County !== undefined ? option.County : ""}, ${option.Nbrhd_Comm !== undefined ? option.Nbrhd_Comm : ""}, ${option.Zip_Code !== undefined ? option.Zip_Code : ""}, ${option.St_PosTyp !== undefined ? option.St_PosTyp : ""}, ${option.Post_City !== undefined ? option.Post_City : ""}`
        return stringvalue;
    }

    return (
        <div>
            <form>
                <Grid container spacing={1} className="mb-4 mt-4">
                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="ReactSearchAutocomplete" />} onReset={() => { }}>
                            <ReactSearchAutocomplete
                                items={searchData}
                                fuseOptions={{ keys: ["FullAddress"] }} // Search on both fields
                                resultStringKeyName="FullAddress" // String to display in the results
                                onSearch={handleOnSearch}
                                onHover={handleOnHover}
                                onSelect={handleOnSelect}
                                onFocus={handleOnFocus}
                                onClear={handleOnClear}
                                showIcon={false}
                                placeholder="Place name"
                                showNoResultsText="Gathering Results"
                                maxResults={10}
                                autoFocus={true}
                                styling={{
                                    // height: "50px",
                                    border: "1px solid #ccc",
                                    borderRadius: "4px",
                                    backgroundColor: "white",
                                    boxShadow: "none",
                                    hoverBackgroundColor: "lightgreen",
                                    color: "grey",
                                    fontSize: "15px",
                                    //fontFamily: "Courier",
                                    iconColor: "grey",
                                    lineColor: "grey",
                                    placeholderColor: "grey",
                                    clearIconMargin: "3px 8px 0 0",
                                    zIndex: 4,

                                }}
                            />
                        </ErrorBoundary>
                    </Grid>
                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                        <Controller
                            name="Number"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("number")}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Dir" />} onReset={() => { }}>
                            <SelectDropDown
                                value="Dir"
                                label="name"
                                inputLable={t("dir")}
                                data={[]}
                                parentHandleChange={handleChangeDir}
                                defaultValue={dir}
                            />
                        </ErrorBoundary>
                    </Grid>

                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                        <Controller
                            name="Street"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("street")}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_Type" />} onReset={() => { }}>
                            <SelectDropDown
                                value="id"
                                label="type"
                                inputLable={t("type")}
                                data={AddressTypeData}
                                parentHandleChange={handleChangeType}
                                defaultValue={type}
                            />
                        </ErrorBoundary>
                    </Grid>

                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_PostDir" />} onReset={() => { }}>
                            <SelectDropDown
                                value="PostDir"
                                label="name"
                                inputLable={t("postDir")}
                                data={[]}
                                parentHandleChange={handleChangePostDir}
                                defaultValue={postDir}
                            />
                        </ErrorBoundary>

                    </Grid>

                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                        <Controller
                            name="Apt"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("apt")}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                        <Controller
                            name="Zip"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("zip")}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                        <Controller
                            name="Ext"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    className="w-full"
                                    type="text"
                                    label={t("ext")}
                                    variant="outlined"
                                />
                            )}
                        />
                    </Grid>

                    <Grid item xs={12} sm={3} md={3} lg={3} xl={3}>
                        <Controller
                            name="City"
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

                    <Grid item xs={12} sm={2} md={2} lg={2} xl={2}>
                        <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="SelectDropDown_State" />} onReset={() => { }}>
                            <SelectDropDown
                                value="State"
                                label="name"
                                inputLable={t("state")}
                                data={[]}
                                parentHandleChange={handleChangeState}
                                defaultValue={state}
                            />
                        </ErrorBoundary>
                    </Grid>
                </Grid>
            </form>
        </div>
    );
};

export default LocationDetails;

