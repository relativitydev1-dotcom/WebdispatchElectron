import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import "./Switch.css";
import { Typography } from '@mui/material';

function SwitchToggle(props) {
    return (
        <>
            <FormControlLabel
                control={
                    <Switch
                        checked={props.value}
                        onChange={props.onchange}
                        name="checked"
                        inputProps={{ 'aria-label': 'secondary checkbox' }}
                    />
                }
                label={<Typography style={{
                    fontSize: window.innerWidth < 1612 ? "12px" : "14px",
                    color: props?.value ? "white" : "black"
                }}
            >{props.label}</Typography>}
            color='primary'
            className="padding"
            />
        </>
    );
}

export default SwitchToggle;