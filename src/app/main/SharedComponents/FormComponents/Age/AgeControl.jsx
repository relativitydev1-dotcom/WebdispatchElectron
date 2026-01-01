import { Grid, TextField } from "@mui/material";
import { DesktopDatePicker } from "@mui/x-date-pickers/DesktopDatePicker";
import { useMemo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import CommonAutoComplete, {
  handleKeyDown,
} from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import FormTextField from "src/app/main/SharedComponents/SharedFormFields/FormTextField";
import AgeRangeFields from "./AgeRangeFields";

const AgeControl = ({
  showOtherAgeTypeOptions = false,
  onDateChange,
  onAgeTypeChange,
}) => {
  const { t } = useTranslation("languageConfig");

  const ageTypes = useSelector(
    ({ dispatchCallReducer }) => dispatchCallReducer.incident.ageTypes
  );

  const ageTypeList = useMemo(() => {
    const filteredAgeTypes = ageTypes.filter((ageType) => {
      if (showOtherAgeTypeOptions) return true;
      return !/(baby|neonatal|newborn)/i.test(ageType.Description);
    });

    // Place DOB first
    return filteredAgeTypes.sort((a, b) => {
      const aIsDOB = /^DOB$/i.test(a.Description);
      const bIsDOB = /^DOB$/i.test(b.Description);
      if (aIsDOB && !bIsDOB) return -1;
      if (!aIsDOB && bIsDOB) return 1;
      return 0;
    });
  }, [ageTypes, showOtherAgeTypeOptions]);

  const {
    register,
    watch,
    control,
    formState: { errors },
  } = useFormContext();

  const ageType = watch("AgeType");

  return (
    <>
      <Grid item xs={12} sm={12} md={3}>
        <Controller
          name="AgeType"
          control={control}
          render={({ field }) => (
            <CommonAutoComplete
              value={field.value || null}
              onChange={(value) => {
                field.onChange(value);
                if (onAgeTypeChange) onAgeTypeChange(value); // Call parent handler
              }}
              options={ageTypeList || []}
              fieldName={t("ageType")}
              optionLabel="Description"
              onKeyDown={handleKeyDown}
            />
          )}
        />
      </Grid>

      {ageType?.Description === "DOB" && (
        <>
          <Grid item xs={12} sm={12} md={3}>
            <Controller
              name="DateOfBirth"
              control={control}
              render={({ field }) => (
                <DesktopDatePicker
                  label={t("dateOfBirth")}
                  inputFormat="MM/dd/yyyy"
                  value={field.value}
                  disableFuture
                  onChange={(newValue) => {
                    field.onChange(newValue); // Update form state
                    onDateChange(newValue); // Call parent handler
                  }}
                  renderInput={(params) => <TextField {...params} />}
                />
              )}
            />
          </Grid>

          <FormTextField
            name="Age"
            label={t("age")}
            gridProps={{ xs: 6, sm: 6, md: 1 }}
            inputProps={{ disabled: true }}
          />
        </>
      )}
      {ageType?.Description === "Range" && <AgeRangeFields />}
    </>
  );
};

export default AgeControl;
