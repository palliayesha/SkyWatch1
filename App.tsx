import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getCurrentWeather,
  getFiveDayForecast,
  getWeatherByLocation,
} from './services/weather';
import Svg, { Circle, Line, Path } from 'react-native-svg';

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

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoCircle}>
  <Svg width={62} height={62} viewBox="0 0 100 100">

    {/* Cloud behind the clock */}
    <Path
      d="M17 60 C10 60 9 52 14 47
      C17 43 22 43 27 45
      C29 34 38 28 48 30
      C57 31 62 37 64 44
      C74 42 82 48 82 56
      C82 62 77 66 70 66
      L22 66 Z"
      fill="#668DA5"
    />

    {/* Clock outline */}
    <Circle
      cx="50"
      cy="50"
      r="36"
      stroke="#A5C6D8"
      strokeWidth="2.6"
      fill="none"
    />

    {/* Clock markings */}
    {Array.from({ length: 12 }, (_, i) => {
      const angle = (i * Math.PI) / 6;

      return (
        <Line
          key={i}
          x1={50 + 30 * Math.sin(angle)}
          y1={50 - 30 * Math.cos(angle)}
          x2={50 + 34 * Math.sin(angle)}
          y2={50 - 34 * Math.cos(angle)}
          stroke="#A5C6D8"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      );
    })}

    {/* Clock hands */}
    <Path
      d="M50 50 L50 30 M50 50 L64 56"
      stroke="#354B5A"
      strokeWidth="2.6"
      strokeLinecap="round"
      fill="none"
    />

    <Circle cx="50" cy="50" r="2.5" fill="#354B5A" />

  </Svg>
</View>
  

          <View>
            <Text style={styles.logo}>SKYWATCH</Text>
            <Text style={styles.tagline}>WEATHER • TIME • SEASONS</Text>
          </View>
        </View>
      
