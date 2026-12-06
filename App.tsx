import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getCurrentWeather,
  getFiveDayForecast,
  getWeatherByLocation,
} from './services/weather';

import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  SafeAreaView,
  Pressable,
} from 'react-native';
const forecast = [
  { day: 'Tue', icon: '☀️', temp: '30°' },
  { day: 'Wed', icon: '🌤️', temp: '29°' },
  { day: 'Thu', icon: '🌧️', temp: '27°' },
  { day: 'Fri', icon: '⛅', temp: '28°' },
  { day: 'Sat', icon: '☀️', temp: '31°' },
];

export default function App() {
  const [weather, setWeather] = useState<any>(null);
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forecastData, setForecastData] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
  async function loadFavorites() {
    try {
      const savedFavorites = await AsyncStorage.getItem('favoriteCities');

      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (error) {
      console.log('Unable to load favorites:', error);
    }
  }

  loadFavorites();
}, []);

async function toggleFavorite() {
  if (!weather?.city) {
    setError('Search for a city first.');
    return;
  }

  const cityName = weather.city;

  const updatedFavorites = favorites.includes(cityName)
    ? favorites.filter((item) => item !== cityName)
    : [...favorites, cityName];

  setFavorites(updatedFavorites);

  await AsyncStorage.setItem(
    'favoriteCities',
    JSON.stringify(updatedFavorites)
  );
}

  async function searchWeather() {
    if (!city.trim()) {
      setError('Please enter a city name.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const [result, forecastResult] = await Promise.all([
  getCurrentWeather(city),
  getFiveDayForecast(city),
]);

setWeather(result);
setForecastData(forecastResult);
    } catch (err: any) {
      setError(
  'Unable to connect. Please check your internet connection and try again.'
);
    } finally {
      setLoading(false);
    }
  }

  async function getMyLocationWeather() {
  try {
    setLoading(true);
    setError('');

    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      setError('Location permission was denied. Please search for a city.');
      return;
    }

    const position = await Location.getCurrentPositionAsync({});

    const result = await getWeatherByLocation(
      position.coords.latitude,
      position.coords.longitude
    );

    setWeather(result);

    const forecastResult = await getFiveDayForecast(result.city);
    setForecastData(forecastResult);
  } catch (err: any) {
    setError(err.message || 'Unable to get your location.');
  } finally {
    setLoading(false);
  }
}

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>☁ SKYWATCH</Text>
            <Text style={styles.tagline}>YOUR WEATHER, YOUR WORLD</Text>
          </View>
          <Text style={styles.locationIcon}>📍</Text>
        </View>

        <Text style={styles.location}>
  {weather?.city || 'Your Location'}
</Text>
        <Text style={styles.date}>LIVE WEATHER DASHBOARD</Text>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
  placeholder="Search for a city..."
  placeholderTextColor="#AAB8C8"
  style={styles.searchInput}
  value={city}
  onChangeText={setCity}
  onSubmitEditing={searchWeather}
/>

<Pressable onPress={searchWeather}>
  <Text style={{ color: '#FFFFFF', padding: 12 }}>
    Search
  </Text>
</Pressable>
<Pressable
  onPress={getMyLocationWeather}
  style={{
    backgroundColor: '#245B50',
    padding: 12,
    borderRadius: 10,
    marginLeft: 8,
  }}
>
  <Text style={{ color: '#FFFFFF' }}>
    📍 My Location
  </Text>
</Pressable>
        </View>
        {loading && (
  <Text style={{ color: 'white', marginBottom: 15 }}>
    Loading weather...
  </Text>
)}

{error !== '' && (
  <Text style={{ color: '#FF9999', marginBottom: 15 }}>
    {error}
  </Text>
)}

        <View style={styles.weatherCard}>
          <Text style={styles.cardLabel}>CURRENT WEATHER</Text>
          <Text style={styles.weatherIcon}>
  {weather?.condition?.toLowerCase().includes('rain') ? '🌧️' :
   weather?.condition?.toLowerCase().includes('cloud') ? '☁️' :
   weather?.condition?.toLowerCase().includes('mist') ||
   weather?.condition?.toLowerCase().includes('fog') ? '🌫️' :
   weather?.condition?.toLowerCase().includes('snow') ? '❄️' :
   weather?.condition?.toLowerCase().includes('thunder') ? '⛈️' :
   '☀️'}
</Text>
          <Text style={styles.temperature}>
  {weather ? `${weather.temperature}°` : '28°'}
</Text>

<Text style={styles.condition}>
  {weather?.condition || 'Sunny'}
</Text>

<Text style={styles.feelsLike}>
  {weather ? `Feels like ${weather.feelsLike}°` : 'Feels like 31°'}
</Text>
          <Text style={styles.weatherMessage}>
  {weather?.description
    ? weather.description.charAt(0).toUpperCase() + weather.description.slice(1)
    : 'A beautiful day to explore the world.'}
</Text>
        </View>

<Pressable
  onPress={toggleFavorite}
  style={{
    backgroundColor: '#18334F',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 25,
  }}
