import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Grid, Typography, } from '@mui/material';
import CommonAutoComplete, { handleKeyDown } from 'src/app/main/SharedComponents/CommonAutoComplete/CommonAutoComplete';

/**
 * Component for managing relationships between persons in an incident
 * 
 * @param {Object} props
 * @param {String} props.viewMode - Either "victim" or "suspect" to determine perspective
 * @param {Object} props.relationships - Object mapping relationship IDs to relationship values
 * @param {Function} props.onRelationshipChange - Handler for relationship changes
 * @param {Array} props.relationshipOptions - Available relationship options
 * @param {Object} props.currentPerson - The current person being viewed
 */
const VictimSuspectRelationship = ({
  viewMode = "victim",
  relationships = [],
  onRelationshipChange,
  relationshipOptions = [],
  currentPerson,
  personList
}) => {
  const { t } = useTranslation("languageConfig");

  // Only show the panel if there are persons to relate to
  if (personList?.length === 0) return null;

  const handleRelationshipChange = (otherPersonId, value) => {
    if (onRelationshipChange && currentPerson?.PersonKey) {
      const newValue = { ...value }; // Create a shallow copy

      if (viewMode === "victim") {
        newValue.victimKey = currentPerson.PersonKey;
        newValue.suspectKey = otherPersonId;
      } else {
        newValue.victimKey = otherPersonId;
        newValue.suspectKey = currentPerson.PersonKey;
      }

      onRelationshipChange(newValue);
    }
  };

  // Get the relationship value for a specific person pair
  const getRelationshipValue = (otherPersonId) => {
    if (!currentPerson?.PersonKey) return null;

    let relationship;

    if (viewMode === "victim") {
      // Find relationship where current person is victim and other person is suspect
      relationship = relationships?.find(rel =>
        rel.victimKey === currentPerson.PersonKey &&
        rel.suspectKey === otherPersonId
      );
    } else {
      // Find relationship where current person is suspect and other person is victim
      relationship = relationships?.find(rel =>
        rel.suspectKey === currentPerson.PersonKey &&
        rel.victimKey === otherPersonId
      );
    }

    return relationship || null;
  };

  const personType = viewMode === "victim" ? "suspect" : "victim";
  const titleKey = viewMode === "victim" ? "victimSuspectRelationship" : "suspectVictimRelationship";
  const infoKey = "victimSuspectInfo";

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
            {t(titleKey)}
          </legend>
          <Grid container spacing={1} style={{ paddingLeft: 8, paddingBottom: 16 }}>
            <Grid item xs={12}>
              <Typography variant="subtitle1" style={{ marginBottom: 16 }}>
                {t(infoKey)}
              </Typography>
            </Grid>

            {personList?.map((person, index) => (
              <Grid container item xs={12} key={person.PersonKey || index} style={{ marginBottom: 16 }}>
                <Grid item xs={12} sm={4} md={4}>
                  <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                    <Typography variant="body1">
                      {`${person.FirstName || ''} ${person.LastName || ''}`} ({t(personType)})
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={8} md={8}>
                  <CommonAutoComplete
                    value={getRelationshipValue(person.PersonKey)}
                    parentCallback={(event, value) => handleRelationshipChange(person.PersonKey, value)}
                    options={relationshipOptions}
                    fieldName={t("relationship")}
                    optionLabel={"Definition"}
                    onKeyDown={handleKeyDown}
                  />
                </Grid>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Grid>
    </Grid>
  );
};

export default VictimSuspectRelationship;