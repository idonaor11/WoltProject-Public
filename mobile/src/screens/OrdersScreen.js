import { useCallback, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { getOrder, getOrders } from "../services/api/orders";
import { EmptyState, ErrorState, LoadingState } from "../components/ScreenState";
import { useTheme } from "../context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function formatOrderDate(order) {
  if (order?.date) {
    return order.date;
  }
  if (order?.createdAt) {
    return formatDateTime(order.createdAt);
  }

  const objectIdDate = getDateFromObjectId(order?.id);
  if (objectIdDate) {
    return formatDateTime(objectIdDate);
  }
  return "No date";
}

function formatDateTime(value) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDateFromObjectId(id) {
  if (!/^[a-fA-F0-9]{24}$/.test(String(id || ""))) {
    return null;
  }
  const seconds = parseInt(String(id).slice(0, 8), 16);
  if (!Number.isFinite(seconds)) {
    return null;
  }
  return new Date(seconds * 1000);
}

export function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const { logout, token } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    if (!token) {
      setOrders([]);
      setSelectedOrder(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const data = await getOrders(token);
      setOrders(Array.isArray(data) ? data : []);
      setError("");
    } catch (loadError) {
      if (loadError.status === 401) {
        await logout();
        return;
      }
      setError(loadError.message || "Could not load order history.");
    } finally {
      setLoading(false);
    }
  }, [logout, token]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  async function selectOrder(orderId) {
    try {
      const detailedOrder = await getOrder(token, orderId);
      setSelectedOrder(detailedOrder);
    } catch (detailError) {
      if (detailError.status === 401) {
        await logout();
        return;
      }
      setError(detailError.message || "Could not load order details.");
    }
  }

  if (loading) {
    return <LoadingState text="Loading your orders..." />;
  }
  if (error) {
    return <ErrorState text={error} />;
  }
  if (!token) {
    return <EmptyState text="Log in to view your orders." />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
    <Text style={styles.header}>My Orders</Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<EmptyState text="No orders yet." />}
        renderItem={({ item }) => (
          <Pressable style={styles.orderCard} onPress={() => selectOrder(item.id)}>
            <Text style={styles.orderTitle}>{item.restaurantName}</Text>
            <Text style={styles.orderMeta}>
              Total: ${Number(item.total).toFixed(2)}
            </Text>
            <Text style={styles.orderMeta}>{formatOrderDate(item)}</Text>
          </Pressable>
        )}
      />

      {selectedOrder ? (
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Order Details</Text>
          <Text style={styles.detailsMeta}>
            Restaurant: {selectedOrder.restaurantName}
          </Text>
          <Text style={styles.detailsMeta}>
            Date: {formatOrderDate(selectedOrder)}
          </Text>
          {selectedOrder.items?.map((item) => (
            <Text key={`${item.id}-${item.name}`} style={styles.detailsRow}>
              {item.quantity} x {item.name} - $
              {(Number(item.price) * Number(item.quantity)).toFixed(2)}
            </Text>
          ))}
          <Text style={styles.detailsTotal}>
            Final Total: ${Number(selectedOrder.total).toFixed(2)}
          </Text>
        </View>
      ) : null}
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
      fontSize: 25,
      fontWeight: "800",
    },
    orderCard: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      marginBottom: 10,
      gap: 4,
    },
    orderTitle: {
      color: colors.textPrimary,
      fontWeight: "700",
    },
    orderMeta: {
      color: colors.textSecondary,
    },
    detailsCard: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      gap: 6,
    },
    detailsTitle: {
      color: colors.textPrimary,
      fontWeight: "800",
      marginBottom: 2,
    },
    detailsMeta: {
      color: colors.textSecondary,
    },
    detailsRow: {
      color: colors.textPrimary,
    },
    detailsTotal: {
      color: colors.success,
      fontWeight: "800",
      marginTop: 8,
    },
  });
}
