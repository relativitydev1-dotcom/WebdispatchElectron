/**
 * Retrieves LEOKA information based on the provided model, activities, and circumstances.
 * @param {Object} params - The input parameters
 * @param {Object} params.model - The model containing LEOKA data
 * @param {string} [params.model.leokaActivity] - The activity code
 * @param {string} [params.model.leokaCircumstance] - The circumstance code
 * @param {string} [params.model.leokaORI] - The ORI code
 * @param {Array} [params.activities=[]] - List of activity objects
 * @param {Array} [params.circumstances=[]] - List of circumstance objects
 * @returns {Object} LEOKA information object
 */
export const getLEOKAInformation = ({
  model,
  activities = [],
  circumstances = [],
  officerAssignments = []
}) => {
  const LEOKAInformation = {};

  if (model.leokaActivity && activities.length > 0) {
    const selectedActivity = activities.find(
      (activity) => activity.Code === model.leokaActivity
    );
    if (selectedActivity) {
      LEOKAInformation.Activity = { ...selectedActivity };
    }
  }

  if (model.leokaCircumstance && circumstances.length > 0) {
    const selectedCircumstance = circumstances.find(
      (circumstance) => circumstance.Code === model.leokaCircumstance
    );
    if (selectedCircumstance) {
      LEOKAInformation.Circumstance = { ...selectedCircumstance };
    }
  }
  
  if (model.leokaOfficerAssignment && officerAssignments.length > 0) {
    const selectedAssignment = officerAssignments.find(
      (assignment) => assignment.Code === model.leokaOfficerAssignment
    );
    if (selectedAssignment) {
      LEOKAInformation.OfficerAssignment = { ...selectedAssignment };
    }
  }

  if (model.leokaORI && isValidORI(model.leokaORI)) {
    LEOKAInformation.OtherORI = model.leokaORI;
  }

  // Return undefined if LEOKAInformation has no properties
  return Object.keys(LEOKAInformation).length > 0
    ? LEOKAInformation
    : undefined;
};

/**
 * Validates an ORI string.
 * @param {string} ori - The ORI to validate
 * @returns {boolean} True if the ORI is valid, false otherwise
 */
const isValidORI = (ori) => {
  const pattern = /^[A-Z]{2}\d+$/;
  return pattern.test(ori);
};
