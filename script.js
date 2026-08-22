const timeElement = document.getElementById('time');
const dateElement = document.getElementById('date');
const locationElement = document.getElementById('location');
const coordinatesElement = document.getElementById('coordinates');

function updateClock() {
  const now = new Date();

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  timeElement.textContent = `${hours}:${minutes}:${seconds}`;

  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(now);

  dateElement.textContent = formattedDate;
}

function setLocationText(message, coordinates = null) {
  locationElement.textContent = message;
  if (coordinates) {
    coordinatesElement.textContent = coordinates;
  } else {
    coordinatesElement.textContent = 'Localização indisponível';
  }
}

function getUserLocation() {
  if (!navigator.geolocation) {
    setLocationText('Geolocalização não suportada pelo navegador.');
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      const latitude = coords.latitude.toFixed(4);
      const longitude = coords.longitude.toFixed(4);
      coordinatesElement.textContent = `${latitude}°, ${longitude}°`;

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}`
        );

        if (!response.ok) {
          throw new Error('Falha ao buscar a localização.');
        }

        const data = await response.json();
        const address = data.address || {};

        const city =
          address.city ||
          address.town ||
          address.village ||
          address.municipality ||
          address.county ||
          'Localização';

        const state = address.state || 'Região';
        const country = address.country || 'País';

        setLocationText(`${city}, ${state} - ${country}`, `${latitude}°, ${longitude}°`);
      } catch (error) {
        setLocationText('Localização aproximada obtida', `${latitude}°, ${longitude}°`);
      }
    },
    () => {
      setLocationText('Permissão de localização negada.');
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000,
    }
  );
}

updateClock();
setInterval(updateClock, 1000);
getUserLocation();
