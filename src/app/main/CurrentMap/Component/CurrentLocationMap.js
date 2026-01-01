import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import L from "leaflet";
import "leaflet-rotatedmarker";
import 'leaflet/dist/leaflet.css';
import { MapContainer, CircleMarker, Marker, Tooltip } from 'react-leaflet';
import { isEmptyOrNull, IsCheckLatLangEmptyOrZero, getCountyExtentsByCoordinate, getCityExtentsByCoordinate, getStadiaMap } from '../../utils/utils';
import './CurrentLocationMap.css';
import CustomRotationMarkerCurrentMap from '../../components/CustomRotationMarker/CustomRotationMarkerCurrentMap';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';
import VectorTileLayer from 'react-leaflet-vector-tile-layer';

let unitzoomlevelData = null;
let longitude = null;
let latitude = null;

function CurrentLocationMap(props) {
    // //For Auto resize browser
    const [windowWidth, setWindowWidth] = useState(window.innerWidth)
    const [windowHeight, setWindowHeight] = useState(window.innerHeight)

    const setWindowDimensions = () => {
        setWindowWidth(window.innerWidth)
        setWindowHeight(window.innerHeight)
    }

    useEffect(() => {
        window.addEventListener('resize', setWindowDimensions);
        return () => {
            window.removeEventListener('resize', setWindowDimensions)
        }
    }, [])

    var customIcon = L.icon({
        iconUrl: require('../../mapIcon/arrow.svg'),
        iconSize: [20, 30]
    });

    const user = useSelector(({ auth }) => auth.user);
    const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));
    const { darkMode, callLocations, refreshMap, data, selectedCall, mapHeight, cityCountyRadioValue, markarData } = props;
    const center = !isEmptyOrNull(markarData) ? [markarData.latitude, markarData.longitude] : !isEmptyOrNull(callLocations) ? [callLocations.latitude, callLocations.longitude] : [defaultlatlan.MinY, defaultlatlan.MinX];
    const [zoomLevel, setZoomLevel] = useState(11);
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
        if (selectedCall !== undefined) {
            adjustMapBoundByCityOrCounty(selectedCall);
        }
    }, [cityCountyRadioValue]);

    useEffect(() => {
        if (!isEmptyOrNull(markarData) && mapRef.current) {
            mapRef.current.setView(center, mapRef.current.getZoom());
        }
    }, [markarData]);

    useEffect(() => {
        if (!isEmptyOrNull(data)) {
            if (mapRef.current) {
                const filterUnit = data.filter(x => x.hasLocation === true)
                const bounds = filterUnit.length > 0 ? L.latLngBounds(filterUnit.map(marker => [marker.latitude, marker.longitude])) : [callLocations.latitude, callLocations.longitude];
                unitzoomlevelData = bounds;
            }
        }
    }, [data]);

    function getMapIconUrl(unit) {
        // Default icon URL
        const defaultUrl = require('../../mapIcon/red-white.png');

        // Return default icon if unitType is empty or null
        if (isEmptyOrNull(unit.unitType)) {
            return createCustomIcon(defaultUrl);
        }

        const { supportedUnitTypeList, defaultSupportedUnitTypesList } = user.data || {};
        const unitTypeKey = unit.unitType.toLowerCase();

        // Fetch URL from supported or default unit type lists
        const url =
            getIconUrl(supportedUnitTypeList, unit, unitTypeKey) ||
            getIconUrl(defaultSupportedUnitTypesList, unit, unitTypeKey) ||
            defaultUrl;

        return createCustomIcon(url);
    }

    function getIconUrl(unitTypeList, unit, unitTypeKey) {
        if (!unitTypeList) return null;

        // Special handling for EMS unit type
        if (unitTypeKey === "ems") {
            if (unit.callNumber) return getUnitIconUrl(unitTypeList, "emsoncall");
            if (unit.inService) return getUnitIconUrl(unitTypeList, "emsavail");
            return getUnitIconUrl(unitTypeList, "emsunavail");
        }

        // General case for other unit types
        return getUnitIconUrl(unitTypeList, unitTypeKey);
    }

    function getUnitIconUrl(list, rpsCode) {
        const unitIcon = list.find(x => x.rpsCode.toLowerCase() === rpsCode);
        return unitIcon ? unitIcon.iconUrl : null;
    }

    function createCustomIcon(url) {
        return L.icon({
            iconUrl: url,
            iconSize: [30, 30],
            iconAnchor: [16, 16],
        });
    }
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
                addPolygonForZoomLevelBoundary(bounds);
                if (!isEmptyOrNull(mapRef.current)) {
                    mapRef.current.flyToBounds(bounds, { padding: [100, 100] });
                }

            }
        } else if (cityCountyRadioValue === "COUNTY") {
            handleRemoveRectangle()
            const countyBounds = await getCountyExtentsByCoordinate(lng, lat);
            if (countyBounds) {
                const bounds = countyBounds.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
                addPolygonForZoomLevelBoundary(bounds);
                if (!isEmptyOrNull(mapRef.current)) {
                    mapRef.current.flyToBounds(bounds, { padding: [100, 100] });
                }
            }
        } else if (cityCountyRadioValue === "UNITZOOM" && unitzoomlevelData) {
            handleRemoveRectangle();
            if (!isEmptyOrNull(mapRef.current)) {
                mapRef.current.flyToBounds(unitzoomlevelData, { padding: [50, 50] });
            }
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

    const handleMarkerClick = (markerData) => {
        props.handleMarkerClick(markerData)
    }

    return (
        <>
            {isEmptyOrNull(markarData) ?
                <>
                    {!isEmptyOrNull(callLocations) ?
                        <MapContainer key={refreshMap} ref={mapRef} center={center} zoom={zoomLevel} style={{ height: windowHeight - props.mapHeight }} attributionControl={false}>
                            <VectorTileLayer
                                styleUrl={styleUrl}
                            />
                            {data.length > 0 && data.map((name, index) => {
                                return (
                                    <>
                                        {name.dispatchNumber !== undefined && name.dispatchNumber !== "" ?
                                            <ErrorBoundary
                                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CustomRotationMarkerCurrentMap" />}
                                                onReset={() => { }}>
                                                <CustomRotationMarkerCurrentMap
                                                    item={name}
                                                    handleMarkerParentClick={handleMarkerClick}
                                                    position={[name.latitude, name.longitude]}
                                                    heading={name.heading}
                                                    url={getMapIconUrl(name)}
                                                    tooltipValue={name.displayName}
                                                    unitType={name.unitType}
                                                ></CustomRotationMarkerCurrentMap>
                                            </ErrorBoundary>
                                            :
                                            <>
                                                <Marker key={index} position={[name.latitude, name.longitude]} icon={getMapIconUrl(name)}>
                                                    <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                                                        <span>{name.callLocation}</span>
                                                    </Tooltip>

                                                </Marker>
                                                <CircleMarker center={[name.latitude, name.longitude]} radius={15} color="red">
                                                </CircleMarker>
                                            </>
                                        }
                                    </>
                                );
                            })}
                        </MapContainer>
                        :
                        <MapContainer ref={mapRef} center={center} zoom={11} style={{ height: windowHeight - props.mapHeight }} attributionControl={false}>
                            <VectorTileLayer
                                styleUrl={styleUrl}
                            />
                            <>
                                {!isEmptyOrNull(callLocations) &&
                                    <Marker position={[callLocations.latitude, callLocations.longitude]} icon={customIcon}>
                                    </Marker>
                                }
                            </>
                        </MapContainer>
                    }
                </>
                :
                <MapContainer key={props.refreshMap} ref={mapRef} center={center} zoom={16} style={{ height: windowHeight - mapHeight }} attributionControl={false}>
                    <VectorTileLayer
                        styleUrl={styleUrl}
                    />
                    {data.length > 0 && data.map((name, index) => {
                        return (
                            <ErrorBoundary
                                FallbackComponent={(props) => <ErrorPage {...props} componentName="CustomRotationMarkerCurrentMap" />}
                                onReset={() => { }}>
                                <CustomRotationMarkerCurrentMap
                                    item={name}
                                    handleMarkerParentClick={handleMarkerClick}
                                    position={[name.latitude, name.longitude]}
                                    heading={name.heading}
                                    url={getMapIconUrl(name)}
                                    tooltipValue={(name.dispatchNumber !== "" ? name.dispatchNumber : name.unitNumber) + "-" + name.displayName}
                                    unitType={name.unitType}
                                ></CustomRotationMarkerCurrentMap>
                            </ErrorBoundary>
                        );
                    })}
                </MapContainer>
            }
        </>
    );
}

export default CurrentLocationMap;
