import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { getRestaurants } from "../services/api/restaurants";
import { searchByQuery } from "../services/api/search";
import { EmptyState, ErrorState, LoadingState } from "../components/ScreenState";
import { useTheme } from "../context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getCoordinate(source, key) {
  return toNumber(source?.[key] ?? source?.location?.[key]);
}

function calculateDistanceKm(from, restaurant) {
  const userLat = getCoordinate(from, "latitude");
  const userLon = getCoordinate(from, "longitude");
  const restaurantLat = getCoordinate(restaurant, "latitude");
  const restaurantLon = getCoordinate(restaurant, "longitude");

  if (
    userLat === null ||
    userLon === null ||
    restaurantLat === null ||
    restaurantLon === null
  ) {
    return null;
  }

  const earthRadiusKm = 6371;
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const dLat = toRadians(restaurantLat - userLat);
  const dLon = toRadians(restaurantLon - userLon);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(userLat)) *
      Math.cos(toRadians(restaurantLat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function formatDistance(distanceKm) {
  if (distanceKm === null) {
    return "Distance unavailable";
  }
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m away`;
  }
  return `${distanceKm.toFixed(1)} km away`;
}

export function RestaurantsScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [currentLocation, setCurrentLocation] = useState(user?.location || null);
  const insets = useSafeAreaInsets();

  const localFilteredRestaurants = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return restaurants;
    return restaurants.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) || r.foodType?.toLowerCase().includes(q)
    );
  }, [restaurants, search]);
  const [serverSearchResults, setServerSearchResults] = useState([]);

  useEffect(() => {
    setCurrentLocation(user?.location || null);
  }, [user?.location]);

  useEffect(() => {
    if (
      Platform.OS !== "web" ||
      typeof navigator === "undefined" ||
      !navigator.geolocation
    ) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 60000, timeout: 5000 }
    );
  }, []);

  const loadRestaurants = useCallback(async (refreshMode = false) => {
    if (refreshMode) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const data = await getRestaurants(currentLocation);
      setRestaurants(Array.isArray(data) ? data : []);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load restaurants.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentLocation]);

  // Refetch whenever this screen regains focus (e.g. after a restaurant is
  // created on the Manager tab), so the list never shows stale data.
  useFocusEffect(
    useCallback(() => {
      loadRestaurants();
    }, [loadRestaurants])
  );

  useEffect(() => {
    async function runServerSearch() {
      const query = search.trim();
      if (!query) {
        setServerSearchResults([]);
        return;
      }
      try {
        const results = await searchByQuery(query);
        setServerSearchResults(
          Array.isArray(results?.restaurants) ? results.restaurants : []
        );
      } catch (searchError) {
        setServerSearchResults([]);
      }
    }
    const timer = setTimeout(() => {
      runServerSearch();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const userLocation = currentLocation || user?.location;
  const displayRestaurants = useMemo(() => {
    const source = search.trim()
      ? serverSearchResults.length
        ? serverSearchResults
        : localFilteredRestaurants
      : restaurants;

    return source
      .map((restaurant) => ({
        ...restaurant,
        distanceKm: calculateDistanceKm(userLocation, restaurant),
      }))
      .sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        if (a.distanceKm !== b.distanceKm) {
          return a.distanceKm - b.distanceKm;
        }
        return String(a.name || "").localeCompare(String(b.name || ""));
      });
  }, [
    localFilteredRestaurants,
    restaurants,
    search,
    serverSearchResults,
    userLocation,
  ]);

  // Only show the full-screen spinner on the first load; on-focus refetches
  // update the list silently in the background.
  if (loading && restaurants.length === 0) {
    return <LoadingState text="Loading restaurants..." />;
  }

  if (error) {
    return <ErrorState text={error} />;
  }

  return (
     <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
     <Text style={styles.header}>Restaurants</Text>
     <Text style={styles.sortedBy}>Nearest restaurants first</Text>
      <TextInput
        style={styles.search}
        placeholder="Search by name or cuisine..."
        placeholderTextColor={colors.textSecondary}
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        data={displayRestaurants}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadRestaurants(true)}
          />
        }
        ListEmptyComponent={<EmptyState text="No restaurants found." />}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              navigation.navigate("RestaurantMenu", { restaurant: item })
            }
          >
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.cardImage} />
            ) : null}
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSubtitle}>
                {item.foodType || "Unknown cuisine"}
              </Text>
              <Text style={styles.cardDistance}>
                {formatDistance(item.distanceKm)}
              </Text>
              <Text style={styles.cardAction}>View menu</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 16,
      gap: 12,
    },
    header: {
      color: colors.textPrimary,
      fontSize: 26,
      fontWeight: "800",
    },
    search: {
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      backgroundColor: colors.surface,
      color: colors.textPrimary,
    },
    sortedBy: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "700",
      marginTop: -8,
    },
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      flexDirection: "row",
      gap: 12,
      marginBottom: 10,
      overflow: "hidden",
      padding: 10,
    },
    cardImage: {
      borderRadius: 8,
      height: 76,
      width: 76,
    },
    cardBody: {
      flex: 1,
      justifyContent: "center",
      gap: 4,
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: "700",
    },
    cardSubtitle: {
      color: colors.textSecondary,
    },
    cardDistance: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: "700",
    },
    cardAction: {
      color: colors.brandDark,
      fontSize: 12,
      fontWeight: "800",
    },
  });
}
