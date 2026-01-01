import React, { useState, useEffect, useRef } from 'react';
import "leaflet-rotatedmarker";
import 'leaflet/dist/leaflet.css';
import { Marker, Tooltip, } from 'react-leaflet';
import './CustomRotationMarker.css';

const PoliceRotationMarker = ({ position, heading, url, tooltipValue, item, handleMarkerParentClick }) => {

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
            <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                <span>{tooltipValue}</span>
            </Tooltip>
        </Marker>
    );
};

export default PoliceRotationMarker;