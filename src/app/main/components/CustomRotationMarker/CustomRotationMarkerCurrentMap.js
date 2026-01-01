import React, { useState, useEffect, useRef } from 'react';
import "leaflet-rotatedmarker";
import 'leaflet/dist/leaflet.css';
import { Marker, Tooltip, } from 'react-leaflet';
import './CustomRotationMarker.css';

const CustomRotationMarkerCurrentMap = ({ position, heading, url, tooltipValue, item, handleMarkerParentClick, unitType, permantTooltip }) => {
    const markerRef = useRef();

    useEffect(() => {
        if (markerRef.current) {
            markerRef.current.setRotationAngle(parseFloat(heading - 90));
        }
    }, [heading]);

    const handleMarkerClick = (markerData) => {
        handleMarkerParentClick(markerData)
    }

    return (
        <Marker position={position} ref={markerRef} icon={url} eventHandlers={{ click: () => handleMarkerClick(item) }}>
            {unitType === "EMS" ?
                <Tooltip direction="top" offset={[0, -20]} opacity={1} permanent>
                    <span>{tooltipValue}</span>
                </Tooltip>
                :
                <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                    <span>{tooltipValue}</span>
                </Tooltip>
            }
        </Marker>
    );
};

export default CustomRotationMarkerCurrentMap;