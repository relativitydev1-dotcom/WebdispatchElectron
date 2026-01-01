import React from 'react';
import { Box, Grid } from '@mui/material';
import CommonAutoComplete from 'src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete';

/**
 * Component for displaying and selecting injury types
 * 
 * @param {Object} props
 * @param {Object} props.injury1 - First injury selection
 * @param {Function} props.onInjury1Change - Handler for first injury change
 * @param {Object} props.injury2 - Second injury selection
 * @param {Function} props.onInjury2Change - Handler for second injury change
 * @param {Object} props.injury3 - Third injury selection
 * @param {Function} props.onInjury3Change - Handler for third injury change
 * @param {Object} props.injury4 - Fourth injury selection
 * @param {Function} props.onInjury4Change - Handler for fourth injury change
 * @param {Object} props.injury5 - Fifth injury selection
 * @param {Function} props.onInjury5Change - Handler for fifth injury change
 * @param {Function} props.getFilteredInjuryOptions - Function to get filtered injury options
 * @param {Object} props.ndxData - NDX data containing injury options
 * @param {Function} props.handleKeyDown - Key down handler for inputs
 * @param {Function} props.t - Translation function
 */
const InjuryType = ({
  injury1,
  onInjury1Change,
  injury2,
  onInjury2Change,
  injury3,
  onInjury3Change,
  injury4,
  onInjury4Change,
  injury5,
  onInjury5Change,
  getFilteredInjuryOptions,
  ndxData,
  handleKeyDown,
  t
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
          }}
        >
          <legend style={{ fontSize: "1.3rem" }}>
            {t("injuryType")}
          </legend>
          <Grid container spacing={1} style={{ paddingLeft: 8, paddingBottom: 16 }}>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <CommonAutoComplete
                value={injury1}
                parentCallback={onInjury1Change}
                options={ndxData?.NDX_InjuryCategoryCodeType || []}
                fieldName={t("injury") + " 1"}
                optionLabel={"Description"}
                onKeyDown={handleKeyDown}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <CommonAutoComplete
                value={injury2}
                parentCallback={onInjury2Change}
                options={getFilteredInjuryOptions(2)}
                fieldName={t("injury") + " 2"}
                optionLabel={"Description"}
                onKeyDown={handleKeyDown}
                disabled={!injury1 || injury1.NIBRSCode === "N"}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <CommonAutoComplete
                value={injury3}
                parentCallback={onInjury3Change}
                options={getFilteredInjuryOptions(3)}
                fieldName={t("injury") + " 3"}
                optionLabel={"Description"}
                onKeyDown={handleKeyDown}
                disabled={!injury2 || injury1?.NIBRSCode === "N"}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <CommonAutoComplete
                value={injury4}
                parentCallback={onInjury4Change}
                options={getFilteredInjuryOptions(4)}
                fieldName={t("injury") + " 4"}
                optionLabel={"Description"}
                onKeyDown={handleKeyDown}
                disabled={!injury3 || injury1?.NIBRSCode === "N"}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={4} lg={4} xl={4}>
              <CommonAutoComplete
                value={injury5}
                parentCallback={onInjury5Change}
                options={getFilteredInjuryOptions(5)}
                fieldName={t("injury") + " 5"}
                optionLabel={"Description"}
                onKeyDown={handleKeyDown}
                disabled={!injury4 || injury1?.NIBRSCode === "N"}
              />
            </Grid>
          </Grid>
        </Box>
      </Grid>
    </Grid>
  );
};

export default InjuryType;