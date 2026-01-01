import { Backdrop } from "@mui/material";
import React, { useEffect, useState } from "react";
import FuseLoading from "@fuse/core/FuseLoading";

const Loader = (props) => {
    return (
        <Backdrop
            open={props.loading}
            sx={{
                position: 'absolute',
                zIndex: 1000,
                backgroundColor: 'rgba(0, 0, 0, 0.3)' 
            }}
        >
            <FuseLoading variant="determinate" />
        </Backdrop>
    );
};

export default Loader;
