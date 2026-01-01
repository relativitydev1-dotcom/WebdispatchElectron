import React from 'react';
import { Box, Grid, List, ListItem, Checkbox, ListItemText } from '@mui/material';

/**
 * Component for displaying and selecting offenses connected to a victim
 * 
 * @param {Object} props
 * @param {Array} props.violationConvertData - List of violations to display
 * @param {Set} props.selectedViolationIds - Set of selected violation IDs
 * @param {Function} props.handleToggle - Function to handle toggling a violation
 * @param {Function} props.t - Translation function
 */
const OffenseConnectedToVictim = ({ violationConvertData, selectedViolationIds, handleToggle, t }) => {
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
            {t("offenseConnectedToVictim")}
          </legend>

          <Grid container spacing={1} style={{ paddingLeft: 8, paddingBottom: 16 }}>
            <Grid item xs={12} sm={12} md={12}>
              {violationConvertData?.length === 0 ? (
                <label style={{ color: 'red' }}>
                  {t("noViolation")}
                </label>
              ) : (
                <List
                  dense
                  sx={{
                    maxHeight: 200,
                    overflow: "auto",
                    "&::-webkit-scrollbar": {
                      width: "8px",
                    },
                    "&::-webkit-scrollbar-track": {
                      background: "#f1f1f1",
                      borderRadius: "4px",
                    },
                    "&::-webkit-scrollbar-thumb": {
                      background: "#888",
                      borderRadius: "4px",
                    },
                    "&::-webkit-scrollbar-thumb:hover": {
                      background: "#555",
                    },
                  }}
                >
                  {violationConvertData?.map((option) => {
                    const label = `${option?.nibrs} ${option?.title}`;
                    const isChecked = selectedViolationIds.has(
                      option.data.violationKey
                    );
                    return (
                      <ListItem
                        key={option.data.violationKey}
                        button
                        onClick={() => handleToggle(option)}
                        sx={{
                          mb: 0.5,
                          borderRadius: 1,
                          "&:hover": {
                            bgcolor: "#f0f0f0",
                          },
                        }}
                      >
                        <Checkbox
                          edge="start"
                          checked={isChecked}
                          value={option.data.violationKey}
                          tabIndex={-1}
                          disableRipple
                        />
                        <ListItemText primary={label} />
                      </ListItem>
                    );
                  })}
                </List>
              )}
            </Grid>
          </Grid>
        </Box>
      </Grid>
    </Grid>
  );
};

export default OffenseConnectedToVictim;