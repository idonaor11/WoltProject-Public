import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import {
  createProduct,
  createRestaurant,
  deleteProduct,
  deleteRestaurant,
  getRestaurantProducts,
  getRestaurants,
} from "../services/api/restaurants";
import { EmptyState, ErrorState, LoadingState } from "../components/ScreenState";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../theme/colors";

function ProductRow({ item, onDelete }) {
  return (
    <View style={styles.productRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.productName}>{item.name}</Text>
        <Text style={styles.productMeta}>Price: ${Number(item.price)}</Text>
      </View>
      <Pressable onPress={() => onDelete(item.id)}>
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </View>
  );
}

export function ManagerScreen() {
  const { token, user } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [restaurantProducts, setRestaurantProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");
  const [restaurantFoodType, setRestaurantFoodType] = useState("");
  const [restaurantLatitude, setRestaurantLatitude] = useState("32.084");
  const [restaurantLongitude, setRestaurantLongitude] = useState("34.887");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const ownedRestaurants = useMemo(
    () =>
      restaurants.filter(
        (restaurant) =>
          restaurant.ownerEmail &&
          user?.email &&
          restaurant.ownerEmail.toLowerCase() === user.email.toLowerCase()
      ),
    [restaurants, user?.email]
  );

  const loadRestaurants = useCallback(async (refreshMode = false) => {
    if (!token) return;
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
  }, [token]);

  const loadProducts = useCallback(async (restaurantId) => {
    setProductsLoading(true);
    try {
      const data = await getRestaurantProducts(restaurantId);
      setRestaurantProducts(Array.isArray(data) ? data : []);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load products.");
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  async function handleCreateRestaurant() {
    if (!restaurantName.trim() || !restaurantFoodType.trim()) {
      setError("Restaurant name and food type are required.");
      return;
    }
    const lat = Number(restaurantLatitude);
    const lon = Number(restaurantLongitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      setError("Latitude and longitude must be valid numbers.");
      return;
    }

    setSubmitting(true);
    try {
      await createRestaurant(token, {
        name: restaurantName.trim(),
        foodType: restaurantFoodType.trim(),
        latitude: lat,
        longitude: lon,
      });
      setRestaurantName("");
      setRestaurantFoodType("");
      setError("");
      await loadRestaurants(true);
    } catch (createError) {
      setError(createError.message || "Failed to create restaurant.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteRestaurant(restaurantId) {
    setSubmitting(true);
    try {
      await deleteRestaurant(token, restaurantId);
      if (selectedRestaurant?.id === restaurantId) {
        setSelectedRestaurant(null);
        setRestaurantProducts([]);
      }
      await loadRestaurants(true);
      setError("");
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete restaurant.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateProduct() {
    if (!selectedRestaurant) {
      setError("Select a restaurant first.");
      return;
    }
    if (!productName.trim() || !productPrice.trim()) {
      setError("Product name and price are required.");
      return;
    }
    const parsedPrice = Number(productPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Product price must be a positive number.");
      return;
    }

    setSubmitting(true);
    try {
      await createProduct(token, selectedRestaurant.id, {
        name: productName.trim(),
        description: productDescription.trim(),
        price: parsedPrice,
      });
      setProductName("");
      setProductDescription("");
      setProductPrice("");
      setError("");
      await loadProducts(selectedRestaurant.id);
    } catch (createError) {
      setError(createError.message || "Failed to create product.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteProduct(productId) {
    if (!selectedRestaurant) return;
    setSubmitting(true);
    try {
      await deleteProduct(token, selectedRestaurant.id, productId);
      await loadProducts(selectedRestaurant.id);
      setError("");
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete product.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingState text="Loading your restaurants..." />;
  }

  if (!token) {
    return <EmptyState text="Log in as owner to manage restaurants." />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Owner Dashboard</Text>

      {error ? <ErrorState text={error} /> : null}

      <View style={styles.createCard}>
        <Text style={styles.sectionTitle}>Create Restaurant</Text>
        <TextInput
          style={styles.input}
          value={restaurantName}
          onChangeText={setRestaurantName}
          placeholder="Restaurant name"
          placeholderTextColor={colors.textSecondary}
        />
        <TextInput
          style={styles.input}
          value={restaurantFoodType}
          onChangeText={setRestaurantFoodType}
          placeholder="Food type"
          placeholderTextColor={colors.textSecondary}
        />
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={restaurantLatitude}
            onChangeText={setRestaurantLatitude}
            keyboardType="numeric"
            placeholder="Latitude"
            placeholderTextColor={colors.textSecondary}
          />
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={restaurantLongitude}
            onChangeText={setRestaurantLongitude}
            keyboardType="numeric"
            placeholder="Longitude"
            placeholderTextColor={colors.textSecondary}
          />
        </View>
        <PrimaryButton
          title="Add Restaurant"
          onPress={handleCreateRestaurant}
          disabled={submitting}
        />
      </View>

      <FlatList
        data={ownedRestaurants}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadRestaurants(true)}
          />
        }
        ListEmptyComponent={<EmptyState text="You do not own restaurants yet." />}
        renderItem={({ item }) => (
          <View style={styles.restaurantCard}>
            <Pressable
              onPress={() => {
                setSelectedRestaurant(item);
                loadProducts(item.id);
              }}
              style={{ flex: 1 }}
            >
              <Text style={styles.restaurantName}>{item.name}</Text>
              <Text style={styles.restaurantMeta}>{item.foodType}</Text>
            </Pressable>
            <Pressable onPress={() => handleDeleteRestaurant(item.id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          </View>
        )}
      />

      <Modal
        visible={!!selectedRestaurant}
        animationType="slide"
        onRequestClose={() => setSelectedRestaurant(null)}
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>
            Manage: {selectedRestaurant?.name || ""}
          </Text>

          <View style={styles.createCard}>
            <Text style={styles.sectionTitle}>Create Product</Text>
            <TextInput
              style={styles.input}
              value={productName}
              onChangeText={setProductName}
              placeholder="Product name"
              placeholderTextColor={colors.textSecondary}
            />
            <TextInput
              style={styles.input}
              value={productDescription}
              onChangeText={setProductDescription}
              placeholder="Description"
              placeholderTextColor={colors.textSecondary}
            />
            <TextInput
              style={styles.input}
              value={productPrice}
              onChangeText={setProductPrice}
              keyboardType="numeric"
              placeholder="Price"
              placeholderTextColor={colors.textSecondary}
            />
            <PrimaryButton
              title="Add Product"
              onPress={handleCreateProduct}
              disabled={submitting}
            />
          </View>

          {productsLoading ? (
            <LoadingState text="Loading products..." />
          ) : (
            <FlatList
              data={restaurantProducts}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={<EmptyState text="No products yet." />}
              renderItem={({ item }) => (
                <ProductRow item={item} onDelete={handleDeleteProduct} />
              )}
            />
          )}

          <PrimaryButton
            title="Close"
            variant="danger"
            onPress={() => setSelectedRestaurant(null)}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    gap: 10,
  },
  header: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: "800",
  },
  createCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderColor: colors.border,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  input: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  restaurantCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  restaurantName: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: 16,
  },
  restaurantMeta: {
    color: colors.textSecondary,
    marginTop: 2,
  },
  deleteText: {
    color: colors.danger,
    fontWeight: "700",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    gap: 10,
  },
  modalTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: "800",
  },
  productRow: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderColor: colors.border,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  productName: {
    color: colors.textPrimary,
    fontWeight: "700",
  },
  productMeta: {
    color: colors.textSecondary,
  },
});
