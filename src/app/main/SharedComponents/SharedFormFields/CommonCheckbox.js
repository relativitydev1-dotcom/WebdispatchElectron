import React from "react";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";

const CommonCheckbox = ({ label, checked, onChange, disabled = false }) => {
    return (
        <FormControlLabel
            control={
                <Checkbox
                    checked={checked}
                    onChange={onChange}
                    disabled={disabled}
                    color="primary"
                />
            }
            label={label}
        />
    );
};

export default CommonCheckbox;
