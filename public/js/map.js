mapboxgl.accessToken = mapToken;

console.log("Coordinates received:", coordinates);

if (
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    coordinates.every(coord => Number.isFinite(coord))
) {

    const map = new mapboxgl.Map({
        container: 'map',
        style: "mapbox://styles/mapbox/streets-v12",
        center: coordinates,
        zoom: 9
    });

    const marker = new mapboxgl.Marker()
        .setLngLat(coordinates)
        .addTo(map);

} else {
    console.error("Invalid coordinates:", coordinates);
}