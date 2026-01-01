import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { MapContainer, Marker, Popup, Tooltip } from 'react-leaflet';
import * as L from 'leaflet';
import { IsCallLocationEmpltyOrZero, isEmptyOrNull } from '../../utils/utils';
import VectorTileLayer from 'react-leaflet-vector-tile-layer';

function WatchesMap(props) {
	const defaultlatlan = JSON.parse(localStorage.getItem('defaultlatlan'));
	const { selectedCall, darkMode, zoneWisePloting, refreshMap } = props;
	const dispatch = useDispatch();
	const mapRef = useRef(null);
	const markerRef = useRef(null);

	const [styleUrl, setStyleUrl] = useState(null);

	useEffect(() => {
		if (darkMode) {
			setStyleUrl(require('../../stadiaMapJson/osm_bright_dark.json'));
		} else {
			setStyleUrl(require('../../stadiaMapJson/osm_bright.json'));
		}
	}, [darkMode]);

	var customIcon = L.icon({
		iconUrl: require('../../mapIcon/red-white.png'),
		iconSize: [20, 30]
	});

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

	return (
		<>
			{!isEmptyOrNull(selectedCall) &&
				<MapContainer ref={mapRef} key={refreshMap} center={!IsCallLocationEmpltyOrZero(selectedCall) ? [selectedCall.latitude, selectedCall.longitude] : [defaultlatlan.MinY, defaultlatlan.MinX]} zoom={11} style={{ height: windowHeight >= 1190 ? windowHeight - 700 : windowHeight - 270 }} attributionControl={false}>
					<VectorTileLayer
						styleUrl={styleUrl}
					/>
					<>
						{!isEmptyOrNull(selectedCall) && zoneWisePloting.length === 0 &&
							<Marker position={[selectedCall.latitude, selectedCall.longitude]} icon={customIcon}>
							</Marker>
						}
					</>
					{zoneWisePloting && zoneWisePloting.length > 0 && zoneWisePloting.map((name, index) => {
						return (
							<Marker ref={markerRef} key={index} position={[name.latitude, name.longitude]} icon={customIcon}>
							</Marker>
						);
					})
					}
				</MapContainer>
			}:

		</>
	);
}

export default WatchesMap;
