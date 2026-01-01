import React, { forwardRef, useRef, useImperativeHandle, useEffect, } from "react";
import { useDispatch } from "react-redux";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { checkValueEmptyOrNull, formatViolationSearchData, isEmptyOrNull } from "src/app/main/utils/utils";
import Grid from "@mui/material/Grid";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { Controller, useForm } from "react-hook-form";
import { Checkbox, TextField } from "@mui/material";
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import { ReactSearchAutocomplete } from "react-search-autocomplete";
import { decrypt } from "src/app/security";
import axios from "axios";
import Cookies from "js-cookie";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";
import CommonAutocomplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import { isMultipleNIBRS } from "src/app/main/utils/nibrs-utils";
import CircularProgressLoader from "src/app/main/SharedComponents/CircularProgressLoader/CircularProgressLoader";
import { createCitationViolation, updateCitationViolation } from "../../../../store/citationViolationSlice";

const misdFelonyOptions = [{ id: 1, name: "Felony" }, { id: 2, name: "Misdemeanor" }, { id: 3, name: "Other" }];
const AttemptCompleteOption = [{ id: 1, name: "Attempted" }, { id: 2, name: "Completed" }];

const AddCitationVioaltion = forwardRef((props, ref) => {
    const selectedCitationCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.citation.selectedCitationCall);
    const isloadingvalue = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.violationCitation.isloading);
    const agencyState = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.agencyState);
    const violationMappingJson = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.incident.violationMappingJson);
    const navbarTheme = useSelector(selectNavbarTheme);

    const dispatch = useDispatch();
    const { t } = useTranslation("languageConfig");
    const { control, setValue, formState, handleSubmit, reset, trigger, setError, } = useForm({
        mode: "onChange",
    });

    const [loading, setLoading] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    const [misdOrFelony, setMisdOrFelony] = React.useState(null);
    const [attemptedOrCompleted, setAttemptedOrCompleted] = React.useState(null);
    const [dialogtitle, setDialogTitle] = React.useState("");
    const [items, setItems] = React.useState([]);
    const [nibrsData, setNibrsData] = React.useState([]);
    const [nibrsSelected, setNibrsSelected] = React.useState(null);
    const [selectedItem, setSelectedItem] = React.useState(null);
    const [editData, setEditData] = React.useState(null);
    const [buttonType, setButtonType] = React.useState("Save");
    const [uniqueID, setUniqueID] = React.useState(null);
    const [violationIdValue, setViolationIdValue] = React.useState("");

    useEffect(() => {
        setLoading(isloadingvalue)
    }, [isloadingvalue]);

    const handleClickOpen1 = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        ClearAll();
    };

    const formRef = useRef(null);
    const inputRef = useRef(null);
    const attemptCompleteRef = useRef(null);

    useImperativeHandle(ref, () => ({
        handleClickOpen(dialogtitle, data, type) {
            setEditData(data);
            setDialogTitle(dialogtitle);
            setButtonType(type);
            handleClickOpen1();
        },
    }));

    useEffect(() => {
        if (editData != null || editData != undefined) {
            setUniqueID(editData.violationKey);
            setViolationIdValue(editData.violationId);
            setValue("Counts", editData.count);
            setValue("nibrs", editData.nibrs);
            setValue("nibrsTitle", editData.nibrsTitle);
            setValue("nibrsDescription", editData.nibrsDescription);
            const value = AttemptCompleteOption.find(x => x.name === editData.attemtedOrCompleted);
            setAttemptedOrCompleted(value);
            const misdFelonyObj = misdFelonyOptions.find(x => x.name === editData.misdOrFelony)
            setMisdOrFelony(misdFelonyObj);
            setSelectedItem(editData.extraData);
            if (editData.extraData !== undefined && editData.extraData !== null) {
                const data = formatViolationSearchData(editData.extraData, violationMappingJson)
                if (data.length > 0) {
                    setNibrsSelected(data[0].nibrs)
                }
            }
        }
    }, [editData]);

    const onChangemisdOrFelony = (event, newValue) => {
        setMisdOrFelony(newValue);
    };

    const onChangeAttemptedOrCompleted = (event, newValue) => {
        setAttemptedOrCompleted(newValue);
    };

    const ClearAll = () => {
        setSelectedItem(null);
        setValue("Counts", "1");
        setMisdOrFelony(null);
        setAttemptedOrCompleted(null);
        setItems([]);
        setNibrsData([]);
        setNibrsSelected(null);
    };

    const ShowErrorMessage = (message) => {
        dispatch(showMessage({
            message: message,
            autoHideDuration: 2000,
            anchorOrigin: { vertical: 'top', horizontal: 'center' }, variant: 'warning'
        }));
    };

    const onSubmit = (model) => {
        const uniqueId = uniqueID ?? Date.now().toString(36) + Math.random().toString(36).substring(2);
        const nibrsCode = nibrsData?.length === 1 ? nibrsData[0].code : nibrsSelected;
        const selectednibrs = nibrsData?.find((x) => x.code === nibrsCode);

        const violationData = {
            violationId: violationIdValue,
            violationKey: uniqueId,
            citationId: selectedCitationCall._id,
            attemtedOrCompleted: isEmptyOrNull(attemptedOrCompleted) ? null : attemptedOrCompleted?.name,
            count: checkValueEmptyOrNull(model.Counts),
            misdOrFelony: isEmptyOrNull(misdOrFelony) ? null : misdOrFelony?.name,
            code: props.code,
            extraData: { ...selectedItem },
            nibrs: buttonType === "Update" ? model.nibrs : selectednibrs?.code || "",
            nibrsTitle: buttonType === "Update" ? model.nibrsTitle : selectednibrs?.title || "",
            nibrsDescription: buttonType === "Update" ? model.nibrsDescription : selectednibrs?.description || "",
        }

        if (buttonType === "Save") {
            if (nibrsData.length !== 0) {
                if (selectednibrs) {
                    dispatch(createCitationViolation(violationData));
                    handleClose();
                } else {
                    ShowErrorMessage(t("Please Select Nibrs Code"));
                }
            } else {
                dispatch(createCitationViolation(violationData));
                handleClose();
            }
        } else {
            dispatch(updateCitationViolation(violationData));
            handleClose();
        }
    };

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                if (inputRef.current) {
                    const inputElement = inputRef.current.querySelector('input'); // Find the input element
                    if (inputElement) inputElement.focus();
                }
            }, 100);
        }
    }, [open]);

    useEffect(() => {
        if (selectedItem) {
            setTimeout(() => {
                if (attemptCompleteRef.current) {
                    const inputElement = attemptCompleteRef.current.querySelector('input'); // Find the input element
                    if (inputElement) inputElement.focus();
                }
            }, 1000);
        }
    }, [selectedItem]);

    const handleOnSearch = async (string) => {
        try {
            const response = await axios.get(
                `incident/api/incidentViolation/violationSearchList/${string}/${agencyState.state}`,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${Cookies.get("jwt_access_token")}`,
                    },
                }
            );
            const decryptedData = JSON.parse(decrypt(response.data));
            const formattedItems = formatViolationSearchData(decryptedData, violationMappingJson);
            setItems(formattedItems);
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };

    const handleOnHover = (result) => {
        console.log(result);
    };

    const handleOnSelect = async (item) => {
        if (!isEmptyOrNull(item.nibrs.toString())) {
            const response = await axios.get(
                `incident/api/incidentViolation/getNibrsByCode/${item.nibrs}`,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${Cookies.get("jwt_access_token")}`,
                    },
                }
            );
            const decryptedData = JSON.parse(decrypt(response.data));
            setNibrsData(decryptedData);
        }

        if (!isMultipleNIBRS(item.nibrs)) {
            setNibrsSelected(item.nibrs)
        }

        setSelectedItem(item.fields);
        if (item.misdOrFelony !== undefined) {
            if (item.misdOrFelony === "F") {
                const value = misdFelonyOptions.find(x => x.name === "Felony");
                setMisdOrFelony(value);
            } else if (item.misdOrFelony === "M") {
                const value = misdFelonyOptions.find(x => x.name === "Misdemeanor");
                setMisdOrFelony(value);
            } else {
                const value = misdFelonyOptions.find(x => x.name === "Other");
                setMisdOrFelony(value);
            }
        } else {
            const value = misdFelonyOptions.find(x => x.name === "Other");
            setMisdOrFelony(value);
        }
    };

    const handleOnClear = () => {
        setSelectedItem(null);
    };

    const handleOnFocus = () => {
    };

    const handleCheckBoxChange = (code) => {
        setNibrsSelected(code);
    };

    const formatResult = (item) => {
        return (
            <div className="flex">
                <div className="p-4 truncate font-bold w-[150px]">{item.statute}</div>
                <div className="p-4 truncate font-bold w-[100px]">{item.nibrs}</div>
                <div className="p-4 truncate">{item.name}</div>
            </div>
        );
    };

    const nibrsTable = (data) => {
        const headers = Object.keys(data[0]);
        const showCheckboxColumn = data.length > 1;

        return (
            <table className="ml-8" style={{ border: "1px solid black", borderCollapse: "collapse", width: "100%" }}>
                <thead>
                    <tr>
                        {headers.map((header) => (
                            <th
                                key={header}
                                style={{ border: "1px solid black", padding: "8px", textAlign: "left" }}
                            >
                                {header.toUpperCase()}
                            </th>
                        ))}
                        {showCheckboxColumn && (
                            <th style={{ border: "1px solid black", padding: "8px", textAlign: "left" }}>
                                Select
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, index) => (
                        <tr key={row._id}>
                            {headers.map((header) => (
                                <td
                                    key={header}
                                    style={{ border: "1px solid black", padding: "8px" }}
                                >
                                    {header === "_id" ? row[header].toString() : row[header]}
                                </td>
                            ))}
                            {showCheckboxColumn && (
                                <td style={{ border: "1px solid black", padding: "8px", textAlign: "center" }}>
                                    {/* <input type="checkbox" /> */}
                                    <Checkbox
                                        id={index}
                                        checked={nibrsSelected === (row.code || index)}
                                        onClick={() => handleCheckBoxChange(row.code || index)}
                                        inputProps={{ 'aria-label': 'controlled' }}
                                    />
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    };

    return (
        <div>
            {loading && < CircularProgressLoader loading={loading} />}
            <Dialog
                fullWidth={true}
                maxWidth="md"
                open={open}
                onClose={handleClose}
                aria-labelledby="responsive-dialog-title"
            >
                <DialogTitle id="responsive-dialog-title">
                    {dialogtitle} {t("violation")}
                </DialogTitle>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    ref={formRef}
                    autoSave={false}
                    autoComplete={false}
                >
                    <DialogContent dividers style={{ height: '550px' }}>
                        {/* <DialogContent dividers> */}
                        <Grid container spacing={1}>
                            <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                <Grid container spacing={1} className="mb-10">
                                    <Grid item xs={12} sm={12} md={12} lg={12} xl={12} className="pb-4" >
                                        <div ref={inputRef}>
                                            <ReactSearchAutocomplete
                                                items={items}
                                                onSearch={handleOnSearch}
                                                inputDebounce={200}
                                                onClear={handleOnClear}
                                                onHover={handleOnHover}
                                                onSelect={handleOnSelect}
                                                onFocus={handleOnFocus}
                                                autoFocus={true}
                                                maxResults={100}
                                                fuseOptions={{ keys: ["nibrs", "name"] }} // Search by both fields
                                                resultStringKeyName="name" // Show `name` in results
                                                formatResult={formatResult}
                                                styling={{
                                                    border: "1px solid #ccc",
                                                    borderRadius: "4px",
                                                    backgroundColor: navbarTheme.palette.mode === 'light' ? 'white' : 'black',
                                                    boxShadow: "none",
                                                    hoverBackgroundColor: navbarTheme.palette.secondary.main,
                                                    color: navbarTheme.palette.mode === 'light' ? 'black' : 'white',
                                                    fontSize: "15px",
                                                    iconColor: "grey",
                                                    lineColor: "grey",
                                                    placeholderColor: navbarTheme.palette.primary.light,
                                                    clearIconMargin: "3px 8px 0 0",
                                                    zIndex: 4,
                                                    cursor: 'text',
                                                }}
                                            />
                                        </div>
                                    </Grid>
                                    {selectedItem !== null &&
                                        <>
                                            <div style={{ padding: "10px" }}>
                                                {Object.entries(selectedItem).map(([key, value]) => (
                                                    <div key={key} style={{ marginBottom: "10px" }}>
                                                        <span style={{ fontWeight: "bold", marginRight: "5px" }}
                                                            className="callCaller">{key}:</span>
                                                        <span>{value}</span>
                                                    </div>
                                                ))}
                                            </div>

                                            <Grid container spacing={1} className="mb-8">
                                                <Grid item xs={12} sm={12} md={12} lg={12} xl={12}>
                                                    {nibrsData !== null && nibrsData.length > 0 ? nibrsTable(nibrsData) : ""}
                                                </Grid>
                                            </Grid>
                                        </>
                                    }
                                </Grid>
                                {(selectedItem !== null) &&
                                    <Grid container spacing={1} className="mt-8 mb-10">
                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <Controller
                                                name="Counts"
                                                control={control}
                                                defaultValue={1} // Default value as a number
                                                rules={{
                                                    required: true,
                                                    min: 1,
                                                    max: 999999,
                                                }}
                                                render={({ field }) => (
                                                    <TextField
                                                        {...field}
                                                        className="w-full"
                                                        type="number"
                                                        label={t("counts")}
                                                        variant="outlined"
                                                        InputProps={{
                                                            inputProps: {
                                                                min: 1, // Prevent values less than 1
                                                                max: 999999, // Limit to 6 digits
                                                            },
                                                        }}
                                                        onChange={(e) => {
                                                            let value = e.target.value.slice(0, 6)
                                                            value = value ? Math.min(parseInt(value, 10)) : 1; // Convert to number, enforce max
                                                            field.onChange(value);
                                                        }}
                                                        value={field.value || ""}
                                                    />
                                                )}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={12} md={2} lg={2} xl={2}>
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_MisdFelony" />} onReset={() => { }}>
                                                <div >
                                                    <CommonAutocomplete
                                                        parentCallback={onChangemisdOrFelony}
                                                        options={misdFelonyOptions || []}
                                                        value={misdOrFelony}
                                                        onKeyDown={handleKeyDown}
                                                        fieldName={t("misdFelony")}
                                                        optionLabel={"name"}
                                                        disabled={misdOrFelony === "Other" ? false : true}
                                                    />
                                                </div>
                                            </ErrorBoundary>
                                        </Grid>
                                        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="Autocomplete_MisdFelony" />} onReset={() => { }}>
                                                <div ref={attemptCompleteRef}>
                                                    <CommonAutocomplete
                                                        parentCallback={onChangeAttemptedOrCompleted}
                                                        options={AttemptCompleteOption || []}
                                                        value={attemptedOrCompleted}
                                                        fieldName={t("attemptedCompleted")}
                                                        optionLabel={"name"}
                                                        onKeyDown={handleKeyDown}
                                                    />
                                                </div>
                                            </ErrorBoundary>
                                        </Grid>
                                    </Grid>
                                }
                            </Grid>
                        </Grid>
                    </DialogContent>
                    <DialogActions>
                        <Button
                            type="submit"
                            color="primary"
                            autoFocus
                            variant="contained"
                        >
                            {t(buttonType.toLowerCase())}
                        </Button>
                        <Button
                            autoFocus
                            onClick={handleClose}
                            color="primary"
                            variant="contained"
                        >
                            {t("cancel")}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </div >
    );
});

export default AddCitationVioaltion;