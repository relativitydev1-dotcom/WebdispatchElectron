import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
// import * as L from 'leaflet';
import { MapContainer, Marker, Popup, Tooltip, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { isEmptyOrNull, getCityExtentsByCoordinate, getCountyExtentsByCoordinate, IsCheckLatLangEmptyOrZero } from '../../utils/utils';
import VectorTileLayer from 'react-leaflet-vector-tile-layer';

let unitzoomlevelData = null;

function AllCallMap(props) {
    // //For Auto resize browser
    const [windowHeight, setWindowHeight] = useState(window.innerHeight)
    const [refreshMap, setRefreshMap] = useState(false);
    const setWindowDimensions = () => {
        setWindowHeight(window.innerHeight)
    }

    useEffect(() => {
        window.addEventListener('resize', setWindowDimensions);
        return () => {
            window.removeEventListener('resize', setWindowDimensions)
        }
    }, [])

    useEffect(() => {
        setRefreshMap(props.refreshMap)
    }, [props.refreshMap]);

    let customIcon = L.icon({
        iconUrl: require('../../mapIcon/red-white.png'),
        iconSize: [20, 30]
    });

    let customIconForSelectedCall = L.icon({
        iconUrl: require('../../mapIcon/blue-white.png'),
        iconSize: [20, 30]
    });

    const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));
    const { darkMode, callInfo, cityCountyRadioValue, mapHeight, centerRef, selectedCall } = props;
    console.log('callInfo', callInfo);
    const [styleUrl, setStyleUrl] = useState(null);
    const [rectangleLayer, setRectangleLayer] = useState(null);

    const mapRef = useRef(null);

    useEffect(() => {
        if (darkMode) {
            setStyleUrl(require('../../stadiaMapJson/osm_bright_dark.json'));
        } else {
            setStyleUrl(require('../../stadiaMapJson/osm_bright.json'));
        }
    }, [darkMode]);

    useEffect(() => {
        if (!isEmptyOrNull(callInfo) && callInfo[0]) {
            adjustMapBoundByCityOrCounty(callInfo[0]);
        }
    }, [cityCountyRadioValue]);

    useEffect(() => {
        if (!isEmptyOrNull(callInfo)) {
            if (mapRef.current) {
                // Filter out calls with invalid coordinates
                const validCalls = callInfo.filter(call =>
                    call.isGeoLocated &&
                    !IsCheckLatLangEmptyOrZero(call.latitude) &&
                    !IsCheckLatLangEmptyOrZero(call.longitude)
                );

                if (validCalls.length > 0) {
                    const bounds = L.latLngBounds(validCalls.map(marker => [marker.latitude, marker.longitude]));
                    unitzoomlevelData = bounds;

                    // Automatically fit map to show all markers
                    if (cityCountyRadioValue === "UNITZOOM" || !cityCountyRadioValue) {
                        mapRef.current.flyToBounds(bounds, { padding: [50, 50] });
                    }
                }
            }
        }
    }, [callInfo]);

    const handleRemoveRectangle = () => {
        if (rectangleLayer && mapRef.current) {
            // Remove the rectangle layer from the map
            mapRef.current.removeLayer(rectangleLayer);
            setRectangleLayer(null); // Clear the state
        }
    };

    const addPolygonForZoomLevelBoundary = (bounds) => {
        const rectangle = L.polygon(bounds, {
            color: 'blue', // Boundary color
            weight: 2, // Line thickness
            fillColor: 'rgba(0, 0, 255, 0.2)', // Fill color with transparency
            fillOpacity: 0.2, // Transparency level
        }).addTo(mapRef.current);
        setRectangleLayer(rectangle)
    }

    const adjustMapBoundByCityOrCounty = async (setSelectedCallZoom) => {
        if (!setSelectedCallZoom) {
            setZoomWithDefaultLocation();
            return;
        }
        const { longitude, latitude, callUnits } = setSelectedCallZoom;

        // Determine the longitude and latitude
        let lng = longitude;
        let lat = latitude;

        if (!lng || !lat) {
            lng = callUnits?.[0]?.longitude || longitude;
            lat = callUnits?.[0]?.latitude || latitude;
        }

        // Check if coordinates are valid
        if (IsCheckLatLangEmptyOrZero(lng) || IsCheckLatLangEmptyOrZero(lat)) {
            setZoomWithDefaultLocation();
            return;
        }

        // Handle City or County bounds
        if (cityCountyRadioValue === "CITY") {
            handleRemoveRectangle()
            const cityBounds = await getCityExtentsByCoordinate(lng, lat);
            if (cityBounds) {
                const bounds = cityBounds.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
                mapRef.current.flyToBounds(bounds, { padding: [100, 100] });
                addPolygonForZoomLevelBoundary(bounds)
            }
        } else if (cityCountyRadioValue === "COUNTY") {
            handleRemoveRectangle()
            const countyBounds = await getCountyExtentsByCoordinate(lng, lat);
            if (countyBounds) {
                const bounds = countyBounds.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
                mapRef.current.flyToBounds(bounds, { padding: [100, 100] });
                addPolygonForZoomLevelBoundary(bounds)
            }
        } else if (cityCountyRadioValue === "UNITZOOM" && unitzoomlevelData) {
            handleRemoveRectangle()
            mapRef.current.flyToBounds(unitzoomlevelData, { padding: [50, 50] });

        } else {
            setZoomWithDefaultLocation();
        }
    };

    const setZoomWithDefaultLocation = async () => {
        if (defaultlatlan !== null && defaultlatlan !== undefined) {
            if (!isEmptyOrNull(mapRef.current)) {
                mapRef.current.fitBounds([
                    [defaultlatlan.MinY, defaultlatlan.MinX],
                    [defaultlatlan.MaxY, defaultlatlan.MaxX]
                ], { padding: [50, 50] });
            }
        }
    }

    // Fix half-loaded map when toggling visibility
    const ResizeHandler = () => {
        const map = useMap();
        useEffect(() => {
            map.invalidateSize();
        }, [map]);
        return null;
    };

    return (
        <>
            <MapContainer ref={mapRef} key={props.mapKey}
                center={(!isEmptyOrNull(callInfo[0]?.latitude) &&
                    !isEmptyOrNull(callInfo[0]?.longitude)) ?
                    [callInfo[0]?.latitude, callInfo[0]?.longitude] :
                    [defaultlatlan.MinY, defaultlatlan.MinX]}
                zoom={11}
                style={{ height: windowHeight - mapHeight }}
                attributionControl={false}>
                <VectorTileLayer
                    styleUrl={styleUrl}
                />
                <ResizeHandler />
                {/* Render all points */}
                {
                    callInfo
                        .filter(call => call.isGeoLocated && !IsCheckLatLangEmptyOrZero(call.latitude) && !IsCheckLatLangEmptyOrZero(call.longitude))
                        .map((name, index) => (
                            !isEmptyOrNull(selectedCall) ? name.callID !== selectedCall.callID &&
                                <Marker key={index} position={[name.latitude, name.longitude]} icon={customIcon}>
                                    <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                                        <span>{`${name.callType} - ${name.callLocation}`}</span>
                                    </Tooltip>
                                    {/* <Popup>{`Point ${index + 1}`}</Popup> */}
                                </Marker>
                                :
                                <Marker key={index} position={[name.latitude, name.longitude]} icon={customIcon}>
                                    <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                                        <span>{`${name.callType} - ${name.callLocation}`}</span>
                                    </Tooltip>
                                    {/* <Popup>{`Point ${index + 1}`}</Popup> */}
                                </Marker>

                        ))
                }
                {!isEmptyOrNull(selectedCall) &&
                    selectedCall.isGeoLocated &&
                    !IsCheckLatLangEmptyOrZero(selectedCall.latitude) &&
                    !IsCheckLatLangEmptyOrZero(selectedCall.longitude) &&
                    <Marker position={[selectedCall.latitude, selectedCall.longitude]} icon={customIconForSelectedCall}>
                        <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                            <span>{`${selectedCall.callType} - ${selectedCall.callLocation}`}</span>
                        </Tooltip>
                        {/* <Popup>{`Point ${index + 1}`}</Popup> */}
                    </Marker>
                }
            </MapContainer >


        </>
        // <div id="CallMapleaflet" style={{ height: windowHeight - mapHeight }}></div>
    );
}

export default AllCallMap;
