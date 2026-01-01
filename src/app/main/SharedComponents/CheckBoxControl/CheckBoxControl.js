import React from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import FormGroup from '@mui/material/FormGroup';
import { useTranslation } from "react-i18next";

function CommonCheckBox(props) {
    const handleChange = (event) => {
        props.parentHandleChange(event.currentTarget.checked)
    }

    return (
        <div>
            <FormGroup>
                <FormControlLabel
                    control={<Checkbox checked={props.value}
                        onChange={handleChange} name={props.inputLable} />}
                    label={props.inputLable}
                />
            </FormGroup>
        </div>
    );

}

export default CommonCheckBox;
