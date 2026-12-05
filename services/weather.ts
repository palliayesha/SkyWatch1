
const API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;

export async function getCurrentWeather(city: string) {
  if (!API_KEY) {
    throw new Error('Weather API key is missing.');
  }

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('City not found. Please check the city name.');
    }

    if (response.status === 401) {
      throw new Error('API key is invalid or not activated yet.');
    }

    throw new Error('Unable to fetch weather. Please try again.');
  }

  const data = await response.json();

  return {
    city: data.name,
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: data.wind.speed,
    condition: data.weather[0].main,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
  };
}
export async function getFiveDayForecast(city: string) {
  if (!API_KEY) {
    throw new Error('Weather API key is missing.');
  }

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
  );

  if (!response.ok) {
    throw new Error('Unable to fetch forecast.');
  }

  const data = await response.json();

  return data.list.filter((item: any) =>
    item.dt_txt.includes('12:00:00')
  ).slice(0, 5).map((item: any) => ({
    day: new Date(item.dt * 1000).toLocaleDateString('en-US', {
      weekday: 'short',
    }),
    temp: `${Math.round(item.main.temp)}°`,
    condition: item.weather[0].main,
    icon: item.weather[0].main.toLowerCase().includes('rain') ? '🌧️' :
      item.weather[0].main.toLowerCase().includes('cloud') ? '☁️' :
      item.weather[0].main.toLowerCase().includes('mist') ? '🌫️' :
      item.weather[0].main.toLowerCase().includes('snow') ? '❄️' :
      '☀️',
  }));
}
export async function getWeatherByLocation(
  latitude: number,
  longitude: number
) {
  if (!API_KEY) {
    throw new Error('Weather API key is missing.');
  }

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
  );

  if (!response.ok) {
    throw new Error('Unable to fetch your location weather.');
  }

  const data = await response.json();

  return {
    city: data.name,
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: data.wind.speed,
    condition: data.weather[0].main,
    description: data.weather[0].description,
    icon: data.weather[0].icon,
  };
}