</View>
      <View style={styles.headerDivider} />

      {/* LOCATION */}
      <View style={styles.locationSection}>
        <Text style={styles.locationLabel}>CURRENT CITY</Text>
        <View style={styles.locationRow}>
          <Text style={styles.locationPin}>⌖</Text>
          <Text style={styles.location}>
            {weather?.city || 'Your Location'}
          </Text>
        </View>
        <Text style={styles.date}>LIVE WEATHER DASHBOARD</Text>
      </View>

      {/* CITY SEARCH */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          placeholder="Search for a city..."
          placeholderTextColor="#668092"
          style={styles.searchInput}
          value={city}
          onChangeText={setCity}
          onSubmitEditing={searchWeather}
        />

        <Pressable
          onPress={searchWeather}
          style={styles.searchButton}
        >
          <Text style={styles.searchButtonText}>Search</Text>
        </Pressable>
      </View>

      <Pressable
        onPress={getMyLocationWeather}
        style={styles.myLocationButton}
      >
        <Text style={styles.myLocationText}>⌖  Use My Location</Text>
      </Pressable>

      {loading && (
        <Text style={styles.loadingText}>Loading weather...</Text>
      )}

      {error !== '' && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      {/* CURRENT WEATHER */}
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

      {/* FAVOURITES */}
      <Pressable
        onPress={toggleFavorite}
        style={styles.favoriteButton}
      >
        <Text style={styles.favoriteButtonText}>
          {favorites.includes(weather?.city)
            ? '★  Remove from Favorites'
            : '☆  Add to Favorites'}
        </Text>
      </Pressable>

      {favorites.length > 0 && (
        <View style={styles.favoritesSection}>
          <Text style={styles.sectionTitle}>Favorite Cities</Text>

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
              style={styles.favoriteCity}
            >
              <Text style={styles.favoriteCityText}>⌖  {item}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {/* WEATHER DETAILS */}
      <Text style={styles.sectionTitle}>Weather Details</Text>

      <View style={styles.detailsGrid}>
        <View style={[styles.detailCard, styles.detailCardLight]}>
          <Text style={styles.detailIcon}>💧</Text>
          <Text style={styles.detailLabel}>Humidity</Text>
          <Text style={styles.detailValue}>
            {weather ? `${weather.humidity}%` : '65%'}
          </Text>
        </View>

        <View style={[styles.detailCard, styles.detailCardSilver]}>
          <Text style={styles.detailIcon}>💨</Text>
          <Text style={styles.detailLabel}>Wind Speed</Text>
          <Text style={styles.detailValue}>
            {weather ? `${weather.windSpeed} m/s` : '12 m/s'}
          </Text>
        </View>

        <View style={[styles.detailCard, styles.detailCardSilver]}>
          <Text style={styles.detailIcon}>🌡️</Text>
          <Text style={styles.detailLabel}>Feels Like</Text>
          <Text style={styles.detailValue}>
            {weather ? `${weather.feelsLike}°` : '31°'}
          </Text>
        </View>

        <View style={[styles.detailCard, styles.detailCardLight]}>
          <Text style={styles.detailIcon}>☀️</Text>
          <Text style={styles.detailLabel}>UV Index</Text>
          <Text style={styles.detailValue}>6</Text>
        </View>
      </View>

      {/* FORECAST */}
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
        SKYWATCH  •  WEATHER MADE SIMPLE
      </Text>

    </ScrollView>
  </SafeAreaView>
 );
}





const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#354B5A',
  },
  content: {
    padding: 22,
    paddingTop: 32,
    paddingBottom: 40,
    maxWidth: 850,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    marginBottom: 20,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  logoCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: '#A5C6D8',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  clockFace: {
  width: 46,
  height: 46,
  borderRadius: 23,
  borderWidth: 1.5,
  borderColor: '#354B5A',
  position: 'absolute',
  alignItems: 'center',
  justifyContent: 'center',
},

clockHandVertical: {
  position: 'absolute',
  width: 2,
  height: 11,
  backgroundColor: '#F1F7FA',
  top: 9,
},

clockHandHorizontal: {
  position: 'absolute',
  width: 9,
  height: 2,
  backgroundColor: '#F1F7FA',
  top: 19,
  left: 23,
},

clockCenter: {
  width: 5,
  height: 5,
  borderRadius: 3,
  backgroundColor: '#A5C6D8',
  position: 'absolute',
  top: 17,
},

cloudShape: {
  position: 'absolute',
  width: 36,
  height: 25,
  bottom: 10,
},

cloudLeft: {
  position: 'absolute',
  width: 18,
  height: 18,
  borderRadius: 9,
  backgroundColor: '#F1F7FA',
  left: 3,
  bottom: 5,
},

cloudRight: {
  position: 'absolute',
  width: 16,
  height: 16,
  borderRadius: 8,
  backgroundColor: '#F1F7FA',
  right: 3,
  bottom: 5,
},

cloudBase: {
  position: 'absolute',
  width: 32,
  height: 12,
  borderRadius: 7,
  backgroundColor: '#F1F7FA',
  bottom: 2,
  left: 2,
},
  logo: {
    color: '#F1F7FA',
    fontSize: 26,
    fontWeight: 'bold',
    letterSpacing: 3,
  },
  tagline: {
    color: '#A5C6D8',
    fontSize: 9,
    letterSpacing: 1.8,
    marginTop: 6,
  },
  headerDivider: {
    height: 1,
    backgroundColor: '#668DA5',
    marginBottom: 25,
  },
  locationSection: {
    marginBottom: 20,
  },
  locationLabel: {
    color: '#A5C6D8',
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  locationPin: {
    color: '#A5C6D8',
    fontSize: 25,
  },
  location: {
    color: '#F1F7FA',
    fontSize: 27,
    fontWeight: 'bold',
  },
  date: {
    color: '#A5C6D8',
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 7,
  },
  searchBox: {
    backgroundColor: '#D4E5EE',
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchIcon: {
    color: '#354B5A',
    fontSize: 24,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#354B5A',
    paddingVertical: 15,
    fontSize: 14,
  },
  searchButton: {
    backgroundColor: '#354B5A',
    paddingVertical: 11,
    paddingHorizontal: 15,
    borderRadius: 11,
  },
  searchButtonText: {
    color: '#F1F7FA',
    fontSize: 13,
    fontWeight: 'bold',
  },
  myLocationButton: {
    backgroundColor: '#668DA5',
    padding: 14,
    borderRadius: 13,
    alignItems: 'center',
    marginBottom: 22,
  },
  myLocationText: {
    color: '#F1F7FA',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingText: {
    color: '#F1F7FA',
    marginBottom: 15,
  },
  errorText: {
    color: '#FFD0D0',
    marginBottom: 15,
  },
  weatherCard: {
    backgroundColor: '#668DA5',
    borderRadius: 25,
    padding: 28,
    alignItems: 'center',
    marginBottom: 22,
  },
  cardLabel: {
    color: '#F1F7FA',
    letterSpacing: 2,
    fontSize: 11,
    fontWeight: '600',
  },
  weatherIcon: {
    fontSize: 70,
    marginTop: 15,
  },
  temperature: {
    color: '#FFFFFF',
    fontSize: 72,
    fontWeight: '200',
  },
  condition: {
    color: '#F1F7FA',
    fontSize: 22,
    fontWeight: '600',
  },
  feelsLike: {
    color: '#EAF2F7',
    fontSize: 14,
    marginTop: 7,
  },
  weatherMessage: {
    color: '#EAF2F7',
    fontSize: 13,
    marginTop: 15,
    textAlign: 'center',
  },
  favoriteButton: {
    backgroundColor: '#D4E5EE',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 22,
  },
  favoriteButtonText: {
    color: '#354B5A',
    fontSize: 15,
    fontWeight: 'bold',
  },
  favoritesSection: {
    marginBottom: 22,
  },
  favoriteCity: {
    backgroundColor: '#668DA5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 9,
  },
  favoriteCityText: {
    color: '#F1F7FA',
    fontSize: 15,
  },
  sectionTitle: {
    color: '#F1F7FA',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 14,
    marginTop: 7,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 25,
  },
  detailCard: {
    borderRadius: 17,
    padding: 17,
    width: '48%',
    flexGrow: 1,
    flexBasis: '40%',
  },
  detailCardLight: {
    backgroundColor: '#D4E5EE',
  },
  detailCardSilver: {
    backgroundColor: '#A5C6D8',
  },
  detailIcon: {
    fontSize: 23,
    marginBottom: 10,
  },
  detailLabel: {
    color: '#354B5A',
    fontSize: 12,
  },
  detailValue: {
    color: '#354B5A',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 5,
  },
  forecastCard: {
    backgroundColor: '#668DA5',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  forecastItem: {
    alignItems: 'center',
    gap: 10,
  },
  forecastDay: {
    color: '#F1F7FA',
    fontSize: 12,
  },
  forecastIcon: {
    fontSize: 23,
  },
  forecastTemp: {
    color: '#F1F7FA',
    fontWeight: 'bold',
    fontSize: 15,
  },
  footer: {
    color: '#A5C6D8',
    textAlign: 'center',
    fontSize: 10,
    letterSpacing: 1.5,
    marginTop: 30,
  },
});
