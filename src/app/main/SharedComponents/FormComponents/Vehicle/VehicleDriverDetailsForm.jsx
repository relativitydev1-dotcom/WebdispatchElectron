import { Box, Checkbox, FormControlLabel, Grid } from "@mui/material";
import Typography from "@mui/material/Typography";
import PropTypes from "prop-types";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { OTHER } from "src/app/constants";
import CommonAutoComplete, {
  handleKeyDown,
} from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import BasicAddressForm from "src/app/main/SharedComponents/FormComponents/BasicAddressForm";
import NameForm from "src/app/main/SharedComponents/FormComponents/NameForm";

const VehicleDriverDetailsForm = ({
  driverInfo,
  handleDriverChangeAutocomplete,
  selectedIncidentCall,
  ownerInfo,
}) => {
  const { t } = useTranslation("languageConfig");
  const nameFormRef = useRef(null);
  const [isOwner, setIsOwner] = useState(false);
  const [hasOwner, setHasOwner] = useState(false);
  const { watch } = useFormContext();

  const [formEntryFirstName, formEntryLastName] = watch([
    "owner.name.FirstName",
    "owner.name.LastName",
  ]);

  // Helper to format owner name
  const getOwnerName = () =>
    formEntryFirstName && formEntryLastName
      ? `${formEntryFirstName} ${formEntryLastName}`
      : ownerInfo
      ? `${ownerInfo.FirstName} ${ownerInfo.LastName}`
      : "";

  // Check owner existence and update states
  useEffect(() => {
    const ownerExists =
      (ownerInfo && ownerInfo.FirstName && ownerInfo.LastName) ||
      (formEntryFirstName && formEntryLastName);
    setHasOwner(ownerExists);
  }, [formEntryFirstName, formEntryLastName, ownerInfo]);

  // Auto-focus first input when selecting "Other" driver
  useEffect(() => {
    if (driverInfo?.personId === OTHER && nameFormRef.current) {
      const firstInput = nameFormRef.current.querySelector("input");
      firstInput?.focus();
    }
  }, [driverInfo?.personId]);

  // Memoized handler for owner checkbox
  const handleIsOwnerChange = useCallback(
    (event) => {
      const checked = event.target.checked;
      setIsOwner(checked);
      handleDriverChangeAutocomplete(null, checked ? ownerInfo : null);
    },
    [handleDriverChangeAutocomplete, ownerInfo]
  );

  // Prepare autocomplete options
  const options = [
    ...(selectedIncidentCall?.incidentPersons || []).map((person) => ({
      ...person,
      FullName: `${person.FirstName}${
        person.MiddleName ? ` ${person.MiddleName}` : ""
      } ${person.LastName}`,
    })),
    {
      personId: OTHER,
      FirstName: t("other"),
      LastName: "",
      FullName: t("other"),
    },
  ];

  // Determine if driver is owner
  const isOwnerSelected =
    isOwner ||
    (driverInfo &&
      ownerInfo &&
      driverInfo.personId !== OTHER &&
      driverInfo.personId === ownerInfo.personId);

  return (
    <Box
      sx={{
        position: "relative",
        border: "1px solid rgba(0, 0, 0, 0.23)",
        borderRadius: "4px",
        padding: "16px",
        marginTop: "24px",
      }}
    >
      <Box
        component="span"
        sx={{
          position: "absolute",
          top: "-10px",
          left: "10px",
          backgroundColor: "white",
          padding: "0 5px",
          fontSize: "0.75rem",
          color: "text.secondary",
        }}
      >
        <Typography variant="subtitle2">{t("driverDetails")}:</Typography>
      </Box>
      <Grid container spacing={1} className="mb-4 mt-4">
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                checked={hasOwner && isOwnerSelected}
                onChange={handleIsOwnerChange}
                color="primary"
                disabled={!hasOwner}
              />
            }
            label={t("isOwner")}
          />
        </Grid>
        <Grid item xs={12}>
          {isOwnerSelected ? (
            <Typography variant="body1">{getOwnerName()}</Typography>
          ) : (
            <ErrorBoundary
              FallbackComponent={(props) => (
                <ErrorPage {...props} componentName="Autocomplete_Owner" />
              )}
              onReset={() => {}}
            >
              <CommonAutoComplete
                parentCallback={handleDriverChangeAutocomplete}
                options={options}
                value={driverInfo}
                fieldName={t("driver")}
                optionLabel="FullName"
                onKeyDown={handleKeyDown}
              />
            </ErrorBoundary>
          )}
        </Grid>
        {driverInfo?.personId === OTHER && !isOwnerSelected && (
          <Grid item xs={12}>
            <div ref={nameFormRef}>
              <NameForm namespace="driver.name" />
            </div>
            <BasicAddressForm namespace="driver.address" />
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

// PropTypes for type checking
VehicleDriverDetailsForm.propTypes = {
  driverInfo: PropTypes.shape({
    personId: PropTypes.string,
    FirstName: PropTypes.string,
    LastName: PropTypes.string,
  }),
  handleDriverChangeAutocomplete: PropTypes.func.isRequired,
  selectedIncidentCall: PropTypes.shape({
    incidentPersons: PropTypes.arrayOf(
      PropTypes.shape({
        personId: PropTypes.string,
        FirstName: PropTypes.string,
        MiddleName: PropTypes.string,
        LastName: PropTypes.string,
      })
    ),
  }),
  ownerInfo: PropTypes.shape({
    personId: PropTypes.string,
    FirstName: PropTypes.string,
    LastName: PropTypes.string,
  }),
};

export default memo(VehicleDriverDetailsForm);
