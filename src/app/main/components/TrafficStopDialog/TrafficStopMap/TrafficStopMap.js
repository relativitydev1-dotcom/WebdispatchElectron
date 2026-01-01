import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapContainer, Marker, Popup, Tooltip, Polyline } from 'react-leaflet';
import * as L from 'leaflet';
import './TrafficStopMap.css';
import { isValidLocation } from 'src/app/main/utils/utils';
import VectorTileLayer from 'react-leaflet-vector-tile-layer';

function TrafficStopMap(props) {
    const { darkMode, startingLatitude, startingLongitude, refreshMap, endingLatitude, endingLongitude, closestLatitude, closestLongitude } = props;
    const dispatch = useDispatch();
    const mapRef = useRef(null);
    const [styleUrl, setStyleUrl] = useState(null);
    const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));
    const initialLocation = isValidLocation({ latitude: startingLatitude, longitude: startingLongitude }) ? [startingLatitude, startingLongitude] : [defaultlatlan.MinY, defaultlatlan.MinX];
    const closestLocation = isValidLocation({ latitude: closestLatitude, longitude: closestLongitude }) ? [closestLatitude, closestLongitude] : null
    const markStopLocation = isValidLocation({ latitude: endingLatitude, longitude: endingLongitude }) ? [endingLatitude, endingLongitude] : null;

    useEffect(() => {
        if (darkMode) {
            setStyleUrl(require('../../../stadiaMapJson/osm_bright_dark.json'));
        } else {
            setStyleUrl(require('../../../stadiaMapJson/osm_bright.json'));
        }
    }, [darkMode]);

    const createIconWithBadge = (badge, badgePosition = 'right') => {
        const iconUrl = require('../../../mapIcon/red-white.png');

        // Add custom CSS to handle badge positioning
        const badgeClass = badgePosition === 'left' ? 'badge-left' : 'badge-right';

        return L.divIcon({
            className: 'custom-icon',
            html: `
            <div class="icon-container">
              <img src="${iconUrl}" class="icon-image" />
              <div class="badge ${badgeClass}">${badge}</div>
            </div>
          `,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
        });
    };


    const [windowHeight, setWindowHeight] = useState(window.innerHeight)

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
        if (mapRef.current) {
            mapRef.current.setView(initialLocation, mapRef.current.getZoom());
        }
    }, [mapRef.current]);

    //const polylinePositions = [initialLocation, closestLocation]

    return (
        <>
            <MapContainer ref={mapRef} key={refreshMap} zoom={15} center={initialLocation} style={{ height: "400px" }} attributionControl={false}>
                <VectorTileLayer
                    styleUrl={styleUrl}
                />
                <>
                    {isValidLocation({ latitude: startingLatitude, longitude: startingLongitude }) &&
                        < Marker position={initialLocation} icon={createIconWithBadge(1, 'left')}>
                            <Tooltip direction="top" opacity={1}>
                                <span>{initialLocation}</span>
                            </Tooltip>
                        </Marker>
                    }

                    {closestLocation !== null &&
                        <Marker position={closestLocation} icon={createIconWithBadge("x")}>
                            <Tooltip direction="top" opacity={1}>
                                <span>{closestLocation}</span>
                            </Tooltip>
                        </Marker>
                    }

                    {markStopLocation !== null &&
                        <Marker
                            position={markStopLocation}
                            icon={createIconWithBadge(2)}
                        >
                            <Tooltip direction="top" opacity={1}>
                                <span>{markStopLocation}</span>
                            </Tooltip>
                        </Marker>
                    }



                    {/* <Polyline positions={polylinePositions} color="blue" /> */}
                    {/* <Marker position={center} icon={createIconWithBadge()}>
                        <Tooltip direction="top" offset={[0, -20]} opacity={1}>
                            <span>{center}</span>
                        </Tooltip>
                        ////initialLocation?.[0] !== markStopLocation[0] || initialLocation?.[1] !== markStopLocation[1]) &&
                    </Marker> */}
                </>
            </MapContainer >

        </>
    );
}

export default TrafficStopMap;
