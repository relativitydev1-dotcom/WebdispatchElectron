import { useTranslation } from "react-i18next";
import { TextField, IconButton, Grid, Button, Autocomplete, FormControlLabel, Checkbox, Divider } from "@mui/material";
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import { useSelector } from "react-redux";
import { forwardRef } from "react";
import makeStyles from "@mui/styles/makeStyles";
import { DesktopDatePicker } from "@mui/x-date-pickers";
import { selectNavbarTheme } from "app/store/fuse/settingsSlice";

const useStyles = makeStyles({
    w50: {
        width: "100%",
        marginBottom: "1.6rem"
    },
    root: {
        display: "flex"
    },
    row: {
        display: "flex",
        alignItems: "center",
        gap: "10px", // Adds spacing between items
        marginBottom: "8px"
    }
});

const Selector = forwardRef(({ type, list, dropdownLabel, labels, countryList, value, onChange }, ref) => {
    const { t } = useTranslation("languageConfig");
    const classes = useStyles();
    const navbarTheme = useSelector(selectNavbarTheme);

    return (
        <div className={classes.w50} ref={ref}>
            {value.map((item, index) => (
                <Grid container key={`${type}-${index}`} className={classes.row}>
                    {/* Dropdown Field */}
                    <Grid item xs={4}>
                        <Autocomplete
                            value={item.Type || null}
                            options={list || []}
                            getOptionLabel={(option) => option.name}
                            onInputChange={(event, inputValue) => {
                                if (!inputValue) return;

                                // convert the input to string
                                const inputStr = inputValue.toString().toLowerCase();

                                // find all matching options from list
                                const matchedOptions = list.filter(option => {
                                    const optionLabel = option.name;

                                    // covert the option to string before comparison
                                    return optionLabel.toString().toLowerCase().startsWith(inputStr);
                                });

                                // select only if there is one option else show all options
                                if (Array.isArray(matchedOptions) && matchedOptions.length === 1) {
                                    onChange(value.map((_item, _index) =>
                                        _index === index ? { ..._item, Type: matchedOptions[0] } : _item
                                    ));
                                }
                            }}
                            onChange={(e, newValue) => {
                                onChange(value.map((_item, _index) =>
                                    _index === index ? { ..._item, Type: newValue } : _item
                                ));
                            }}
                            disablePortal
                            renderInput={(params) => <TextField {...params} label={dropdownLabel} />}
                            onKeyDown={(event) => {
                                // Only handle Tab key specifically
                                if (event.key === 'Tab') {
                                    const listboxNode = document.querySelector('[role="listbox"]');

                                    // Ensure the dropdown is open and get the active option
                                    if (listboxNode) {
                                        const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');

                                        if (activeOption) {
                                            // Find the selected option
                                            const selectedItem = list.find(option =>
                                                option.name === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                            );

                                            if (selectedItem) {
                                                // Trigger selection
                                                onChange(value.map((_item, _index) =>
                                                    _index === index ? { ..._item, Type: selectedItem } : _item
                                                ));
                                            }
                                        }
                                    }
                                }
                            }}
                        />
                    </Grid>

                    {/* Input Field */}
                    <Grid item xs={4}>
                        <TextField
                            fullWidth
                            label={labels}
                            variant="outlined"
                            value={item.Value || ""}
                            onChange={(e) => {
                                onChange(value.map((_item, _index) =>
                                    _index === index ? { ..._item, Value: e.target.value } : _item
                                ));
                            }}
                            InputLabelProps={{
                                shrink: !!item.Value  // Forces label to shrink when there's a value
                            }}
                        />
                    </Grid>

                    {/* Extension Fields */}
                    {type === "PhoneType" &&
                        <Grid item xs={2}>
                            <TextField
                                fullWidth
                                label={t("extension")}
                                variant="outlined"
                                value={item.Extension || ""}
                                onChange={(e) => {
                                    onChange(value.map((_item, _index) =>
                                        _index === index ? { ..._item, Extension: e.target.value } : _item
                                    ));
                                }}
                            />
                        </Grid>
                    }

                    {/* Delete Button */}
                    <Grid item xs={1} container justifyContent="center">
                        {value.length > 1 && (
                            <IconButton
                                onClick={() => onChange(value.filter((_item, _index) => _index !== index))}
                            >
                                <FuseSvgIcon size={20}>heroicons-solid:trash</FuseSvgIcon>
                            </IconButton>
                        )}
                    </Grid>
                    {
                        type === "IdType" &&
                        <>
                            <Grid container spacing={1} className="mb-6" >
                                {/* Country Dropdown */}
                                <Grid item xs={3}>
                                    <Autocomplete
                                        value={item.Country || null}
                                        options={countryList || []}
                                        getOptionLabel={(option) => option.name}
                                        onInputChange={(event, inputValue) => {
                                            if (!inputValue) return;

                                            // convert the input to string
                                            const inputStr = inputValue.toString().toLowerCase();

                                            // find all matching options from list
                                            const matchedOptions = countryList.filter(option => {
                                                const optionLabel = option.name;

                                                // covert the option to string before comparison
                                                return optionLabel.toString().toLowerCase().startsWith(inputStr);
                                            });

                                            // select only if there is one option else show all options
                                            if (Array.isArray(matchedOptions) && matchedOptions.length === 1) {
                                                onChange(value.map((_item, _index) =>
                                                    _index === index ? { ..._item, Country: matchedOptions[0] } : _item
                                                ));
                                            }
                                        }}
                                        onChange={(e, newValue) => {
                                            onChange(value.map((_item, _index) =>
                                                _index === index ? { ..._item, Country: newValue } : _item
                                            ));
                                        }}
                                        disablePortal
                                        renderInput={(params) => <TextField {...params} label={t("country")} />}
                                        onKeyDown={(event) => {
                                            // Only handle Tab key specifically
                                            if (event.key === 'Tab') {
                                                const listboxNode = document.querySelector('[role="listbox"]');

                                                // Ensure the dropdown is open and get the active option
                                                if (listboxNode) {
                                                    const activeOption = listboxNode.querySelector('[class="MuiAutocomplete-option Mui-focused Mui-focusVisible"]');

                                                    if (activeOption) {
                                                        // Find the selected option
                                                        const selectedItem = countryList.find(option =>
                                                            option.name === activeOption.innerText.trim() // Use trim() to avoid leading/trailing spaces
                                                        );

                                                        if (selectedItem) {
                                                            // Trigger selection
                                                            onChange(value.map((_item, _index) =>
                                                                _index === index ? { ..._item, Country: selectedItem } : _item
                                                            ));
                                                        }
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={2}>
                                    <TextField
                                        fullWidth
                                        label={t("state")}
                                        variant="outlined"
                                        value={item.State || ""}
                                        onChange={(e) => {
                                            onChange(value.map((_item, _index) =>
                                                _index === index ? { ..._item, State: e.target.value } : _item
                                            ));
                                        }}
                                    />
                                </Grid>

                                {/* Issuing Authority */}
                                <Grid item xs={4}>
                                    <TextField
                                        fullWidth
                                        label={t("issuingAuthority")}
                                        variant="outlined"
                                        value={item.IssueAuthority || ""}
                                        onChange={(e) => {
                                            onChange(value.map((_item, _index) =>
                                                _index === index ? { ..._item, IssueAuthority: e.target.value } : _item
                                            ));
                                        }}
                                    />
                                </Grid>
                            </Grid>
                            <Grid container spacing={1} className="mb-6" >
                                {/* Issued Date */}
                                <Grid item xs={3}>
                                    <DesktopDatePicker
                                        label={t("dateIssued")}
                                        inputFormat="MM/dd/yyyy"
                                        value={item.IssuedDate || null}
                                        onChange={(newDate) => {
                                            onChange(value.map((_item, _index) =>
                                                _index === index ? { ..._item, IssuedDate: newDate } : _item
                                            ));
                                        }}
                                        renderInput={(params) => <TextField {...params} />}
                                    />
                                </Grid>

                                {/* Expiry Date */}
                                <Grid item xs={3}>
                                    <DesktopDatePicker
                                        label={t("dateExpires")}
                                        inputFormat="MM/dd/yyyy"
                                        value={item.ExpireDate || null}
                                        onChange={(newDate) => {
                                            onChange(value.map((_item, _index) =>
                                                _index === index ? { ..._item, ExpireDate: newDate } : _item
                                            ));
                                        }}
                                        renderInput={(params) => <TextField {...params} />}
                                    />
                                </Grid>

                                {/* Revoked Checkbox */}
                                <Grid item xs={2}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={item.Revoked || false}
                                                onChange={(e) => {
                                                    onChange(value.map((_item, _index) =>
                                                        _index === index ? { ..._item, Revoked: e.target.checked } : _item
                                                    ));
                                                }}
                                            />
                                        }
                                        label={t("revoked")}
                                    />
                                </Grid>

                                {/* Revoked Date */}
                                {item.Revoked && (
                                    <Grid item xs={3}>
                                        <DesktopDatePicker
                                            label={t("revokedDate")}
                                            inputFormat="MM/dd/yyyy"
                                            value={item.RevokedDate || null}
                                            onChange={(newDate) => {
                                                onChange(value.map((_item, _index) =>
                                                    _index === index ? { ..._item, RevokedDate: newDate } : _item
                                                ));
                                            }}
                                            renderInput={(params) => <TextField {...params} />}
                                        />
                                    </Grid>
                                )}
                            </Grid>
                            <Grid container spacing={1} className="mb-6" >
                                {/* Notes */}
                                <Grid item xs={10}>
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={3}
                                        label={t("narrative")}
                                        variant="outlined"
                                        value={item.Notes || ""}
                                        onChange={(e) => {
                                            onChange(value.map((_item, _index) =>
                                                _index === index ? { ..._item, Notes: e.target.value } : _item
                                            ));
                                        }}
                                    />
                                </Grid>
                            </Grid>
                            <Divider sx={{ backgroundColor: navbarTheme.palette.mode === "light" ? "black" : "#ccc", my: 1 }} />
                        </>
                    }
                </Grid>
            ))}

            {/* Add Button */}
            <Button
                className="group inline-flex items-center px-4 rounded cursor-pointer"
                onClick={() => onChange([...value, {
                    Type: '',
                    Value: '',
                    Extension: '',
                    Country: '',
                    State: '',
                    IssueAuthority: '',
                    IssuedDate: null,
                    ExpireDate: null,
                    Revoked: false,
                    RevokedDate: null,
                    Notes: ''
                }])}
            >
                <FuseSvgIcon size={20}>heroicons-solid:plus-circle</FuseSvgIcon>
                <span className="ml-2 font-medium text-secondary group-hover:underline">
                    {t("Add")} {labels}
                </span>
            </Button>
        </div>
    );
});

export default Selector;