import { Checkbox, FormControlLabel, TextField } from "@mui/material";
import Grid from "@mui/material/Grid";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { DateTimePicker } from "@mui/x-date-pickers";
import { ErrorBoundary } from "react-error-boundary";
import { useTranslation } from "react-i18next";
import ErrorPage from "src/app/main/SharedComponents/ErrorPage/ErrorPage";
import CommonAutocomplete, { handleKeyDown } from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import AddressForm from "src/app/main/SharedComponents/FormComponents/AddressForm";

const IncidentAddressForm = ({
  control,
  locationTypes,
  locationType,
  handleLocationCallBack,
  disableLocationType,
  sendUpdateRequest,
  handleCheckBox,
  earliestDate,
  handleEarliestDateChange,
  latestDate,
  handleLatestDateChange,
  reportDate,
  handleReportDateChange,
  hideTextBoxes,
  dataForHistory,
}) => {
  const { t } = useTranslation("languageConfig");
  return (
    <>
      <AddressForm
        showLatLong={true}
        onClose={dataForHistory ? null : hideTextBoxes}
      />

      <Grid container spacing={1} className="mb-8">
        <Grid item xs={12} sm={12} md={6} lg={6} xl={6}>
          <ErrorBoundary
            FallbackComponent={(props) => (
              <ErrorPage
                {...props}
                componentName="Autocomplete_biasMotivation"
              />
            )}
            onReset={() => { }}
          >
            <CommonAutocomplete
              disabled={disableLocationType}
              parentCallback={handleLocationCallBack}
              options={locationTypes}
              value={locationType}
              fieldName={t("locationTypes")}
              optionLabel={"Description"}
              onKeyDown={handleKeyDown}
            />
          </ErrorBoundary>
        </Grid>
      </Grid>
      <Grid container spacing={1} className="mb-8">
        <Grid
          item
          xs={12}
          sm={12}
          md={4}
          lg={4}
          xl={4}
          sx={{ marginBottom: 1 }}
        >
          <FormControlLabel
            control={
              <Checkbox checked={sendUpdateRequest} onChange={handleCheckBox} />
            }
            label={t("sendUpdateRequest")}
          />
        </Grid>
      </Grid>
      <Grid container spacing={1} className="mb-8">
        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
          <DateTimePicker
            autoOk={true}
            size="medium"
            inputVariant="standard"
            format="MM/dd/yyyy HH:mm"
            margin="normal"
            id="date-picker-inline"
            ampm={false}
            value={earliestDate}
            onChange={handleEarliestDateChange}
            KeyboardButtonProps={{ "aria-label": "change date" }}
            label={t("earliestDate")}
            renderInput={(params) => <TextField {...params} />}
          />
        </Grid>
        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
          <DateTimePicker
            autoOk={true}
            size="medium"
            inputVariant="standard"
            format="MM/dd/yyyy HH:mm"
            margin="normal"
            id="date-picker-inline"
            ampm={false}
            value={latestDate}
            onChange={handleLatestDateChange}
            KeyboardButtonProps={{ "aria-label": "change date" }}
            label={t("latestDate")}
            renderInput={(params) => <TextField {...params} />}
          />
        </Grid>
      </Grid>
      <Grid container spacing={1} className="mb-8">
        <Grid item xs={12} sm={12} md={3} lg={3} xl={3}>
          <DateTimePicker
            autoOk={true}
            size="medium"
            inputVariant="standard"
            format="MM/dd/yyyy HH:mm"
            margin="normal"
            id="date-picker-inline"
            ampm={false}
            value={reportDate}
            onChange={handleReportDateChange}
            KeyboardButtonProps={{ "aria-label": "change date" }}
            label={t("reportDate")}
            renderInput={(params) => <TextField {...params} />}
          />
        </Grid>
      </Grid>
    </>
  );
};

export default IncidentAddressForm;
