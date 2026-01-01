import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import * as L from 'leaflet';
import "leaflet-rotatedmarker";
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Tooltip, Polyline, useMap } from 'react-leaflet';
import FuseUtils from '@fuse/utils';
import { getMapIcon, isEmptyOrNull, IsCallLocationEmpltyOrZero, IsCheckLatLangEmptyOrZero, getCityExtentsByCoordinate, getCountyExtentsByCoordinate } from '../../utils/utils';
import './CustomMarker.css';
import CustomRotationMarker from '../../components/CustomRotationMarker/CustomRotationMarker'
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from '../../SharedComponents/ErrorPage/ErrorPage';
import VectorTileLayer from "react-leaflet-vector-tile-layer";

let unitzoomlevelData = null;

function MobileDispatchMap(props) {
    // //For Auto resize browser
    const [windowWidth, setWindowWidth] = useState(window.innerWidth)
    const [windowHeight, setWindowHeight] = useState(window.innerHeight)

    const setWindowDimensions = () => {
        setWindowWidth(window.innerWidth)
        setWindowHeight(window.innerHeight)
    }
    const dispatch = useDispatch();

    useEffect(() => {
        window.addEventListener('resize', setWindowDimensions);
        return () => {
            window.removeEventListener('resize', setWindowDimensions)
        }
    }, [])

    var customIcon = L.icon({
        iconUrl: require('../../mapIcon/red-white.png'),
        iconSize: [20, 30]
    });

    const hydrantData = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.hydrantData);
    const replayHistoryByCall = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.dispatchCall.replayHistoryByCall);
    const user = useSelector(({ auth }) => auth.user);

    const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));
    const { selectedCall, darkMode, cityCountyRadioValue, callUnits, isHydrantShow, callLocations, refreshMap } = props;
    const [iscallPathFlag, setIsCallPathFlag] = React.useState(false);
    const [callReplayHistory, setCallReplayHistory] = useState([]);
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
        adjustMapBoundByCityOrCounty(selectedCall);
    }, [cityCountyRadioValue]);

    useEffect(() => {
        if (!isEmptyOrNull(callUnits) && mapRef.current) {
            const filterUnit = callUnits.filter(x => x.hasLocation === true);
            if (filterUnit.length > 0) {
                const bounds = L.latLngBounds(filterUnit.map(marker => [marker.latitude, marker.longitude]));
                unitzoomlevelData = bounds;
            } else if (callLocations?.latitude && callLocations?.longitude) {
                unitzoomlevelData = L.latLngBounds([[callLocations.latitude, callLocations.longitude]]);
            }
        }
    }, [callUnits]);

    useEffect(() => {
        if (!isEmptyOrNull(selectedCall) && mapRef.current) {
            setCallReplayHistory([]);
        }
    }, [selectedCall, callLocations]);

    useEffect(() => {
        const map = mapRef.current;
        if (!isEmptyOrNull(selectedCall) && map) {
            // If using modern Leaflet and not react-leaflet v1.x
            const lat = selectedCall?.latitude;
            const lng = selectedCall?.longitude;

            if (lat && lng) {
                map.setView([lat, lng], map.getZoom());
            }
        }
    }, [selectedCall, props.mapKey]);


    // State to track previous data to avoid unnecessary recalculations
    const [prevData, setPrevData] = useState({
        callId: null,
        unitCount: 0,
        unitIds: [],
        cityCountyRadioValue: null
    });

    // Memoize the current data to avoid unnecessary recalculations
    const currentData = useMemo(() => {
        const unitsWithLocation = callUnits ? callUnits.filter(unit => unit.hasLocation) : [];
        const unitIds = unitsWithLocation.map(unit => unit.unitID).sort().join(',');

        return {
            callId: selectedCall?._id,
            unitCount: unitsWithLocation.length,
            unitIds: unitIds,
            cityCountyRadioValue: cityCountyRadioValue
        };
    }, [selectedCall, callUnits, cityCountyRadioValue]);

    // Add to trigger the view calculations
    // For GPS unit Map View changes
    useEffect(() => {
        if (mapRef.current) {
            // Only recalculate if there's a meaningful change
            const shouldRecalculate =
                prevData.callId !== currentData.callId ||
                prevData.unitCount !== currentData.unitCount ||
                prevData.unitIds !== currentData.unitIds ||
                prevData.cityCountyRadioValue !== currentData.cityCountyRadioValue;

            if (shouldRecalculate) {
                calculateMapView(selectedCall, callUnits);
                setPrevData(currentData);
            }
        }
    }, [currentData, prevData, selectedCall, callUnits]);

    const calculateMapView = (selectedCall, callUnits) => {
        // Constants for minimum zoom
        const ZOOM_LEVEL_HALF_MILE = 14; // Approximate zoom level for half-mile view

        // Get current zoom level to preserve user's zoom when appropriate
        const currentZoom = mapRef.current.getZoom();

        // Case 1: No GPS location for call and no units with location
        if (IsCheckLatLangEmptyOrZero(selectedCall?.latitude) &&
            (!callUnits || callUnits.filter(unit => unit.hasLocation).length === 0)) {
            if (cityCountyRadioValue === "CITY") {
                handleCityView();
            } else {
                handleCountyView();
            }
            return;
        }

        // Case 2: Have GPS for both call and units
        if (!IsCheckLatLangEmptyOrZero(selectedCall?.latitude) &&
            callUnits && callUnits.filter(unit => unit.hasLocation).length > 0) {
            const unitsWithLocation = callUnits.filter(unit => unit.hasLocation);
            const bounds = L.latLngBounds([
                [selectedCall.latitude, selectedCall.longitude],
                ...unitsWithLocation.map(unit => [unit.latitude, unit.longitude])
            ]);

            // Ensure minimum zoom level but don't zoom out if user has zoomed in further
            mapRef.current.fitBounds(bounds, {
                padding: [50, 50],
                maxZoom: Math.max(currentZoom, ZOOM_LEVEL_HALF_MILE)
            });
            return;
        }

        // Case 3: Have GPS for call but no units with location
        if (!IsCheckLatLangEmptyOrZero(selectedCall?.latitude)) {
            // Use current zoom if it's more zoomed in than our default
            const zoomToUse = currentZoom > ZOOM_LEVEL_HALF_MILE ? currentZoom : ZOOM_LEVEL_HALF_MILE;

            mapRef.current.setView(
                [selectedCall.latitude, selectedCall.longitude],
                zoomToUse
            );
            return;
        }

        // Case 4: No GPS for call but have units with location
        if (IsCheckLatLangEmptyOrZero(selectedCall?.latitude) &&
            callUnits && callUnits.filter(unit => unit.hasLocation).length > 0) {
            const unitsWithLocation = callUnits.filter(unit => unit.hasLocation);

            if (unitsWithLocation.length === 1) {
                // Single unit case - preserve zoom if user has zoomed in further
                const zoomToUse = currentZoom > ZOOM_LEVEL_HALF_MILE ? currentZoom : ZOOM_LEVEL_HALF_MILE;

                mapRef.current.setView(
                    [unitsWithLocation[0].latitude, unitsWithLocation[0].longitude],
                    zoomToUse
                );
            } else {
                // Multiple units case
                const bounds = L.latLngBounds(
                    unitsWithLocation.map(unit => [unit.latitude, unit.longitude])
                );
                mapRef.current.fitBounds(bounds, {
                    padding: [50, 50],
                    maxZoom: Math.max(currentZoom, ZOOM_LEVEL_HALF_MILE)
                });
            }
            return;
        }
    };

    // Add these helper functions
    const handleCityView = async () => {
        if (!isEmptyOrNull(mapRef.current)) {
            const cityBounds = await getCityExtentsByCoordinate(defaultlatlan.MinX, defaultlatlan.MinY);
            if (cityBounds) {
                const bounds = cityBounds.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
                if (bounds) {
                    mapRef?.current.flyToBounds(bounds, { padding: [100, 100] });
                }
            }
        }
    };

    const handleCountyView = async () => {
        const mapInstance = mapRef?.current;
        if (!mapInstance || !defaultlatlan?.MinX || !defaultlatlan?.MinY) return;

        try {
            const countyBounds = await getCountyExtentsByCoordinate(defaultlatlan.MinX, defaultlatlan.MinY);
            const coordinates = countyBounds?.geometry?.coordinates?.[0];

            if (Array.isArray(coordinates) && coordinates.length) {
                const bounds = coordinates?.map(([lng, lat]) => [lat, lng]);
                mapInstance?.flyToBounds(bounds, { padding: [100, 100] });
            }
        } catch (error) {
            console.error("Error fetching or setting county bounds:", error);
        }
    };

    function getMapIconUrl(type) {
        let url = "";
        if (!isEmptyOrNull(type)) {
            let unitIcon = user.data.supportedUnitTypeList !== undefined ?
                user.data.supportedUnitTypeList.filter(
                    x => x.rpsCode.toLowerCase() === type.toLowerCase()
                ) : [];
            if (unitIcon.length > 0) {
                url = unitIcon[0].iconUrl;
            }
            else {
                let defaultUnitTypeIcon = user.data.defaultSupportedUnitTypesList !== undefined ?
                    user.data.defaultSupportedUnitTypesList.filter(
                        x => x.rpsCode.toLowerCase() === type.toLowerCase()
                    ) : null;
                url = defaultUnitTypeIcon === null ? require('../../mapIcon/arrow.svg') : defaultUnitTypeIcon[0].iconUrl
            }
        }
        else {
            url = require('../../mapIcon/arrow.svg');
        }

        var customIcon = L.icon({
            iconUrl: url,
            iconSize: [30, 30],
            iconAnchor: [16, 16],
        });

        return customIcon;
    }

    function getHydrantIcon() {
        var customIcon = L.icon({
            iconUrl: getMapIcon("hydrant"),
            iconSize: [30, 30]
        });
        return customIcon;
    }

    useEffect(() => {
        if (replayHistoryByCall.length > 0) {
            let resArr = [];
            replayHistoryByCall.filter(function (item) {
                let i = resArr.findIndex(x => x.unitNumber === item.unitNumber);
                if (i <= -1) {
                    resArr.push(item);
                }
                return null;
            });
            setIsCallPathFlag(true);
            if (resArr.length > 0) {
                setCallReplayHistory(resArr);
            }
            else {
                setCallReplayHistory([]);
            }
        }
    }, [replayHistoryByCall]);

    const handleRemoveRectangle = () => {
        if (rectangleLayer && mapRef.current) {
            // Remove the rectangle layer from the map
            mapRef?.current?.removeLayer(rectangleLayer);
            setRectangleLayer(null); // Clear the state
        }
    };

    const addPolygonForZoomLevelBoundary = (bounds) => {
        const rectangle = L.polygon(bounds, {
            color: 'blue', // Boundary color
            weight: 2, // Line thickness
            fillColor: 'rgba(0, 0, 255, 0.2)', // Fill color with transparency
            fillOpacity: 0.2, // Transparency level
        }).addTo(mapRef?.current);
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
                mapRef?.current?.flyToBounds(bounds, { padding: [100, 100] });
                addPolygonForZoomLevelBoundary(bounds)
            }
        } else if (cityCountyRadioValue === "COUNTY") {
            handleRemoveRectangle()
            const countyBounds = await getCountyExtentsByCoordinate(lng, lat);
            if (countyBounds) {
                const bounds = countyBounds.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
                mapRef?.current?.flyToBounds(bounds, { padding: [100, 100] });
                addPolygonForZoomLevelBoundary(bounds)
            }
        } else if (cityCountyRadioValue === "UNITZOOM" && unitzoomlevelData) {
            handleRemoveRectangle()
            mapRef?.current?.flyToBounds(unitzoomlevelData, { padding: [50, 50] });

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
            {!isEmptyOrNull(callLocations) ?
                <MapContainer
                    ref={mapRef}
                    key={props.mapKey} // This forces a re-render
                    center={!isEmptyOrNull(callLocations) ?
                        [callLocations.latitude, callLocations.longitude] :
                        [defaultlatlan.MinY, defaultlatlan.MinX]}
                    zoom={17}
                    style={{ height: windowHeight - props.mapHeight, width: '99%' }}
                    attributionControl={false}
                >
                    <VectorTileLayer styleUrl={styleUrl} />
                    <ResizeHandler />
                    <>
                        {!isEmptyOrNull(callLocations) &&
                            <Marker position={[callLocations.latitude, callLocations.longitude]} icon={customIcon}>
                            </Marker>
                        }
                    </>
                    {callUnits.length > 0 && callUnits.map((name, index) => {
                        if (name.hasLocation === true && name.callStatus !== "Cleared" && !IsCallLocationEmpltyOrZero(name)) {
                            return (
                                <ErrorBoundary FallbackComponent={(props) => <ErrorPage {...props} componentName="CustomRotationMarker" />} onReset={() => { }}>
                                    <CustomRotationMarker
                                        item={name}
                                        position={[name.latitude, name.longitude]}
                                        heading={name.heading}
                                        url={getMapIconUrl(name.unitType)}
                                        tooltipValue={(name.dispatchNumber !== "" ? name.dispatchNumber : name.unitNumber) + "-" + name.displayName}
                                    ></CustomRotationMarker>
                                </ErrorBoundary>
                            );
                        }
                    })}
                    {isHydrantShow && hydrantData.length > 0 && hydrantData.map((name, index) => {
                        return (
                            <Marker key={index} position={[name.latitude, name.longitude]} icon={getHydrantIcon()}>
                                <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                                    {`${name.hydrantID}<br>${name.distance.toFixed(3)} mi`}
                                </Tooltip>
                            </Marker>
                        );
                    })
                    }
                    {callReplayHistory.length > 0 && iscallPathFlag && callReplayHistory.map((value, index) => {
                        const filterReplayHistory = replayHistoryByCall.filter(res => res.unitID === value.unitID)
                        const lastPoint = filterReplayHistory[filterReplayHistory.length - 1];
                        if (!isEmptyOrNull(lastPoint)) {
                            return (
                                <>
                                    <Marker key={index} position={[lastPoint.latitude, lastPoint.longitude]} icon={getMapIconUrl(value.unitBranchType)}>
                                    </Marker>
                                </>
                            );
                        }
                    })}
                    <>
                        {callReplayHistory.length > 0 && iscallPathFlag && callReplayHistory.map((value, index) => {
                            const filterReplayHistory = replayHistoryByCall.filter(res => res.unitID === value.unitID)
                            const position = filterReplayHistory.map(res => ([res.latitude, res.longitude]))
                            if (!isEmptyOrNull(position)) {
                                return (
                                    <Polyline positions={position} color={FuseUtils.randomMatColorV2()} weight={6} />
                                );
                            }

                        })
                        }
                    </>
                </MapContainer>
                :
                <MapContainer
                    ref={mapRef}
                    key={props.mapKey} // This forces a re-render
                    center={!isEmptyOrNull(callLocations)
                        ? [callLocations.latitude, callLocations.longitude]
                        : [defaultlatlan.MinY, defaultlatlan.MinX]}
                    zoom={11}
                    style={{ height: windowHeight - props.mapHeight }}
                    attributionControl={false}
                >
                    <VectorTileLayer styleUrl={styleUrl} />
                    <ResizeHandler />
                    <>
                        {!isEmptyOrNull(callLocations) &&
                            <Marker position={[callLocations.latitude, callLocations.longitude]} icon={customIcon}>
                            </Marker>
                        }
                    </>
                </MapContainer>
            }
        </>
    );
}

export default MobileDispatchMap;