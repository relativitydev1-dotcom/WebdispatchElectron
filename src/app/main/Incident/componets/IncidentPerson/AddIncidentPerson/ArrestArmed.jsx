import React from "react";
import {
    Grid,
    FormGroup,
    FormControlLabel,
    Checkbox,
} from "@mui/material";
import { Box } from "@mui/system";

const ArrestArmed = ({ weaponList, selectedWeapons, onChange, fieldName }) => {
    // Sort weapon list: place "Unarmed" first, then the rest alphabetically
    const sortedWeaponList = [...weaponList].sort((a, b) => {
        if (a.Description === "Unarmed") return -1;
        if (b.Description === "Unarmed") return 1;
        return a.Description.localeCompare(b.Description);
    });

    // Divide into 3 columns after sorting
    const colSize = Math.ceil(sortedWeaponList.length / 3);
    const column1 = sortedWeaponList.slice(0, colSize);
    const column2 = sortedWeaponList.slice(colSize, colSize * 2);
    const column3 = sortedWeaponList.slice(colSize * 2);

    const renderWeaponColumn = (list) => (
        <FormGroup>
            {list.map((weapon) => (
                <FormControlLabel
                    key={weapon.Code}
                    control={
                        <Checkbox
                            checked={!!selectedWeapons[weapon.Code]}
                            onChange={(e) => onChange(e, weapon.Code)}
                            name={weapon.Code}
                        />
                    }
                    label={weapon.Description}
                />
            ))}
        </FormGroup>
    );

    return (
        <Box
            component="fieldset"
            sx={{
                border: "1px solid #ccc",
                padding: 2,
                borderRadius: "5px",
                marginBottom: 1,
            }}
        >
            <legend style={{ padding: "0 10px", fontSize: "1.3rem" }}>
                {fieldName}
            </legend>
            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                    {renderWeaponColumn(column1)}
                </Grid>
                <Grid item xs={12} sm={4}>
                    {renderWeaponColumn(column2)}
                </Grid>
                <Grid item xs={12} sm={4}>
                    {renderWeaponColumn(column3)}
                </Grid>
            </Grid>
        </Box>
    );
};

export default ArrestArmed;
