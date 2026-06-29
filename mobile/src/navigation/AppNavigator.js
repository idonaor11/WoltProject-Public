import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text } from "react-native";
import { Ionicons } from "@expo/vector-icons"; 
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "../components/ScreenState";
import { AuthScreen } from "../screens/AuthScreen";
import { RestaurantsScreen } from "../screens/RestaurantsScreen";
import { RestaurantMenuScreen } from "../screens/RestaurantMenuScreen";
import { OrdersScreen } from "../screens/OrdersScreen";
import { ManagerScreen } from "../screens/ManagerScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { useTheme } from "../context/ThemeContext";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabLabel({ focused, label }) {
  const { colors } = useTheme();
  return (
    <Text
      style={{
        color: focused ? colors.brand : colors.textSecondary,
        fontWeight: focused ? "700": "600",
        fontSize: 12,
      }}
    >
      {label}
    </Text>
  );
}

function CustomerTabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand, 
        tabBarInactiveTintColor: colors.textSecondary, 
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom || 10,
        },
      }}
    >
      <Tab.Screen
        name="RestaurantsTab"
        component={RestaurantsScreen}
        options={{
          title: "Restaurants",
          tabBarLabel: ({ focused }) => <TabLabel focused={focused} label="Restaurants" />,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "restaurant" : "restaurant-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersScreen}
        options={{
          title: "Orders",
          tabBarLabel: ({ focused }) => <TabLabel focused={focused} label="Orders" />,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "receipt" : "receipt-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: "Profile",
          tabBarLabel: ({ focused }) => <TabLabel focused={focused} label="Profile" />,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function OwnerTabs() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets(); 
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60 + insets.bottom, 
          paddingBottom: insets.bottom || 10, 
        },
      }}
    >
      <Tab.Screen
        name="RestaurantsTab"
        component={RestaurantsScreen}
        options={{
          title: "Home",
          tabBarLabel: ({ focused }) => <TabLabel focused={focused} label="Home" />,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ManagerTab"
        component={ManagerScreen}
        options={{
          title: "Manage",
          tabBarLabel: ({ focused }) => <TabLabel focused={focused} label="Manage" />,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "briefcase" : "briefcase-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersScreen}
        options={{
          title: "Orders",
          tabBarLabel: ({ focused }) => <TabLabel focused={focused} label="Orders" />,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "receipt" : "receipt-outline"} size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: "Profile",
          tabBarLabel: ({ focused }) => <TabLabel focused={focused} label="Profile" />,
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { user, loading } = useAuth();
  const { colors } = useTheme();

  if (loading) {
    return <LoadingState text="Restoring session..." />;
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
      }}
    >
      {!user ? (
        <Stack.Screen
          name="Auth"
          component={AuthScreen}
          options={{ headerShown: false }}
        />
      ) : (
        <>
          <Stack.Screen
            name="Home Tabs"
            component={user.role === "owner" ? OwnerTabs : CustomerTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="RestaurantMenu"
            component={RestaurantMenuScreen}
            options={({ navigation }) => ({
              title: "Menu",
              headerLeft: () => (
              <Ionicons
              name="arrow-back"
              size={24}
              color={colors.textPrimary}
              style={{ padding: 10 }}
              onPress={() => navigation.goBack()}
          />
    ),
  })}
/>
        </>
      )}
    </Stack.Navigator>
  );
}