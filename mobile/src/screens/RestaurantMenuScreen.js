import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { createOrder } from "../services/api/orders";
import { getRestaurantProducts } from "../services/api/restaurants";
import { EmptyState, ErrorState, LoadingState } from "../components/ScreenState";
import { PrimaryButton } from "../components/PrimaryButton";
import { useTheme } from "../context/ThemeContext";

function formatOrderDate(value = new Date()) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RestaurantMenuScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { restaurant } = route.params;
  const { token, user } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      const data = await getRestaurantProducts(restaurant.id);
      setProducts(Array.isArray(data) ? data : []);
      setError("");
    } catch (loadError) {
      setError(loadError.message || "Could not load menu.");
    } finally {
      setLoading(false);
    }
  }, [restaurant.id]);

  // Refetch on focus so a product added on the Manager tab shows up here
  // without a manual reload. After the first load the spinner stays hidden,
  // so the refetch updates the menu in place.
  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts])
  );

  const cartSummary = useMemo(() => {
    let total = 0;
    let count = 0;
    const items = [];
    for (const product of products) {
      const quantity = cart[product.id] || 0;
      if (quantity > 0) {
        const price = Number(product.price);
        total += price * quantity;
        count += quantity;
        items.push({
          id: product.id,
          name: product.name,
          price,
          quantity,
        });
      }
    }
    return { total, count, items };
  }, [cart, products]);

  function changeQuantity(productId, delta) {
    setCart((prev) => {
      const next = { ...prev };
      const current = next[productId] || 0;
      const updated = Math.max(0, current + delta);
      if (updated === 0) {
        delete next[productId];
      } else {
        next[productId] = updated;
      }
      return next;
    });
  }

  function returnHome() {
    navigation.navigate("HomeTabs", { screen: "RestaurantsTab" });
  }

  function buildOrderSummary(order = null) {
    const itemLines = cartSummary.items
      .map(
        (item) =>
          `${item.quantity} x ${item.name} - $${(
            Number(item.price) * Number(item.quantity)
          ).toFixed(2)}`
      )
      .join("\n");
    const dateLine = order?.date ? `\nDate: ${order.date}` : "";
    return `${restaurant.name}\n\n${itemLines}\n\nTotal: $${cartSummary.total.toFixed(
      2
    )}${dateLine}`;
  }

  function showSuccess(order) {
    const message = `Your order was saved successfully.\n\n${buildOrderSummary(
      order
    )}`;
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.alert(message);
      returnHome();
      return;
    }

    Alert.alert("Order placed", message, [{ text: "OK", onPress: returnHome }]);
  }

  async function submitOrder() {
    try {
      const date = formatOrderDate();
      const savedOrder = await createOrder(token, {
        restaurantName: restaurant.name,
        total: cartSummary.total,
        items: cartSummary.items,
        userEmail: user?.email,
        date,
      });
      showSuccess({ ...savedOrder, date: savedOrder?.date || date });
      setCart({});
    } catch (orderError) {
      Alert.alert("Order failed", orderError.message || "Could not place order.");
    }
  }

  function placeOrder() {
    if (!token) {
      Alert.alert("Please log in", "You must be logged in to place an order.");
      return;
    }
    if (!cartSummary.items.length) {
      Alert.alert("Empty cart", "Add at least one item before checkout.");
      return;
    }

    const summary = buildOrderSummary();
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm(`Approve this order?\n\n${summary}`)) {
        submitOrder();
      }
      return;
    }

    Alert.alert("Approve order", summary, [
      { text: "Cancel", style: "cancel" },
      { text: "Approve", onPress: submitOrder },
    ]);
  }

  if (loading) {
    return <LoadingState text="Loading menu..." />;
  }
  if (error) {
    return <ErrorState text={error} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        {restaurant.image ? (
          <Image source={{ uri: restaurant.image }} style={styles.restaurantImage} />
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{restaurant.name}</Text>
          <Text style={styles.subtitle}>{restaurant.foodType || "Menu"}</Text>
        </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<EmptyState text="No products yet." />}
        renderItem={({ item }) => {
          const qty = cart[item.id] || 0;
          return (
            <View style={styles.card}>
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.productImage} />
              ) : null}
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{item.name}</Text>
                {item.description ? (
                  <Text style={styles.productDescription}>{item.description}</Text>
                ) : null}
                <Text style={styles.productPrice}>${Number(item.price).toFixed(2)}</Text>
              </View>
              <View style={styles.qtyRow}>
                <Pressable
                  style={styles.qtyButton}
                  onPress={() => changeQuantity(item.id, -1)}
                >
                  <Text style={styles.qtyText}>-</Text>
                </Pressable>
                <Text style={styles.qtyValue}>{qty}</Text>
                <Pressable
                  style={styles.qtyButton}
                  onPress={() => changeQuantity(item.id, 1)}
                >
                  <Text style={styles.qtyText}>+</Text>
                </Pressable>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.checkoutBox}>
        <Text style={styles.checkoutText}>
          Items: {cartSummary.count}  |  Total: ${cartSummary.total.toFixed(2)}
        </Text>
        <PrimaryButton title="Place Order" onPress={placeOrder} />
      </View>
    </View>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      padding: 16,
      gap: 8,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 24,
      fontWeight: "800",
    },
    subtitle: {
      color: colors.textSecondary,
    },
    headerCard: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 8,
      borderWidth: 1,
      flexDirection: "row",
      gap: 12,
      padding: 10,
    },
    restaurantImage: {
      borderRadius: 8,
      height: 78,
      width: 78,
    },
    card: {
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
    productName: {
      color: colors.textPrimary,
      fontWeight: "700",
    },
    productImage: {
      borderRadius: 8,
      height: 64,
      width: 64,
    },
    productDescription: {
      color: colors.textSecondary,
      marginTop: 3,
    },
    productPrice: {
      color: colors.brandDark,
      marginTop: 4,
      fontWeight: "600",
    },
    qtyRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    qtyButton: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.brand,
      alignItems: "center",
      justifyContent: "center",
    },
    qtyText: {
      color: "#fff",
      fontSize: 18,
      fontWeight: "700",
      lineHeight: 22,
    },
    qtyValue: {
      minWidth: 24,
      textAlign: "center",
      color: colors.textPrimary,
      fontWeight: "700",
    },
    checkoutBox: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      backgroundColor: colors.surface,
      padding: 12,
      gap: 10,
    },
    checkoutText: {
      color: colors.textPrimary,
      fontWeight: "700",
    },
  });
}
