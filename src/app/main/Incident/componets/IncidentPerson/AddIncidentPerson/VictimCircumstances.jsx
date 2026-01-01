import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import CommonAutoComplete from "src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete";
import {
  getCircumstanceType,
  getFilteredCircumstanceOptions,
  shouldShowAdditionalJustifiableCircumstance,
} from "src/app/main/utils/nibrs-utils";

/**
 * Component for displaying and selecting victim circumstances
 *
 * @param {Object} props
 * @param {Array} props.selectedViolations - List of selected violations
 * @param {Object} props.circumstance1 - First circumstance selection
 * @param {Function} props.onCircumstance1Change - Handler for first circumstance change
 * @param {Object} props.circumstance2 - Second circumstance selection
 * @param {Function} props.onCircumstance2Change - Handler for second circumstance change
 * @param {Object} props.justifiableHomicideFactor - Justifiable homicide factor selection
 * @param {Function} props.onJustifiableHomicideFactorChange - Handler for justifiable homicide factor change
 * @param {Object} props.ndxData - NDX data containing circumstance options
 * @param {Function} props.handleKeyDown - Key down handler for inputs
 * @param {Function} props.t - Translation function
 */
const VictimCircumstances = ({
  selectedViolations,
  circumstance1,
  onCircumstance1Change,
  circumstance2,
  onCircumstance2Change,
  justifiableHomicideFactor,
  onJustifiableHomicideFactorChange,
  ndxData,
  handleKeyDown,
  t,
}) => {
  return (
    <Grid container spacing={1} className="mb-8">
      <Grid item xs={12}>
        <Box
          component="fieldset"
          sx={{
            border: "1px solid #ccc",
            paddingLeft: 0,
            padding: 2,
            borderRadius: "5px",
            marginBottom: 2,
          }}>
          <legend style={{ fontSize: "1.3rem" }}>
            {t("victimCircumstances")}
          </legend>

          {(() => {
            // Determine which circumstance type to show based on the victim's linked offenses
            const circumstanceType = getCircumstanceType(selectedViolations);

            if (!circumstanceType) {
              return (
                <Typography
                  variant="body1"
                  style={{ paddingLeft: 8, paddingBottom: 16 }}>
                  {t("noCircumstancesRequired")}
                </Typography>
              );
            }

            // Determine the title based on the circumstance type
            let circumstanceTitle = "";
            switch (circumstanceType) {
              case "homicide":
                circumstanceTitle = t("homicideAssaultCircumstances");
                break;
              case "negligent":
                circumstanceTitle = t("negligentManslaughterCircumstances");
                break;
              case "justifiable":
                circumstanceTitle = t("justifiableHomicideCircumstances");
                break;
              default:
                circumstanceTitle = t("circumstances");
            }

            return (
              <Grid
                container
                spacing={1}
                style={{ paddingLeft: 8, paddingBottom: 16 }}>
                <Grid item xs={12}>
                  <Typography variant="subtitle1" style={{ marginBottom: 16 }}>
                    {circumstanceTitle}
                  </Typography>
                </Grid>

                {/* First circumstance field */}
                <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                  <CommonAutoComplete
                    value={circumstance1}
                    parentCallback={onCircumstance1Change}
                    options={getFilteredCircumstanceOptions(
                      ndxData?.NDX_AggravatedAssaultCircumstanceNDExCodeType ||
                        [],
                      circumstanceType,
                      1
                    )}
                    fieldName={t("circumstance") + " 1"}
                    optionLabel={"Description"}
                    onKeyDown={handleKeyDown}
                  />
                </Grid>

                {/* Second circumstance field - only for homicide/aggravated assault */}
                {(circumstanceType === "homicide" ||
                  circumstanceType === "aggravated") && (
                  <Grid item xs={12} sm={6} md={6} lg={6} xl={6}>
                    <CommonAutoComplete
                      value={circumstance2}
                      parentCallback={onCircumstance2Change}
                      options={getFilteredCircumstanceOptions(
                        ndxData?.NDX_AggravatedAssaultCircumstanceNDExCodeType ||
                          [],
                        circumstanceType,
                        2,
                        circumstance1
                      )}
                      fieldName={t("circumstance") + " 2"}
                      optionLabel={"Description"}
                      onKeyDown={handleKeyDown}
                      disabled={!circumstance1}
                    />
                  </Grid>
                )}

                {/* Additional justifiable homicide factor field */}
                {shouldShowAdditionalJustifiableCircumstance(
                  circumstanceType
                ) && (
                  <Grid
                    item
                    xs={12}
                    sm={12}
                    md={12}
                    lg={12}
                    xl={12}
                    style={{ marginTop: 16 }}>
                    <Typography
                      variant="subtitle1"
                      style={{ marginBottom: 16 }}>
                      {t("additionalJustifiableHomicideCircumstances")}
                    </Typography>
                    <CommonAutoComplete
                      value={justifiableHomicideFactor}
                      parentCallback={onJustifiableHomicideFactorChange}
                      options={
                        ndxData?.NDX_JustifiableHomicideFactorsCodeType || []
                      }
                      fieldName={t("justifiableHomicideFactor")}
                      optionLabel={"Description"}
                      onKeyDown={handleKeyDown}
                    />
                  </Grid>
                )}
              </Grid>
            );
          })()}
        </Box>
      </Grid>
    </Grid>
  );
};

export default VictimCircumstances;
