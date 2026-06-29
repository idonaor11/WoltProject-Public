import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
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
import { FormInput } from "../components/FormInput";
import { ImageInput } from "../components/ImageInput";
import { EmptyState, ErrorState, LoadingState } from "../components/ScreenState";
import { PrimaryButton } from "../components/PrimaryButton";
import { useTheme } from "../context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function ProductRow({ item, onDelete }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  return (
    <View style={styles.productRow}>
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.productImage} />
      ) : (
        <View style={styles.productImageFallback}>
          <Text style={styles.productImageText}>
            {item.name?.trim()?.[0]?.toUpperCase() || "P"}
          </Text>
        </View>
      )}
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
  const insets = useSafeAreaInsets();
  const { token, user } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [restaurantProducts, setRestaurantProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [restaurantName, setRestaurantName] = useState("");
  const [restaurantFoodType, setRestaurantFoodType] = useState("");
  const [restaurantImage, setRestaurantImage] = useState("");
  const [restaurantLatitude, setRestaurantLatitude] = useState("32.084");
  const [restaurantLongitude, setRestaurantLongitude] = useState("34.887");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productImage, setProductImage] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showRestaurantForm, setShowRestaurantForm] = useState(false);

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

  const isOwner = user?.role === "owner";

  const loadRestaurants = useCallback(async (refreshMode = false) => {
    if (!token || !isOwner) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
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
  }, [isOwner, token]);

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

  function clearRestaurantForm() {
    setRestaurantName("");
    setRestaurantFoodType("");
    setRestaurantImage("");
    setShowRestaurantForm(false);
  }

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
        ownerEmail: user?.email,
        image: restaurantImage.trim(),
      });
      clearRestaurantForm();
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
        image: productImage.trim(),
        price: parsedPrice,
      });
      setProductName("");
      setProductDescription("");
      setProductImage("");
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

  if (!token || !isOwner) {
    return <EmptyState text="Log in as a Restaurant Manager to manage restaurants." />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.headerBlock}>
        <Text style={styles.header}>Manager</Text>
        <Text style={styles.subheader}>Create restaurants and manage menus</Text>
      </View>

      {error ? <ErrorState text={error} /> : null}

      {showRestaurantForm ? (
        <View style={styles.createCard}>
          <Text style={styles.sectionTitle}>Restaurant Details</Text>
          <FormInput
            label="Restaurant Name"
            value={restaurantName}
            onChangeText={setRestaurantName}
            placeholder="Restaurant name"
          />
          <FormInput
            label="Food Type"
            value={restaurantFoodType}
            onChangeText={setRestaurantFoodType}
            placeholder="Food type"
          />
          <ImageInput
            label="Restaurant Image"
            value={restaurantImage}
            onChangeImage={setRestaurantImage}
            placeholder="https://example.com/restaurant.jpg"
          />
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <FormInput
                label="Latitude"
                value={restaurantLatitude}
                onChangeText={setRestaurantLatitude}
                keyboardType="numeric"
                placeholder="Latitude"
              />
            </View>
            <View style={{ flex: 1 }}>
              <FormInput
                label="Longitude"
                value={restaurantLongitude}
                onChangeText={setRestaurantLongitude}
                keyboardType="numeric"
                placeholder="Longitude"
              />
            </View>
          </View>
          <View style={styles.actionRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Save Restaurant"
                onPress={handleCreateRestaurant}
                disabled={submitting}
              />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Cancel"
                variant="danger"
                onPress={clearRestaurantForm}
                disabled={submitting}
              />
            </View>
          </View>
        </View>
      ) : (
        <PrimaryButton
          title="Add Restaurant"
          onPress={() => setShowRestaurantForm(true)}
          disabled={submitting}
        />
      )}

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
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.restaurantImage} />
            ) : (
              <View style={styles.restaurantImageFallback}>
                <Text style={styles.restaurantImageText}>
                  {item.name?.trim()?.[0]?.toUpperCase() || "R"}
                </Text>
              </View>
            )}
            <Pressable
              onPress={() => {
                setSelectedRestaurant(item);
                loadProducts(item.id);
              }}
              style={{ flex: 1 }}
            >
              <Text style={styles.restaurantName}>{item.name}</Text>
              <Text style={styles.restaurantMeta}>{item.foodType}</Text>
              <Text style={styles.tapHint}>Tap to manage menu</Text>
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
            <FormInput
              label="Product Name"
              value={productName}
              onChangeText={setProductName}
              placeholder="Product name"
            />
            <FormInput
              label="Description"
              value={productDescription}
              onChangeText={setProductDescription}
              placeholder="Description"
            />
            <ImageInput
              label="Product Image"
              value={productImage}
              onChangeImage={setProductImage}
              placeholder="https://example.com/dish.jpg"
            />
            <FormInput
              label="Price"
              value={productPrice}
              onChangeText={setProductPrice}
              keyboardType="numeric"
              placeholder="Price"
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

function makeStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 16,
      gap: 10,
    },
    header: {
      color: colors.textPrimary,
      fontSize: 28,
      fontWeight: "800",
    },
    headerBlock: {
      gap: 2,
    },
    subheader: {
      color: colors.textSecondary,
      fontWeight: "600",
    },
    createCard: {
      backgroundColor: colors.surface,
      borderRadius: 8,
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
    actionRow: {
      flexDirection: "row",
      gap: 8,
    },
    restaurantCard: {
      backgroundColor: colors.surface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      marginBottom: 10,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    restaurantImage: {
      borderRadius: 8,
      height: 58,
      width: 58,
    },
    restaurantImageFallback: {
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: 8,
      height: 58,
      justifyContent: "center",
      width: 58,
    },
    restaurantImageText: {
      color: colors.brandDark,
      fontSize: 22,
      fontWeight: "900",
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
    tapHint: {
      color: colors.brandDark,
      fontSize: 12,
      fontWeight: "800",
      marginTop: 4,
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
      borderRadius: 8,
      borderColor: colors.border,
      borderWidth: 1,
      padding: 12,
      marginBottom: 8,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    productImage: {
      borderRadius: 8,
      height: 52,
      width: 52,
    },
    productImageFallback: {
      alignItems: "center",
      backgroundColor: colors.background,
      borderRadius: 8,
      height: 52,
      justifyContent: "center",
      width: 52,
    },
    productImageText: {
      color: colors.brandDark,
      fontSize: 18,
      fontWeight: "900",
    },
    productName: {
      color: colors.textPrimary,
      fontWeight: "700",
    },
    productMeta: {
      color: colors.textSecondary,
    },
  });
}
