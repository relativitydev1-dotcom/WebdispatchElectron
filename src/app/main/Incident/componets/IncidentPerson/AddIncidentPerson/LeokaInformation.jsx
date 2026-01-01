import { useEffect, useState } from "react";
import { FormControl, Grid, IconButton, InputLabel, MenuItem, Select, Typography } from "@mui/material";
import { Box } from "@mui/system";
import { Controller } from "react-hook-form";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FuseSvgIcon from "@fuse/core/FuseSvgIcon";

const LeokaInformation = ({
    leokaActivityOptions = [],
    leokaCircumstanceOptions = [],
    leokaOfficerAssignmentOptions = []
}) => {

    const { t } = useTranslation("languageConfig");
    const { control, watch } = useFormContext();

    const leokaActivity = watch("leokaActivity");
    const leokaOfficer = watch("leokaOfficerAssignment");
    const leokaCircumstance = watch("leokaCircumstance");
    const leokaORI = watch("leokaORI");
    
    const leokaActivityDesc = leokaActivityOptions.find(x => x.value === leokaActivity);
    const leokaOfficerDesc = leokaOfficerAssignmentOptions.find(x => x.value === leokaOfficer);
    const leokaCircumstanceDesc = leokaCircumstanceOptions.find(x => x.value === leokaCircumstance);
    
    const hasValues = () => {
        return !!(leokaActivity || leokaOfficer || leokaCircumstance || leokaORI);
    };
    const [isEdit, setIsEdit] = useState(() => !hasValues());

    useEffect(() => {
        if (hasValues()) {
            setIsEdit(false);
        }
    }, []);

    const editForm = () => {
        return (
            <>
                <Grid item xs={2.7}>
                    <Controller
                        name="leokaActivity"
                        control={control}
                        defaultValue=""
                        render={({ field: { onChange, value } }) => (
                            <FormControl fullWidth>
                                <InputLabel id="leokaActivity">
                                    {t("activity")}
                                </InputLabel>
                                <Select
                                    labelId="leokaActivity"
                                    id="leokaActivity"
                                    value={value || ""}
                                    onChange={(e) => onChange(e.target.value)}
                                    label={t("activity")}
                                >
                                    {leokaActivityOptions.map((option) => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    />
                </Grid>
                <Grid item xs={2.7}>
                    <Controller
                        name="leokaOfficerAssignment"
                        control={control}
                        defaultValue=""
                        render={({ field: { onChange, value } }) => (
                            <FormControl fullWidth>
                                <InputLabel id="leokaOfficer">
                                    {t("officerAssignment")}
                                </InputLabel>
                                <Select
                                    labelId="leokaOfficer"
                                    id="leokaOfficer"
                                    value={value || ""}
                                    onChange={(e) => onChange(e.target.value)}
                                    label={t("officerAssignment")}
                                >
                                    {leokaOfficerAssignmentOptions.map((option) => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    />
                </Grid>
                <Grid item xs={2.7}>
                    <Controller
                        name="leokaCircumstance"
                        control={control}
                        defaultValue=""
                        render={({ field: { onChange, value } }) => (
                            <FormControl fullWidth>
                                <InputLabel id="leokaCircumstance">
                                    {t("circumstance")}
                                </InputLabel>
                                <Select
                                    labelId="leokaCircumstance"
                                    id="leokaCircumstance"
                                    value={value || ""}
                                    onChange={(e) => onChange(e.target.value)}
                                    label={t("circumstance")}
                                >
                                    {leokaCircumstanceOptions.map((option) => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}
                    />
                </Grid>
                <FormTextField
                    name="leokaORI"
                    label={t("otherJurisdition")}
                    control={control}
                    required={false}
                    gridProps={{ xs: 2.7 }}
                />
            </>
        )
    }

    const displayForm = () => {
        return (
            <>
                <Grid item xs={2.9}>
                    <Typography variant="caption" color="textSecondary">
                        {t("activity")}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={500}>
                        {leokaActivityDesc?.label || "-"}
                    </Typography>
                </Grid>
                <Grid item xs={3.5}>
                    <Typography variant="caption" color="textSecondary">
                        {t("officerAssignment")}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={500}>
                        {leokaOfficerDesc?.label || "-"}
                    </Typography>
                </Grid>
                <Grid item xs={3}>
                    <Typography variant="caption" color="textSecondary">
                        {t("circumstance")}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={500}>
                        {leokaCircumstanceDesc?.label || "-"}
                    </Typography>
                </Grid>
                <Grid item xs={2}>
                    <Typography variant="caption" color="textSecondary">
                        {t("otherJurisdition")}
                    </Typography>
                    <Typography variant="subtitle1" fontWeight={500}>
                        {leokaORI || "-"}
                    </Typography>
                </Grid>
            </>
        )
    }

    return (
        <Box
            component="fieldset"
            sx={{
                border: "1px solid #ccc",
                padding: 2,
                borderRadius: "5px",
                marginBottom: 1,
            }}
        >
            <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
                {t("leoka")}
            </legend>
            <Grid container spacing={1} className="mb-8">
                {isEdit ? editForm() : displayForm()}
                <Grid
                    item
                    xs={0.4}
                    sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}
                >
                    <IconButton onClick={() => setIsEdit(!isEdit)}>
                        <FuseSvgIcon size={20}>
                            {isEdit ? "heroicons-solid:eye" : "heroicons-solid:pencil" }
                        </FuseSvgIcon>
                    </IconButton>
                </Grid>
            </Grid>
        </Box>
    )
}

export default LeokaInformation;