import {
  Checkbox,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { DateTimePicker } from "@mui/x-date-pickers";
import { useEffect, useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";

const IncidentMetadataForm = ({ incident }) => {
  const [exceptionalClearanceOptions, setExceptionalClearanceOptions] =
    useState([]);
  const { t } = useTranslation("languageConfig");
  const ndxData = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.ndxData
  );
  const { control, setValue } = useFormContext();

  const STATUSES_OPTIONS = [
    { value: "Active", label: t("active") },
    { value: "Closed", label: t("closed") },
    { value: "Inactive", label: t("inactive") },
    { value: "Awaiting Information", label: t("awaitingInformation") },
    { value: "Unfounded", label: t("unfounded") },
  ];

  const exceptionalClearance = useWatch({
    control,
    name: "exceptionalClearance",
    defaultValue: incident?.exceptionalClearance || {
      Code: "N",
      Description: "Not Applicable",
    },
  });

  useEffect(() => {
    if (ndxData && ndxData?.NDX_IncidentExceptionalClearanceCodeType) {
      const tmpOptions = ndxData.NDX_IncidentExceptionalClearanceCodeType.map(
        (option) => ({
          _id: option._id,
          value: option.Code,
          label: option.Description,
        })
      );

      setExceptionalClearanceOptions(tmpOptions);

      const selectedOption = tmpOptions.find(
        (option) => option.value === incident?.exceptionalClearance?.Code
      );
      setValue(
        "exceptionalClearance",
        selectedOption
          ? { Code: selectedOption.value, Description: selectedOption.label }
          : { Code: "N", Description: "Not Applicable" }
      );
    }
  }, [ndxData, incident, setValue]);

  const dateTimePickerStyles = {
    "& .MuiOutlinedInput-root": {
      "& fieldset": {
        borderColor: "rgba(0, 0, 0, 0.23)", // Match default MUI outlined border
      },
      "&:hover fieldset": {
        borderColor: "rgba(0, 0, 0, 0.87)", // Match default hover
      },
      "&.Mui-focused fieldset": {
        borderColor: (theme) => theme.palette.primary.main, // Match default focused
      },
    },
  };

  return (
    <>
      <Grid container spacing={2} className="mb-20">
        <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
          <Controller
            name="incidentStatus"
            control={control}
            defaultValue={incident?.incidentStatus || STATUSES_OPTIONS[0].value}
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel id="incident-status-label">
                  {t("status")}
                </InputLabel>
                <Select
                  labelId="incident-status-label"
                  id="incident-status"
                  label={t("status")}
                  {...field}
                  value={field.value || STATUSES_OPTIONS[0].value}
                >
                  {STATUSES_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} className="mb-8">
        <Grid item xs={12} sm={12} md={4} lg={4} xl={4} sx={{ padding: 1 }}>
          <Controller
            name="reportDate"
            control={control}
            defaultValue={
              incident?.reportDate ? new Date(incident.reportDate) : null
            }
            render={({ field }) => (
              <DateTimePicker
                size="medium"
                format="MM/dd/yyyy HH:mm"
                id="date-picker-report"
                ampm={false}
                {...field}
                label={t("reportDate")}
                slotProps={{
                  textField: {
                    variant: "outlined",
                    fullWidth: true,
                    sx: dateTimePickerStyles,
                  },
                }}
              />
            )}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} className="mb-20">
        <FormTextField
          name="reportingOfficer"
          label={t("reportingOfficer")}
          control={control}
          required={false}
          gridProps={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}
        />
      </Grid>

      <Grid container spacing={2} className="mb-20">
        <Grid item xs={12}>
          <Controller
            name="exceptionalClearance"
            control={control}
            defaultValue={
              incident?.exceptionalClearance?.Code &&
              exceptionalClearanceOptions.some(
                (option) =>
                  option.value === incident?.exceptionalClearance?.Code
              )
                ? {
                    Code: incident?.exceptionalClearance?.Code,
                    Description: incident?.exceptionalClearance?.Description,
                  }
                : { Code: "N", Description: "Not Applicable" }
            }
            render={({ field }) => (
              <FormControl fullWidth>
                <InputLabel id="exceptional-clearance-label">
                  {t("exceptionalClearance")}
                </InputLabel>
                <Select
                  labelId="exceptional-clearance-label"
                  id="exceptional-clearance"
                  {...field}
                  value={field.value?.Code || "N"}
                  onChange={(e) => {
                    if (e.target.value === "N") {
                      setValue("exceptionalClearanceDate", "");
                    }
                    const selectedOption = exceptionalClearanceOptions.find(
                      (option) => option.value === e.target.value
                    );
                    field.onChange(
                      selectedOption
                        ? {
                            _id: exceptionalClearanceOptions.find(
                              (item) => item.value === selectedOption.value
                            )._id,
                            Code: selectedOption.value,
                            Description: selectedOption.label,
                          }
                        : {
                            _id: exceptionalClearanceOptions.find(
                              (item) => item.value === "N"
                            )._id,
                            Code: "N",
                            Description:
                              "Not Applicable (not cleared exceptionally)",
                          }
                    );
                  }}
                  label={t("exceptionalClearance")}
                >
                  {exceptionalClearanceOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          />
        </Grid>
      </Grid>

      {exceptionalClearance?.Code !== "N" && (
        <Grid container spacing={2} className="mb-8">
          <Grid item xs={12} sm={12} md={4} lg={4} xl={4} sx={{ padding: 1 }}>
            <Controller
              name="exceptionalClearanceDate"
              control={control}
              defaultValue={
                incident?.exceptionalClearanceDate
                  ? new Date(incident.exceptionalClearanceDate)
                  : null
              }
              render={({ field }) => (
                <DateTimePicker
                  size="medium"
                  format="MM/dd/yyyy HH:mm"
                  id="date-picker-clearance"
                  ampm={false}
                  {...field}
                  label={t("exceptionalClearanceDate")}
                  slotProps={{
                    textField: {
                      variant: "outlined",
                      fullWidth: true,
                      sx: dateTimePickerStyles,
                    },
                  }}
                />
              )}
            />
          </Grid>
        </Grid>
      )}

      <Grid container spacing={2} className="mb-8">
        <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
          <Controller
            name="cargoTheftReport"
            control={control}
            defaultValue={incident?.cargoTheftReport || false}
            render={({ field }) => (
              <div style={{ display: "flex", alignItems: "center" }}>
                <Checkbox
                  color="primary"
                  checked={field.value}
                  disabled={true}
                  onChange={(e) => field.onChange(e.target.checked)}
                  inputProps={{ "aria-label": t("cargoTheft") }}
                />
                <label htmlFor="cargoTheftReport">{t("cargoTheft")}</label>
              </div>
            )}
          />
        </Grid>
        <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
          <Controller
            name="domesticViolenceReport"
            control={control}
            defaultValue={incident?.domesticViolenceReport || false}
            render={({ field }) => (
              <div style={{ display: "flex", alignItems: "center" }}>
                <Checkbox
                  color="primary"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  inputProps={{ "aria-label": t("domesticViolence") }}
                />
                <label htmlFor="domesticViolenceReport">
                  {t("domesticViolence")}
                </label>
              </div>
            )}
          />
        </Grid>
        <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
          <Controller
            name="sealedReport"
            control={control}
            defaultValue={incident?.sealedReport || false}
            render={({ field }) => (
              <div style={{ display: "flex", alignItems: "center" }}>
                <Checkbox
                  color="primary"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                  inputProps={{ "aria-label": t("sealed") }}
                />
                <label htmlFor="sealedReport">{t("sealed")}</label>
              </div>
            )}
          />
        </Grid>
      </Grid>
    </>
  );
};

export default IncidentMetadataForm;
