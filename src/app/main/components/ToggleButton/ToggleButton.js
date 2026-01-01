import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";

function ToggleButton(props) {

    const handleToggleChange = (event) => {
        props.parentCallback(event.target.checked)
    };

    return (
        <div className="mt-6">
            <FormControlLabel
                control={
                    <Switch
                        checked={props.toggleValue}
                        onChange={handleToggleChange}
                        name="checked"
                        inputProps={{
                            "aria-label": "secondary checkbox",
                        }}
                    />
                }
                label={props.switchName}
            // style={props.style}
            />
        </div>
    );
}

export default ToggleButton;