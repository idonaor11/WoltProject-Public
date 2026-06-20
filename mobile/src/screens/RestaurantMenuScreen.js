import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRoute } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { createOrder } from "../services/api/orders";
import { getRestaurantProducts } from "../services/api/restaurants";
import { EmptyState, ErrorState, LoadingState } from "../components/ScreenState";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../theme/colors";

export function RestaurantMenuScreen() {
  const route = useRoute();
  const { restaurant } = route.params;
  const { token, user } = useAuth();

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getRestaurantProducts(restaurant.id);
        setProducts(Array.isArray(data) ? data : []);
      } catch (loadError) {
        setError(loadError.message || "Could not load menu.");
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [restaurant.id]);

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

  async function placeOrder() {
    if (!token) {
      Alert.alert("Please log in", "You must be logged in to place an order.");
      return;
    }
    if (!cartSummary.items.length) {
      Alert.alert("Empty cart", "Add at least one item before checkout.");
      return;
    }

    try {
      await createOrder(token, {
        restaurantName: restaurant.name,
        total: cartSummary.total,
        items: cartSummary.items,
        userEmail: user?.email,
      });
      Alert.alert("Order placed", "Your order was saved successfully.");
      setCart({});
    } catch (orderError) {
      Alert.alert("Order failed", orderError.message || "Could not place order.");
    }
  }

  if (loading) {
    return <LoadingState text="Loading menu..." />;
  }
  if (error) {
    return <ErrorState text={error} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{restaurant.name}</Text>
      <Text style={styles.subtitle}>{restaurant.foodType || "Menu"}</Text>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<EmptyState text="No products yet." />}
        renderItem={({ item }) => {
          const qty = cart[item.id] || 0;
          return (
            <View style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{item.name}</Text>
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

const styles = StyleSheet.create({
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
    marginBottom: 8,
  },
  card: {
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
  productName: {
    color: colors.textPrimary,
    fontWeight: "700",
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
    borderRadius: 14,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  checkoutText: {
    color: colors.textPrimary,
    fontWeight: "700",
  },
});
