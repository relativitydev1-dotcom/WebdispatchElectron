import { Box, Grid } from "@mui/material";
import Typography from "@mui/material/Typography";
import PropTypes from "prop-types";
import { memo, useEffect, useMemo, useRef } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useTranslation } from "react-i18next";
import { OTHER } from "src/app/constants";
import CommonAutoComplete, {
  handleKeyDown,
} from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import BasicAddressForm from "src/app/main/SharedComponents/FormComponents/BasicAddressForm";
import NameForm from "src/app/main/SharedComponents/FormComponents/NameForm";

const VehicleOwnerDetailsForm = ({
  ownerInfo,
  handleOwnerChangeAutocomplete,
  selectedIncidentCall,
}) => {
  const { t } = useTranslation("languageConfig");
  const nameFormRef = useRef(null);

  // Memoize options to prevent unnecessary recomputation
  const options = useMemo(
    () => [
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
    ],
    [selectedIncidentCall?.incidentPersons, t]
  );

  // Auto-focus first input when selecting "Other" owner
  useEffect(() => {
    if (ownerInfo?.personId === OTHER && nameFormRef.current) {
      nameFormRef.current.querySelector("input")?.focus();
    }
  }, [ownerInfo?.personId]);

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
        <Typography variant="subtitle2">{t("ownerDetails")}:</Typography>
      </Box>
      <Grid container spacing={1} className="mb-4 mt-4">
        <Grid item xs={12}>
          <ErrorBoundary
            FallbackComponent={(props) => (
              <ErrorPage {...props} componentName="Autocomplete_Owner" />
            )}
            onReset={() => {}}
          >
            <CommonAutoComplete
              parentCallback={handleOwnerChangeAutocomplete}
              options={options}
              value={ownerInfo}
              fieldName={t("owner")}
              optionLabel="FullName"
              onKeyDown={handleKeyDown}
            />
          </ErrorBoundary>
        </Grid>
        {ownerInfo?.personId === OTHER && (
          <Grid item xs={12}>
            <div ref={nameFormRef}>
              <NameForm namespace="owner.name" />
            </div>
            <BasicAddressForm namespace="owner.address" />
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

// PropTypes for type checking
VehicleOwnerDetailsForm.propTypes = {
  ownerInfo: PropTypes.shape({
    personId: PropTypes.string,
    FirstName: PropTypes.string,
    LastName: PropTypes.string,
  }),
  handleOwnerChangeAutocomplete: PropTypes.func.isRequired,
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
};

export default memo(VehicleOwnerDetailsForm);
