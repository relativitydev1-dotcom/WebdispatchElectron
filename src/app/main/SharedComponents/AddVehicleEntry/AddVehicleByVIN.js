import { Box } from "@mui/system";
import React from "react";
import { useSelector } from "react-redux";
import Loader from "../Loader/Loader";

const AddVehicleByVIN = (props) => {
    const vehicleLoader = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.vehicleLoader);
    return (
        <div style={{ position: 'relative' }}>
            <Loader loading={vehicleLoader} />
            <form >
                <Box sx={{
                    border: '1px solid lightgrey',
                    borderTop: 0,
                    borderRadius: '2px',
                    paddingBottom: '50px',
                    paddingLeft: '20px', paddingRight: '20px', paddingTop: '20px'
                }}
                >
                </Box>
            </form>
        </div>
    );
}

export default AddVehicleByVIN;