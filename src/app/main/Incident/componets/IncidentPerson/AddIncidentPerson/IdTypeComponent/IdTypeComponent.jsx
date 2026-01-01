import React, { useEffect, forwardRef } from "react";
import {
    Grid,
    TextField,
    IconButton,
    Button,
    Checkbox,
    FormControlLabel,
    Typography,
} from "@mui/material";
import { DesktopDatePicker } from "@mui/x-date-pickers";
import { useTranslation } from "react-i18next";
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import Divider from "@mui/material/Divider";
import CommonAutoComplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";


const IdType = forwardRef(({ value = [], onChange, countryList = [], stateList = [], idList = [], defaultIdType = null }, ref) => {
    const { t } = useTranslation("languageConfig");

    const handleFieldChange = (index, field, fieldValue) => {
        const updated = [...value];
        const current = updated[index];

        let newValue = fieldValue === null && defaultIdType && field in defaultIdType
            ? defaultIdType[field]
            : fieldValue;

        // Convert selected objects to their 'name' or 'StateName' string
        if (field === "Type" && newValue && typeof newValue === "object") {
            newValue = newValue?.name;
        }

        if (field === "Country" && newValue && typeof newValue === "object") {
            newValue = newValue?.name;
        }

        if (field === "State" && newValue && typeof newValue === "object") {
            newValue = newValue?.StateName;
        }

        updated[index] = {
            ...current,
            [field]: newValue,
            fileId: current?.fileId || uuidv4(),
            isEdit: true,
        };

        onChange(updated);
    };

    const handleAdd = () => {
        const newId = uuidv4();
        const newIdType = defaultIdType ?? {
            Type: null,
            Value: null,
            Country: null,
            State: null,
            IssueAuthority: "",
            IssuedDate: null,
            ExpireDate: null,
            Revoked: false,
            RevokedDate: null,
            Notes: "",
            fileId: newId,
            isEdit: true,
        };
        onChange([
            ...value,
            newIdType,
        ]);
    };

    const handleRemove = (fileId) => {
        onChange(value.filter((item) => item.fileId !== fileId));
    };

    const toggleEdit = (index) => {
        const updated = Array.isArray(value) ? [...value] : [];

        // Flip the isEdit for the selected row
        updated[index].isEdit = !updated[index]?.isEdit;

        // Remove any completely empty row (with isEdit=true and no values)
        const filtered = updated.filter(item => {
            const isEmpty =
                !item.Value &&
                !item.Country &&
                !item.State &&
                !item.IssueAuthority &&
                !item.IssuedDate &&
                !item.ExpireDate &&
                !item.Notes &&
                !item.Revoked;

            // Keep only if not an empty editable row (or if it's the one being toggled)
            return !(item.isEdit && isEmpty && item !== updated[index]);
        });

        onChange(filtered);
    };

    useEffect(() => {
        const hasEditingRow = value.some(item => item.isEdit);  // check whether item is in edit mode
        const hasEmptyRow = value.some(                         // check if any item is empty in the list
            item =>
                !item.Type &&
                !item.Value &&
                !item.Country &&
                !item.State &&
                !item.IssueAuthority &&
                !item.IssuedDate &&
                !item.ExpireDate &&
                !item.Revoked &&
                !item.Notes
        );

        // If user is not editing and there's no empty row, add one
        if (!hasEditingRow && !hasEmptyRow) {
            const newId = uuidv4();
            onChange([
                ...value,
                {
                    Type: null,
                    Value: null,
                    Country: null,
                    State: null,
                    IssueAuthority: "",
                    IssuedDate: null,
                    ExpireDate: null,
                    Revoked: false,
                    Notes: "",
                    fileId: newId,
                    isEdit: true,
                },
            ]);
        }
    }, [value, onChange]);

    return (
        <div ref={ref}>
            {Array.isArray(value) && value.map((item, index) => (
                <Grid container spacing={2} className="mt-10 mb-20" key={`id-${item.fileId || index}`}>
                    {item.isEdit ? (
                        <>
                            <Grid container spacing={2} item xs={12}>
                                <Grid item xs={2.5}>
                                    <CommonAutoComplete
                                        parentCallback={(e, val) => handleFieldChange(index, "Type", val)}
                                        options={idList || []}
                                        value={idList.find(option => option.name === item.Type) || defaultIdType?.Type}
                                        fieldName={t("idType")}
                                        optionLabel={"name"}
                                        onKeyDown={handleKeyDown}
                                    />
                                </Grid>
                                <Grid item xs={2.5}>
                                    <TextField
                                        fullWidth
                                        label={t("idNumber")}
                                        variant="outlined"
                                        value={item.Value || ""}
                                        onChange={(e) => handleFieldChange(index, "Value", e.target.value)}
                                        InputLabelProps={{
                                            shrink: !!item.Value  // Forces label to shrink when there's a value
                                        }}
                                    />
                                </Grid>

                                <Grid item xs={2.5}>
                                    <CommonAutoComplete
                                        value={countryList.find(option => option.name === item.Country) || null}
                                        parentCallback={(e, val) => handleFieldChange(index, "Country", val)}
                                        options={countryList}
                                        fieldName={t("country")}
                                        optionLabel="name"
                                        onKeyDown={handleKeyDown}
                                    />
                                </Grid>

                                <Grid item xs={2.5}>
                                    <CommonAutoComplete
                                        value={stateList.find(option => option.StateName === item.State) || null}
                                        parentCallback={(e, val) => handleFieldChange(index, "State", val)}
                                        options={stateList}
                                        fieldName={t("stateProvince")}
                                        optionLabel="StateName"
                                        onKeyDown={handleKeyDown}
                                    />
                                </Grid>

                                <Grid item xs={2}>
                                    <IconButton onClick={() => toggleEdit(index)}>
                                        <FuseSvgIcon size={20}>
                                            {item.isEdit ? "heroicons-solid:eye" : "heroicons-solid:pencil"}
                                        </FuseSvgIcon>
                                    </IconButton>

                                    <IconButton onClick={() => handleRemove(item.fileId)}>
                                        <FuseSvgIcon size={20}>heroicons-solid:trash</FuseSvgIcon>
                                    </IconButton>
                                </Grid>
                            </Grid>

                            <Grid container spacing={2} item xs={12}>
                                <Grid item xs={2.5}>
                                    <TextField
                                        fullWidth
                                        label={t("issuedBy")}
                                        variant="outlined"
                                        value={item.IssueAuthority || ""}
                                        onChange={(e) => handleFieldChange(index, "IssueAuthority", e.target.value)}
                                    />
                                </Grid>
                                <Grid item xs={2.5}>
                                    <DesktopDatePicker
                                        label={t("dateIssued")}
                                        inputFormat="MM/dd/yyyy"
                                        value={item.IssuedDate ? new Date(item.IssuedDate) : null}
                                        onChange={(newDate) => handleFieldChange(index, "IssuedDate", newDate)}
                                        renderInput={(params) => <TextField fullWidth {...params} />}
                                    />
                                </Grid>

                                <Grid item xs={2.5}>
                                    <DesktopDatePicker
                                        label={t("dateExpires")}
                                        inputFormat="MM/dd/yyyy"
                                        value={item.ExpireDate ? new Date(item.ExpireDate) : null}
                                        onChange={(newDate) => handleFieldChange(index, "ExpireDate", newDate)}
                                        renderInput={(params) => <TextField fullWidth {...params} />}
                                    />
                                </Grid>

                                <Grid item xs={1.2}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={item.Revoked || false}
                                                onChange={(e) => {
                                                    const isChecked = e.target.checked;
                                                    const updated = [...value];
                                                    const current = updated[index];

                                                    updated[index] = {
                                                        ...current,
                                                        Revoked: isChecked,
                                                        RevokedDate: isChecked ? current.RevokedDate : null, // Clear RevokedDate if unchecked
                                                        isEdit: true,
                                                        fileId: current?.fileId || uuidv4(),
                                                    };

                                                    onChange(updated);
                                                }}
                                            />
                                        }
                                        label={t("revoked")}
                                    />
                                </Grid>

                                {
                                    item.Revoked &&
                                    <Grid item xs={2.5}>
                                        <DesktopDatePicker
                                            label={t("revokedDate")}
                                            inputFormat="MM/dd/yyyy"
                                            value={item.RevokedDate ? new Date(item.RevokedDate) : null}
                                            onChange={(newDate) => handleFieldChange(index, "RevokedDate", newDate)}
                                            renderInput={(params) => <TextField fullWidth {...params} />}
                                        />
                                    </Grid>
                                }
                            </Grid>
                            <Grid item xs={8}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label={t("narrative")}
                                    variant="outlined"
                                    value={item.Notes || ""}
                                    onChange={(e) => handleFieldChange(index, "Notes", e.target.value)}
                                />
                            </Grid>
                        </>
                    ) : (
                        <>
                            <Grid container item xs={12} spacing={2}>
                                <Grid item xs={2}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("type")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {`${(
                                            typeof item?.Type === "string"
                                                ? item.Type
                                                : typeof item?.Type?.name === "string"
                                                    ? item.Type.name
                                                    : "-"
                                        )}`}
                                    </Typography>
                                </Grid>
                                <Grid item xs={2}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("number")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.Value || "-"}
                                    </Typography>
                                </Grid>
                                <Grid item xs={2}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("country")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {`${(
                                            typeof item?.Country === "string"
                                                ? item.Country
                                                : typeof item?.Country?.name === "string"
                                                    ? item.Country.name
                                                    : "-"
                                        )}`}
                                    </Typography>
                                </Grid>
                                <Grid item xs={2}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("state")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {`${(
                                            typeof item?.State === "string"
                                                ? item.State
                                                : typeof item?.State?.StateName === "string"
                                                    ? item.State.StateName
                                                    : "-"
                                        )}`}
                                    </Typography>
                                </Grid>
                                <Grid
                                    item
                                    xs={2}
                                    sx={{ ml: 12, display: "flex", justifyContent: "flex-end", alignItems: "flex-start" }}
                                >
                                    <IconButton onClick={() => toggleEdit(index)}>
                                        <FuseSvgIcon size={20}>
                                            {item.isEdit ? "heroicons-solid:eye" : "heroicons-solid:pencil"}
                                        </FuseSvgIcon>
                                    </IconButton>
                                    <IconButton onClick={() => handleRemove(item.fileId)}>
                                        <FuseSvgIcon size={20}>heroicons-solid:trash</FuseSvgIcon>
                                    </IconButton>
                                </Grid>
                            </Grid>

                            <Grid container item xs={12} spacing={2}>
                                <Grid item xs={2}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("issuedBy")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.IssueAuthority || "-"}
                                    </Typography>
                                </Grid>
                                <Grid item xs={2}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("dateIssued")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.IssuedDate ? moment(item.IssuedDate).format("MM/DD/yyyy") : "-"}
                                    </Typography>
                                </Grid>
                                <Grid item xs={2}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("dateExpires")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.ExpireDate ? moment(item.ExpireDate).format("MM/DD/yyyy") : "-"}
                                    </Typography>
                                </Grid>
                                <Grid item xs={1.3}>
                                    <Typography variant="caption" color="textSecondary">
                                        {t("revoked")}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight={500}>
                                        {item?.Revoked ? t("yes") : t("no")}
                                    </Typography>
                                </Grid>
                                {
                                    item?.Revoked &&
                                    <Grid item xs={2.5}>
                                        <Typography variant="caption" color="textSecondary">
                                            {t("revokedDate")}
                                        </Typography>
                                        <Typography variant="subtitle1" fontWeight={500}>
                                            {item?.RevokedDate ? moment(item.RevokedDate).format("MM/DD/yyyy") : "-"}
                                        </Typography>
                                    </Grid>
                                }
                            </Grid>

                            <Grid item xs={10} sx={{ pt: 1 }}>
                                <Typography variant="caption" color="textSecondary">
                                    {t("narrative")}
                                </Typography>
                                <Typography variant="subtitle1" fontWeight={500}>
                                    {item?.Notes || "-"}
                                </Typography>
                            </Grid>
                        </>

                    )}



                    {index < value?.length - 1 && (
                        <Grid item xs={12}>
                            <Divider className="my-8" />
                        </Grid>
                    )}
                </Grid>
            ))}

            <Button className="group inline-flex items-center px-4 rounded cursor-pointer" onClick={handleAdd}>
                <FuseSvgIcon size={20}>heroicons-solid:plus-circle</FuseSvgIcon>
                <span className="ml-2 font-medium text-secondary group-hover:underline">
                    {t("add")} {t("idType")}
                </span>
            </Button>
        </div>
    );
});

export default IdType;
