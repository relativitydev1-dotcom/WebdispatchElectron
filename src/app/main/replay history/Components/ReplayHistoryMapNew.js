import 'leaflet/dist/leaflet.css';
import { Circle, MapContainer, } from 'react-leaflet';
import VectorTileLayer from 'react-leaflet-vector-tile-layer';
import { Card, Typography } from '@mui/material';
import {
    getLocalOffset,
    isEmptyOrNull,
    IsCheckLatLangEmptyOrZero,
    getCityExtentsByCoordinate,
    getCountyExtentsByCoordinate,
    calculateHeading,
    isValidCoordinate
} from "../../utils/utils";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import moment from "moment";
import FuseUtils from "@fuse/utils";
import * as L from "leaflet";
import 'leaflet-timedimension';
import 'leaflet-rotatedmarker';

let data = require("../data.json");

const speedMode = {
    position: "absolute",
    top: 180,
    right: 490,
    padding: 3,
    zIndex: 400,
};

var prevLatLng = []

function ReplayHistoryMapNew(props) {
    const [unitSpeed, setUnitSpeed] = React.useState(0);
    const [unitId, setUnitId] = React.useState("");
    const [styleUrl, setStyleUrl] = useState(null);
    const [circleMarker, setCircleMarker] = useState(null);
    const [unitLevelZoomBound, setUnitLevelZoomBound] = React.useState([]);
    const [rectangleLayer, setRectangleLayer] = useState(null);
    const mapRef = useRef(null);

    const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));

    const user = useSelector(({ auth }) => auth.user);
    const replaySearchDataCalls = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByCalls);
    const replayHistoryByUnit = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replayHistoryByUnit);
    const replaySearchDataUnit = useSelector(({ dispatchCallReducer }) => dispatchCallReducer.replaySearch.replaySearchByUnit);

    useEffect(() => {
        if (props.darkMode) {
            setStyleUrl(require('../../stadiaMapJson/osm_bright_dark.json'));
        } else {
            setStyleUrl(require('../../stadiaMapJson/osm_bright.json'));
        }
    }, [props.darkMode]);


    // Helper function to filter and map replay history
    const processReplayHistory = (unitID, replayHistory, index) => {
        const validHistory = replayHistory.filter(
            (res) => res.unitID === unitID && isValidCoordinate(res.latitude, res.longitude)
        );

        if (validHistory.length === 0) return null;

        const coordinates = validHistory.map((res) => [res.longitude, res.latitude]);
        // Add a dummy point for single-point coordinates
        if (coordinates.length === 1) {
            coordinates.push([
                coordinates[0][0] + 0.0000001,
                coordinates[0][1] + 0.0000001,
            ]);
        }

        return {
            feature: {
                type: "Feature",
                jsonId: index,
                properties: {
                    unitId: validHistory[0].unitID,
                    name: validHistory[0].unitName,
                    unitBranchType: validHistory[0].unitBranchType,
                    times: index === 0
                        ? validHistory.map((res) =>
                            moment(res.messageDateTime).add(getLocalOffset())
                        ) : props.isPlay
                            ? validHistory.map((res) =>
                                moment(res.messageDateTime).add(getLocalOffset())
                            )
                            : unitID === props.selectedIUnitID
                                ? validHistory.map((res) =>
                                    moment(res.messageDateTime).add(getLocalOffset())
                                )
                                : moment(validHistory[0].messageDateTime),
                    speed: index === 0
                        ? validHistory.map((res) => res.speed)
                        : props.isPlay
                            ? validHistory.map((res) => res.speed)
                            : unitID === props.selectedIUnitID
                                ? validHistory.map((res) => res.speed)
                                : props.replayHistory
                                    .filter((res) => res.unitID === unitID)
                                    .map((res) => res.speed),
                    officerName: validHistory.map((res) => res.officerName),
                    heading: validHistory.map((res) => res.heading),
                },
                geometry: {
                    type: "LineString",
                    coordinates: coordinates,
                },
            },
            chartData: {
                options: {
                    annotations: {
                        points: [
                            {
                                x: moment(validHistory[0].messageDateTime)
                                    .add(getLocalOffset())
                                    .toDate()
                                    .getTime(),
                                y: validHistory[0].speed,
                                marker: {
                                    size: 8,
                                    fillColor: "#fff",
                                    strokeColor: "red",
                                    radius: 2,
                                },
                                label: {
                                    borderColor: "#FF4560",
                                    offsetY: 0,
                                    style: {
                                        color: "#fff",
                                        background: "#FF4560",
                                    },
                                    text: "Point Annotation",
                                },
                            },
                        ],
                    },
                    labels: validHistory.map((val) =>
                        moment(val.messageDateTime).add(getLocalOffset()).format()
                    ),
                },
                series: [
                    {
                        data: validHistory.map((val) => val.speed),
                    },
                ],
            },
        };
    };

    const createGeoJsonData = () => {
        // Initialize GeoJSON data
        data = { features: [], type: "FeatureCollection" };

        if (props.showSelected) {
            // Process selected unit replay history
            const selectedResult = processReplayHistory(
                props.selectedIUnitID,
                props.replayHistory,
                0
            );

            if (selectedResult) {
                data.features.push(selectedResult.feature);
                props.setLineChartData(selectedResult.chartData);
            }
        } else {
            props.lstUnits.forEach((unitID, i) => {
                const unitResult = processReplayHistory(unitID, props.replayHistory, i);
                if (unitResult) {
                    data.features.push(unitResult.feature);
                }
            });
        }

        // Additional actions
        if (replaySearchDataUnit.length > 0) {
            props.filterUnits;
        }
        // Call createReplayMap with updated data
        createReplayMap();
    }

    useEffect(() => {
        if (props.replayHistory.length > 0) {
            createGeoJsonData();
        }
    }, [replaySearchDataUnit,
        props.replayHistory,
        props.selectedIUnitID,
        props.darkMode,
        styleUrl,
        props.lstUnits,
        props.isPlay,
        props.showSelected,
        props.cityCountyRadioValue
    ]);

    const setColor = (feature) => {
        return (
            feature.properties.unitId &&
            props.unitColor.length > 0 &&
            props.unitColor.filter((x) => x.unitID === feature.properties.unitId)[0].color
        );
    }


    const addGeoJSONLayer = (map, data) => {
        let indexArray = data.features.map(value => ({ index: 0, unitId: value.properties.unitId }));

        // Set the maximum speed
        props.setMaxSpeed(Math.max(...data.features.map(feature => Math.max(...feature.properties.speed))));

        // Function to create a marker

        const createMarker = (latLng, icon, heading, tooltipText) => {
            const adjustedHeading =
                heading !== 0
                    ? parseFloat(heading - 90) || 0
                    : prevLatLng
                        ? calculateHeading(prevLatLng, latLng) - 90 || 0
                        : 0;

            const marker = L.marker([latLng.lat, latLng.lng], {
                icon: L.icon({
                    iconUrl: icon,
                    iconSize: [40, 40],
                    iconAnchor: [20, 20],
                }),
                rotationAngle: adjustedHeading,
                rotationOrigin: "center center",
            })
                .bindTooltip(tooltipText, {
                    permanent: true,
                    direction: "top",
                    className: "noPadding",
                })
                .addTo(map);

            prevLatLng = latLng // Update prevLatLng state
            return marker;
        };

        // Build the GeoJSON layer
        const geoJSONLayer = L.geoJSON(data, {
            style: feature => ({
                weight: 6,
                opacity: 1,
                color: setColor(feature),
                fillOpacity: 1,
                fillColor: FuseUtils.randomMatColor(),
            }),
            pointToLayer: (feature, latLng) => {
                const { unitId, officerName, speed, unitBranchType, heading, last } = feature.properties;

                // Update map view for the selected feature
                if (unitId === props.selectedIUnitID && !props.isPlay) {
                    map.setView([latLng.lat, latLng.lng], 15);
                }

                // Handle marker creation and data updates
                const unitIndex = indexArray.find(value => value.unitId === unitId);
                const currentIndex = unitIndex ? unitIndex.index : 0;

                const icon = getMapIconUrl(unitBranchType);
                const tooltipText = `${officerName[currentIndex] || "Unknown"} - Speed: ${speed[currentIndex] || 0}`;

                const marker = createMarker(latLng, icon, heading[currentIndex] || 0, tooltipText);

                // Cycle index for the next marker
                if (unitIndex) {
                    unitIndex.index = (currentIndex + 1) % speed.length;
                }

                // Update line chart data
                props.setLineChartData({
                    options: {
                        annotations: {
                            points: [
                                {
                                    x: moment(props.replayHistory[0]?.messageDateTime)
                                        .add(getLocalOffset())
                                        .toDate()
                                        .getTime(),
                                    y: props.replayHistory[0]?.speed || 0,
                                    marker: {
                                        size: 8,
                                        fillColor: "#fff",
                                        strokeColor: "red",
                                        radius: 2,
                                    },
                                    label: {
                                        borderColor: "#FF4560",
                                        offsetY: 0,
                                        style: {
                                            color: "#fff",
                                            background: "#FF4560",
                                        },
                                        text: "Speed: " + (speed[currentIndex] || 0),
                                    },
                                },
                            ],
                        },
                        labels: props.replayHistory.map(val =>
                            moment(val.messageDateTime).add(getLocalOffset()).format()
                        ),
                    },
                    series: [
                        {
                            data: props.replayHistory.map(val => val.speed),
                        },
                    ],
                });

                return marker;
            },
        });

        // Add time dimension layer
        const geoJSONTDLayer = L.timeDimension.layer.geoJson(geoJSONLayer, {
            updateTimeDimension: false,
            duration: "PT1H",
            updateTimeDimensionMode: "replace",
            addlastPoint: true,
        });

        // Add layers to the map and fit bounds
        geoJSONLayer.addTo(map);
        geoJSONTDLayer.addTo(map);

        setUnitLevelZoomBound(geoJSONLayer.getBounds());
        map.fitBounds(geoJSONLayer.getBounds());
    }


    const createReplayMap = async () => {
        const mymap = mapRef.current;
        if (mymap) {
            props.setMaxSpeed(0);
            // mymap.setView([35.83839, -90], 14);

            if (data.features.length > 0 && data.features[0].properties.unitId) {
                await addGeoJSONLayer(mymap, data);
            }

            props.selectedCallId > 0
                ? setCircleMarker([
                    replaySearchDataCalls.find((x) => x.callID === props.selectedCallId)
                        .callLatitude,
                    replaySearchDataCalls.find((x) => x.callID === props.selectedCallId)
                        .callLongitude,
                ])
                : setCircleMarker(null);
        }
    };

    const getMapIconUrl = (type) => {
        if (isEmptyOrNull(type)) return require('../../mapIcon/arrow.svg');

        const unitIcon = user.data.supportedUnitTypeList?.filter(
            (x) => x.rpsCode.toLowerCase() === type.toLowerCase()
        ) || [];

        if (unitIcon.length > 0) return unitIcon[0].iconUrl;

        const defaultUnitTypeIcon = user.data.defaultSupportedUnitTypesList?.filter(
            (x) => x.rpsCode.toLowerCase() === type.toLowerCase()
        ) || null;

        return defaultUnitTypeIcon?.[0]?.iconUrl || require('../../mapIcon/arrow.svg');
    };

    useEffect(() => {
        if (props.replayHistory.length > 0) {
            adjustMapBoundByCityOrCounty(props.replayHistory.filter((res) => res.unitID === props.selectedIUnitID)[0]);
        }
    }, [props.cityCountyRadioValue]);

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
        const map = mapRef.current;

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
        if (map) {
            // Handle City or County bounds
            if (props.cityCountyRadioValue === "CITY") {
                handleRemoveRectangle()
                const cityBounds = await getCityExtentsByCoordinate(lng, lat);
                if (cityBounds) {
                    const bounds = cityBounds.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
                    mapRef.current.flyToBounds(bounds, { padding: [100, 100] });
                    addPolygonForZoomLevelBoundary(bounds)
                }
            } else if (props.cityCountyRadioValue === "COUNTY") {
                handleRemoveRectangle()
                const countyBounds = await getCountyExtentsByCoordinate(lng, lat);
                if (countyBounds) {
                    const bounds = countyBounds.geometry.coordinates[0].map(([lng, lat]) => [lat, lng]);
                    mapRef.current.flyToBounds(bounds, { padding: [100, 100] });
                    addPolygonForZoomLevelBoundary(bounds)
                }
            } else if (props.cityCountyRadioValue === "UNITZOOM" && unitLevelZoomBound) {
                handleRemoveRectangle();
                mapRef.current.flyToBounds(unitLevelZoomBound, { padding: [50, 50] });
            } else {
                setZoomWithDefaultLocation();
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
    };

    return (
        <>
            <MapContainer
                ref={mapRef}
                center={!isEmptyOrNull(replaySearchDataCalls)
                    ? [replaySearchDataCalls[0].callLatitude, replaySearchDataCalls[0].callLongitude]
                    : !isEmptyOrNull(replayHistoryByUnit)
                        ? [replayHistoryByUnit[0].latitude, replayHistoryByUnit[0].longitude]
                        : [35.83839, -90]
                }
                zoom={14}
                timeDimension={true}
                attributionControl={false}
                timeDimensionControl={true}
                style={{ height: window.innerHeight - 226 }}
            >
                <VectorTileLayer
                    styleUrl={styleUrl}
                />

                {
                    circleMarker && (
                        <Circle
                            center={circleMarker}
                            pathOptions={{ color: "red", fillColor: "#f03", fillOpacity: 0.3 }}
                            radius={50}
                        />
                    )
                }
            </MapContainer>
            {
                unitId !== "" && (
                    <Card variant="outlined" style={speedMode}>
                        <Typography
                            className="text-12 mx-12 font-bold logo-text"
                            color="inherit"
                        >
                            {unitId}'s speed:{" "}
                            <span
                                className="text-18 mx-6 font-bold logo-text"
                                color="inherit"
                            >
                                {unitSpeed}
                            </span>
                        </Typography>
                    </Card>
                )
            }
        </>

    );
}

export default ReplayHistoryMapNew;
