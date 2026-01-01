export const isBurglary = (nibrsCode) => nibrsCode === '220';

//#region.....function that returns true for multiple values and false for a single value:
export const isMultipleNIBRS = (nibrsCode) => {
    if (typeof nibrsCode !== "string") return false; // Handle invalid input
    return nibrsCode.includes(",");
}

/**
 * Checks if a victim has any of the NIBRS codes that require injury fields
 * @param {Array} selectedViolations - Array of violations associated with the victim
 * @returns {boolean} - True if the victim has any of the specified NIBRS codes
 */
export const shouldShowInjuryFields = (selectedViolations) => {
    if (!selectedViolations || !Array.isArray(selectedViolations) || selectedViolations.length === 0) {
        return false;
    }

    // List of NIBRS codes that require injury fields
    const injuryRequiredNibrsCodes = [
        '100',  // Kidnapping/Abduction
        '11A',  // Rape
        '11B',  // Sodomy
        '11C',  // Sexual Assault With An Object
        '11D',  // Fondling
        '120',  // Robbery
        '13A',  // Aggravated Assault
        '13B',  // Simple Assault
        '210',  // Extortion/Blackmail
        '64A',  // Human Trafficking, Commercial Sex Acts
        '64B',  // Human Trafficking, Involuntary Servitude
    ];

    // Check if any of the victim's violations have a NIBRS code in the list
    return selectedViolations.some(violation => {
        const nibrsCode = violation?.data?.extraData?.NIBRSCode || violation?.nibrs;
        return injuryRequiredNibrsCodes.includes(nibrsCode);
    });
};

/**
 * Determines which circumstance type to show based on the victim's linked offenses
 * @param {Array} selectedViolations - Array of violations associated with the victim
 * @returns {string|null} - 'homicide', 'negligent', 'justifiable', or null if no relevant offenses
 */
export const getCircumstanceType = (selectedViolations) => {
    if (!selectedViolations || !Array.isArray(selectedViolations) || selectedViolations.length === 0) {
        return null;
    }

    const mutuallyExclusive = selectedViolations.some(violation => {
        const nibrsCode = violation?.data?.extraData?.NIBRSCode || violation?.nibrs;
        return nibrsCode === '09A' || nibrsCode === '09B' || nibrsCode === '09C';
    });

    if (mutuallyExclusive) {
        // Check if the victim has more than one of the mutually exclusive codes
        const hasMultipleExclusiveCodes =
            (selectedViolations.some(v => (v?.data?.extraData?.NIBRSCode || v?.nibrs) === '09A') ? 1 : 0) +
            (selectedViolations.some(v => (v?.data?.extraData?.NIBRSCode || v?.nibrs) === '09B') ? 1 : 0) +
            (selectedViolations.some(v => (v?.data?.extraData?.NIBRSCode || v?.nibrs) === '09C') ? 1 : 0) > 1;

        if (hasMultipleExclusiveCodes) {
            return null; // Multiple exclusive codes - don't show circumstances
        }
    }

    // Check for Aggravated Assault (13A)
    const hasAggravatedAssault = selectedViolations.some(violation => {
        const nibrsCode = violation?.data?.extraData?.NIBRSCode || violation?.nibrs;
        return nibrsCode === '13A';
    });

    if (hasAggravatedAssault) {
        return 'aggravated';
    }

    // Check for Homicide (09A) or Aggravated Assault (13A)
    const hasHomicideOrAssault = selectedViolations.some(violation => {
        const nibrsCode = violation?.data?.extraData?.NIBRSCode || violation?.nibrs;
        return nibrsCode === '09A' || nibrsCode === '13A';
    });

    if (hasHomicideOrAssault) {
        return 'homicide';
    }

    // Check for Negligent Manslaughter (09B)
    const hasNegligentManslaughter = selectedViolations.some(violation => {
        const nibrsCode = violation?.data?.extraData?.NIBRSCode || violation?.nibrs;
        return nibrsCode === '09B';
    });

    if (hasNegligentManslaughter) {
        return 'negligent';
    }

    // Check for Justifiable Homicide (09C)
    const hasJustifiableHomicide = selectedViolations.some(violation => {
        const nibrsCode = violation?.data?.extraData?.NIBRSCode || violation?.nibrs;
        return nibrsCode === '09C';
    });

    if (hasJustifiableHomicide) {
        return 'justifiable';
    }

    return null;
};

/**
 * Filters the circumstance options based on the circumstance type and whether it's for the first or second selection
 * @param {Array} options - The full list of circumstance options
 * @param {string} circumstanceType - 'homicide', 'negligent', or 'justifiable'
 * @param {number} selectionNumber - 1 for first selection, 2 for second selection
 * @param {Object} firstCircumstance - The first selected circumstance (only needed when selectionNumber is 2)
 * @returns {Array} - Filtered list of options
 */
export const getFilteredCircumstanceOptions = (options, circumstanceType, selectionNumber, firstCircumstance = null) => {
    if (!options || !Array.isArray(options)) {
        return [];
    }

    // For the second selection, if the first is not set, return empty array
    if (selectionNumber === 2 && !firstCircumstance) {
        return [];
    }

    switch (circumstanceType) {
        case 'homicide':
        case 'aggravated':
            // For Homicide (09A) or Aggravated Assault (13A), codes 01-10 are valid
            // For Aggravated Assault, code 07 (Mercy Killing) is not valid
            return options.filter(option => {
                const code = option.NIBRSCode;
                const isValidCode = code >= '01' && code <= '10';

                // Filter out Mercy Killing for Aggravated Assault
                if (code === '07') {
                    return false;
                }

                // For second selection, don't include the first selection
                if (selectionNumber === 2 && firstCircumstance && code === firstCircumstance.NIBRSCode) {
                    return false;
                }

                return isValidCode;
            });

        case 'negligent':
            // For Negligent Manslaughter (09B), codes 30-34 are valid
            // Only allow one selection for negligent manslaughter
            if (selectionNumber === 2) {
                return [];
            }
            return options.filter(option => {
                const code = option.NIBRSCode;
                return code >= '30' && code <= '34';
            });

        case 'justifiable':
            // For Justifiable Homicide, codes 20-21 are valid
            // Only allow one selection for justifiable homicide
            if (selectionNumber === 2) {
                return [];
            }
            return options.filter(option => {
                const code = option.NIBRSCode;
                return code === '20' || code === '21';
            });

        default:
            return [];
    }
};

/**
 * Determines if the additional justifiable homicide circumstance field should be shown
 * @param {string} circumstanceType - The type of circumstance ('homicide', 'negligent', or 'justifiable')
 * @returns {boolean} - True if the additional field should be shown
 */
export const shouldShowAdditionalJustifiableCircumstance = (circumstanceType) => {
    return circumstanceType === 'justifiable';
};

/**
 * Checks if the victim is a person (not an organization)
 * @param {Object} personType - The person type object
 * @returns {boolean} - True if the victim is a person
 */
export const isPersonVictim = (personType) => {
    if (!personType) return false;

    // Check if the person type is not an organization
    return personType.Code !== 'O'; // Assuming 'O' is the code for Organization
};
