import React from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import { useTranslation } from "react-i18next";

function StatusChangeButton(props) {
    const handleChange = (value) => {
        props.parentHandleChange(value)
    }

    return (
        <div>
            <Button style={props.style} onClick={() => handleChange(props.value)}>{props.btnTitle}</Button>
        </div>
    );

}

export default StatusChangeButton;