>
  <Text style={{ color: 'white', fontSize: 16 }}>
    {favorites.includes(weather?.city)
      ? '⭐ Remove from Favorites'
      : '☆ Add to Favorites'}
  </Text>
</Pressable>
{favorites.length > 0 && (
  <View style={{ marginBottom: 25 }}>
    <Text style={styles.sectionTitle}>⭐ Favorite Cities</Text>

    {favorites.map((item) => (
      <Pressable
        key={item}
        onPress={async () => {
          setCity(item);
          try {
            setLoading(true);
            setError('');

            const [result, forecastResult] = await Promise.all([
              getCurrentWeather(item),
              getFiveDayForecast(item),
            ]);

            setWeather(result);
            setForecastData(forecastResult);
          } catch (err: any) {
            setError(
  'Unable to connect. Please check your internet connection and try again.'
);
          } finally {
            setLoading(false);
          }
        }}
        style={{
          backgroundColor: '#18334F',
          padding: 14,
          borderRadius: 10,
          marginBottom: 8,
        }}
      >
        <Text style={{ color: 'white', fontSize: 15 }}>
          📍 {item}
        </Text>
      </Pressable>
    ))}
  </View>
)}

<Text style={styles.sectionTitle}>Weather Details</Text>

        <View style={styles.detailsGrid}>
          <View style={styles.detailCard}>
            <Text style={styles.detailIcon}>💧</Text>
            <Text style={styles.detailLabel}>Humidity</Text>
            <Text style={styles.detailValue}>
  {weather ? `${weather.humidity}%` : '65%'}
</Text>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.detailIcon}>💨</Text>
            <Text style={styles.detailLabel}>Wind Speed</Text>
            <Text style={styles.detailValue}>
  {weather ? `${weather.windSpeed} m/s` : '12 m/s'}
</Text>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.detailIcon}>🌡️</Text>
            <Text style={styles.detailLabel}>Feels Like</Text>
            <Text style={styles.detailValue}>
  {weather ? `${weather.feelsLike}°` : '31°'}
</Text>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.detailIcon}>☀️</Text>
            <Text style={styles.detailLabel}>UV Index</Text>
            <Text style={styles.detailValue}>6</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>5-Day Forecast</Text>

        <View style={styles.forecastCard}>
  {(forecastData.length > 0 ? forecastData : forecast).map((item, index) => (
    <View key={`${item.day}-${index}`} style={styles.forecastItem}>
      <Text style={styles.forecastDay}>{item.day}</Text>
      <Text style={styles.forecastIcon}>{item.icon}</Text>
      <Text style={styles.forecastTemp}>{item.temp}</Text>
    </View>
  ))}
</View>

        <Text style={styles.footer}>
          SKYWATCH • WEATHER MADE SIMPLE
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081B32',
  },
  content: {
    padding: 22,
    paddingTop: 35,
    paddingBottom: 40,
    maxWidth: 850,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 35,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  tagline: {
    color: '#8DA8C5',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 5,
  },
  locationIcon: {
    fontSize: 25,
  },
  location: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
  },
  date: {
    color: '#8DA8C5',
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 8,
    marginBottom: 20,
  },
  searchBox: {
    backgroundColor: '#18334F',
    borderRadius: 14,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  searchIcon: {
    color: '#FFFFFF',
    fontSize: 25,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    paddingVertical: 16,
    fontSize: 14,
    
  },
  weatherCard: {
    backgroundColor: '#174D78',
    borderRadius: 25,
    padding: 28,
    alignItems: 'center',
    marginBottom: 30,
  },
  cardLabel: {
    color: '#B8D8F0',
    letterSpacing: 2,
    fontSize: 11,
  },
  weatherIcon: {
    fontSize: 75,
    marginTop: 18,
  },
  temperature: {
    color: '#FFFFFF',
    fontSize: 76,
    fontWeight: '200',
  },
  condition: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '600',
  },
  feelsLike: {
    color: '#C6DDED',
    fontSize: 14,
    marginTop: 8,
  },
  weatherMessage: {
    color: '#C6DDED',
    fontSize: 13,
    marginTop: 18,
    textAlign: 'center',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 17,
    marginTop: 5,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 30,
  },
  detailCard: {
    backgroundColor: '#142C46',
    borderRadius: 17,
    padding: 18,
    width: '48%',
    flexGrow: 1,
    flexBasis: '40%',
  },
  detailIcon: {
    fontSize: 23,
    marginBottom: 12,
  },
  detailLabel: {
    color: '#A9BCD0',
    fontSize: 12,
  },
  detailValue: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 6,
  },
  forecastCard: {
    backgroundColor: '#142C46',
    borderRadius: 18,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  forecastItem: {
    alignItems: 'center',
    gap: 12,
  },
  forecastDay: {
    color: '#A9BCD0',
    fontSize: 12,
  },
  forecastIcon: {
    fontSize: 22,
  },
  forecastTemp: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  footer: {
    color: '#7892AD',
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 35,
  },
});
