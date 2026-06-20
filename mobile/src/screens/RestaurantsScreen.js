import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { getRestaurants } from "../services/api/restaurants";
import { searchByQuery } from "../services/api/search";
import { EmptyState, ErrorState, LoadingState } from "../components/ScreenState";
import { colors } from "../theme/colors";

export function RestaurantsScreen() {
  const navigation = useNavigation();
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const localFilteredRestaurants = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return restaurants;
    return restaurants.filter(
      (r) =>
        r.name?.toLowerCase().includes(q) || r.foodType?.toLowerCase().includes(q)
    );
  }, [restaurants, search]);
  const [serverSearchResults, setServerSearchResults] = useState([]);

  const loadRestaurants = useCallback(async (refreshMode = false) => {
    if (refreshMode) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const data = await getRestaurants();
      setRestaurants(Array.isArray(data) ? data : []);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load restaurants.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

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

  const displayRestaurants = search.trim()
    ? serverSearchResults.length
      ? serverSearchResults
      : localFilteredRestaurants
    : restaurants;

  if (loading) {
    return <LoadingState text="Loading restaurants..." />;
  }

  if (error) {
    return <ErrorState text={error} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Restaurants</Text>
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
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardSubtitle}>{item.foodType || "Unknown cuisine"}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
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
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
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
});
