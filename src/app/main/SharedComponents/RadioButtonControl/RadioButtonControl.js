import React from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import { useTranslation } from "react-i18next";

function RadioButtonControl(props) {
    const handleChange = (event) => {
        props.parentHandleChange(event.currentTarget.checked)
    }

    return (
        <div>
            <FormControl component="fieldset">
                <FormLabel component="legend">{t(props.inputLable)}</FormLabel>
                <RadioGroup
                    row aria-label="gender"
                    name="USCitizen"
                    value={USCitizenStatus}
                    onChange={handleChange}
                >
                    {props.data.map((item) => (
                        <FormControlLabel value={item[props.value]} control={<Radio />}>
                            {item[props.label]}
                        </FormControlLabel>
                    ))}
                </RadioGroup>
            </FormControl>
        </div>
    );

}

export default RadioButtonControl;
