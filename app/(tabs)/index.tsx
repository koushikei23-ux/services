import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

type ThemeMode = "dark" | "light";
type ScreenName = "login" | "services" | "favorites" | "summary" | "admin";

type Category =
  | "Academic"
  | "Hostel"
  | "Transport"
  | "Health"
  | "Food"
  | "Administration"
  | "Placement"
  | "Exam Support";

type StudentProfile = {
  email: string;
  name: string;
  department: string;
  year: string;
  isAdmin: boolean;
};

type Service = {
  id: string;
  name: string;
  category: Category;
  location: string;
  timing: string;
  contact: string;
  description: string;
  isOpen: boolean;
};

const STORAGE_SERVICES = "student_services_data_v1";
const STORAGE_THEME = "student_services_theme_v1";
const STORAGE_FAVORITES = "student_services_favorites_v1";

const categories: Category[] = [
  "Academic",
  "Hostel",
  "Transport",
  "Health",
  "Food",
  "Administration",
  "Placement",
  "Exam Support",
];

const defaultServices: Service[] = [
  {
    id: "1",
    name: "Central Library",
    category: "Academic",
    location: "Block A, Ground Floor",
    timing: "8:00 AM - 8:00 PM",
    contact: "9876543210",
    description: "Provides books, journals, and digital resources for students.",
    isOpen: true,
  },
  {
    id: "2",
    name: "Placement Cell",
    category: "Placement",
    location: "Placement Block, Room 101",
    timing: "9:00 AM - 5:00 PM",
    contact: "9876501234",
    description: "Supports internships, placement training, and career guidance.",
    isOpen: true,
  },
  {
    id: "3",
    name: "Exam Cell",
    category: "Exam Support",
    location: "Admin Block, First Floor",
    timing: "9:30 AM - 4:30 PM",
    contact: "9123456780",
    description: "Handles exam schedules, hall tickets, and academic records.",
    isOpen: true,
  },
  {
    id: "4",
    name: "Hostel Office",
    category: "Hostel",
    location: "Hostel Main Block",
    timing: "8:30 AM - 6:00 PM",
    contact: "9988776655",
    description: "Manages hostel room allocation, complaints, and facilities.",
    isOpen: true,
  },
  {
    id: "5",
    name: "Medical Center",
    category: "Health",
    location: "Campus Health Block",
    timing: "24 Hours",
    contact: "9000011111",
    description: "Provides first aid, general medical consultation, and emergency support.",
    isOpen: true,
  },
  {
    id: "6",
    name: "Transport Office",
    category: "Transport",
    location: "Main Gate Office",
    timing: "8:00 AM - 5:00 PM",
    contact: "9012345678",
    description: "Handles bus routes, transport timings, and pass issues.",
    isOpen: false,
  },
  {
    id: "7",
    name: "Main Canteen",
    category: "Food",
    location: "Student Activity Center",
    timing: "7:30 AM - 7:00 PM",
    contact: "9090909090",
    description: "Provides meals, snacks, beverages, and refreshment services.",
    isOpen: true,
  },
  {
    id: "8",
    name: "Student Help Desk",
    category: "Administration",
    location: "Admin Block Entrance",
    timing: "9:00 AM - 5:00 PM",
    contact: "9444444444",
    description: "General support desk for student requests and guidance.",
    isOpen: true,
  },
];

export default function Home() {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [screen, setScreen] = useState<ScreenName>("login");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");

  const [currentUser, setCurrentUser] = useState<StudentProfile | null>(null);
  const [services, setServices] = useState<Service[]>(defaultServices);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">("All");

  const [adminName, setAdminName] = useState("");
  const [adminCategory, setAdminCategory] = useState<Category>("Academic");
  const [adminLocation, setAdminLocation] = useState("");
  const [adminTiming, setAdminTiming] = useState("");
  const [adminContact, setAdminContact] = useState("");
  const [adminDescription, setAdminDescription] = useState("");
  const [adminOpen, setAdminOpen] = useState(true);

  useEffect(() => {
    loadSavedData();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_SERVICES, JSON.stringify(services)).catch(() => {});
  }, [services]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_THEME, theme).catch(() => {});
  }, [theme]);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_FAVORITES, JSON.stringify(favoriteIds)).catch(() => {});
  }, [favoriteIds]);

  const loadSavedData = async () => {
    try {
      const savedServices = await AsyncStorage.getItem(STORAGE_SERVICES);
      const savedTheme = await AsyncStorage.getItem(STORAGE_THEME);
      const savedFavorites = await AsyncStorage.getItem(STORAGE_FAVORITES);

      if (savedServices) setServices(JSON.parse(savedServices));
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
      if (savedFavorites) setFavoriteIds(JSON.parse(savedFavorites));
    } catch {
      Alert.alert("Notice", "Unable to load saved data.");
    }
  };

  const palette =
    theme === "dark"
      ? {
          bg: "#0f172a",
          card: "#1e293b",
          text: "#ffffff",
          muted: "#cbd5e1",
          inputBg: "#ffffff",
          inputText: "#111111",
          chip: "#334155",
          primary: "#2563eb",
          success: "#16a34a",
          danger: "#dc2626",
          border: "#475569",
          warning: "#f59e0b",
        }
      : {
          bg: "#f8fafc",
          card: "#ffffff",
          text: "#111827",
          muted: "#4b5563",
          inputBg: "#ffffff",
          inputText: "#111111",
          chip: "#e5e7eb",
          primary: "#2563eb",
          success: "#16a34a",
          danger: "#dc2626",
          border: "#d1d5db",
          warning: "#f59e0b",
        };

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const categoryMatch =
        selectedCategory === "All" || service.category === selectedCategory;

      const searchMatch =
        service.name.toLowerCase().includes(searchText.toLowerCase()) ||
        service.location.toLowerCase().includes(searchText.toLowerCase()) ||
        service.description.toLowerCase().includes(searchText.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [services, selectedCategory, searchText]);

  const favoriteServices = useMemo(() => {
    return services.filter((service) => favoriteIds.includes(service.id));
  }, [services, favoriteIds]);

  const totalServices = services.length;
  const openServices = services.filter((s) => s.isOpen).length;
  const closedServices = services.filter((s) => !s.isOpen).length;
  const mostUsedCategory = categories.reduce((best, current) => {
    const bestCount = services.filter((s) => s.category === best).length;
    const currentCount = services.filter((s) => s.category === current).length;
    return currentCount > bestCount ? current : best;
  }, categories[0]);

  const handleLogin = () => {
    const trimmedEmail = email.trim().toLowerCase();
    const regex = /^[^\s@]+@bitsathy\.ac\.in$/;

    if (!regex.test(trimmedEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid bitsathy.ac.in email.");
      return;
    }

    if (!name.trim() || !department.trim() || !year.trim()) {
      Alert.alert("Missing Details", "Please fill all student details.");
      return;
    }

    const isAdmin = trimmedEmail === "admin@bitsathy.ac.in";

    setCurrentUser({
      email: trimmedEmail,
      name: name.trim(),
      department: department.trim(),
      year: year.trim(),
      isAdmin,
    });

    setScreen(isAdmin ? "admin" : "services");
  };

  const toggleFavorite = (serviceId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const createService = () => {
    if (
      !adminName.trim() ||
      !adminLocation.trim() ||
      !adminTiming.trim() ||
      !adminContact.trim() ||
      !adminDescription.trim()
    ) {
      Alert.alert("Missing Details", "Please fill all service details.");
      return;
    }

    const newService: Service = {
      id: Date.now().toString(),
      name: adminName.trim(),
      category: adminCategory,
      location: adminLocation.trim(),
      timing: adminTiming.trim(),
      contact: adminContact.trim(),
      description: adminDescription.trim(),
      isOpen: adminOpen,
    };

    setServices((prev) => [newService, ...prev]);

    setAdminName("");
    setAdminLocation("");
    setAdminTiming("");
    setAdminContact("");
    setAdminDescription("");
    setAdminCategory("Academic");
    setAdminOpen(true);

    Alert.alert("Created", "Service added successfully.");
  };

  const deleteService = (serviceId: string) => {
    Alert.alert("Delete Service", "Do you want to delete this service?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          setServices((prev) => prev.filter((service) => service.id !== serviceId));
          setFavoriteIds((prev) => prev.filter((id) => id !== serviceId));
        },
      },
    ]);
  };

  const logout = () => {
    setCurrentUser(null);
    setEmail("");
    setName("");
    setDepartment("");
    setYear("");
    setSearchText("");
    setSelectedCategory("All");
    setScreen("login");
  };

  const renderTopBar = () => (
    <View style={[styles.topBar, { borderBottomColor: palette.border }]}>
      <Text style={[styles.brand, { color: palette.text }]}>
        Student Services Finder
      </Text>

      <View style={styles.topActions}>
        <Text style={[styles.smallText, { color: palette.text }]}>
          {theme === "dark" ? "Dark" : "Light"}
        </Text>
        <Switch
          value={theme === "dark"}
          onValueChange={(value) => setTheme(value ? "dark" : "light")}
        />
      </View>
    </View>
  );

  const renderTabs = () => {
    if (!currentUser) return null;

    const tabs: ScreenName[] = currentUser.isAdmin
      ? ["admin", "services", "favorites", "summary"]
      : ["services", "favorites", "summary"];

    return (
      <View style={styles.tabRow}>
        {tabs.map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setScreen(tab)}
            style={[
              styles.tabButton,
              {
                backgroundColor: screen === tab ? palette.primary : palette.chip,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: screen === tab ? "#fff" : palette.text },
              ]}
            >
              {tab === "admin"
                ? "Admin"
                : tab === "services"
                ? "Services"
                : tab === "favorites"
                ? "Favorites"
                : "Summary"}
            </Text>
          </Pressable>
        ))}

        <Pressable
          onPress={logout}
          style={[styles.tabButton, { backgroundColor: palette.danger }]}
        >
          <Text style={[styles.tabText, { color: "#fff" }]}>Logout</Text>
        </Pressable>
      </View>
    );
  };

  const renderLogin = () => (
    <View style={[styles.centerContainer, { backgroundColor: palette.bg }]}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.title, { color: palette.text }]}>
          Student Services Finder
        </Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>
          Login using your BITSATHY email
        </Text>

        <TextInput
          placeholder="BITSATHY Email"
          placeholderTextColor="#777"
          value={email}
          onChangeText={setEmail}
          style={[
            styles.input,
            { backgroundColor: palette.inputBg, color: palette.inputText },
          ]}
        />
        <TextInput
          placeholder="Student Name"
          placeholderTextColor="#777"
          value={name}
          onChangeText={setName}
          style={[
            styles.input,
            { backgroundColor: palette.inputBg, color: palette.inputText },
          ]}
        />
        <TextInput
          placeholder="Department"
          placeholderTextColor="#777"
          value={department}
          onChangeText={setDepartment}
          style={[
            styles.input,
            { backgroundColor: palette.inputBg, color: palette.inputText },
          ]}
        />
        <TextInput
          placeholder="Year"
          placeholderTextColor="#777"
          value={year}
          onChangeText={setYear}
          style={[
            styles.input,
            { backgroundColor: palette.inputBg, color: palette.inputText },
          ]}
        />

        <Pressable
          style={[styles.primaryButton, { backgroundColor: palette.primary }]}
          onPress={handleLogin}
        >
          <Text style={styles.primaryButtonText}>LOGIN</Text>
        </Pressable>

        <Text style={[styles.noteText, { color: palette.muted }]}>
          Admin login email: admin@bitsathy.ac.in
        </Text>
      </View>
    </View>
  );

  const renderServices = () => {
    if (!currentUser) return null;

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.bg }}
        contentContainerStyle={styles.scrollContent}
      >
        {renderTabs()}

        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Welcome, {currentUser.name}
          </Text>
          <Text style={[styles.profileText, { color: palette.muted }]}>
            {currentUser.department} | Year {currentUser.year}
          </Text>
          <Text style={[styles.profileText, { color: palette.muted }]}>
            {currentUser.email}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <TextInput
            placeholder="Search services"
            placeholderTextColor="#777"
            value={searchText}
            onChangeText={setSearchText}
            style={[
              styles.input,
              {
                backgroundColor: palette.inputBg,
                color: palette.inputText,
                marginTop: 0,
              },
            ]}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoryRow}>
              {(["All", ...categories] as (Category | "All")[]).map((category) => (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor:
                        selectedCategory === category ? palette.primary : palette.chip,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      {
                        color: selectedCategory === category ? "#fff" : palette.text,
                      },
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {filteredServices.length === 0 ? (
          <View
            style={[
              styles.card,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              No services found.
            </Text>
          </View>
        ) : (
          filteredServices.map((service) => {
            const isFavorite = favoriteIds.includes(service.id);

            return (
              <View
                key={service.id}
                style={[
                  styles.card,
                  { backgroundColor: palette.card, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.serviceTitle, { color: palette.text }]}>
                  {service.name}
                </Text>
                <Text style={[styles.metaText, { color: palette.muted }]}>
                  Category: {service.category}
                </Text>
                <Text style={[styles.metaText, { color: palette.muted }]}>
                  Location: {service.location}
                </Text>
                <Text style={[styles.metaText, { color: palette.muted }]}>
                  Timing: {service.timing}
                </Text>
                <Text style={[styles.metaText, { color: palette.muted }]}>
                  Contact: {service.contact}
                </Text>
                <Text style={[styles.descriptionText, { color: palette.text }]}>
                  {service.description}
                </Text>

                <Text
                  style={[
                    styles.statusText,
                    { color: service.isOpen ? palette.success : palette.danger },
                  ]}
                >
                  {service.isOpen ? "Status: Open" : "Status: Closed"}
                </Text>

                <Pressable
                  style={[
                    styles.favoriteButton,
                    { backgroundColor: isFavorite ? palette.warning : palette.primary },
                  ]}
                  onPress={() => toggleFavorite(service.id)}
                >
                  <Text style={styles.primaryButtonText}>
                    {isFavorite ? "REMOVE FAVORITE" : "ADD TO FAVORITES"}
                  </Text>
                </Pressable>
              </View>
            );
          })
        )}
      </ScrollView>
    );
  };

  const renderFavorites = () => (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={styles.scrollContent}
    >
      {renderTabs()}

      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Favorite Services
        </Text>
      </View>

      {favoriteServices.length === 0 ? (
        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            No favorite services added.
          </Text>
        </View>
      ) : (
        favoriteServices.map((service) => (
          <View
            key={service.id}
            style={[
              styles.card,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.serviceTitle, { color: palette.text }]}>
              {service.name}
            </Text>
            <Text style={[styles.metaText, { color: palette.muted }]}>
              {service.category} | {service.location}
            </Text>
            <Text style={[styles.metaText, { color: palette.muted }]}>
              Contact: {service.contact}
            </Text>

            <Pressable
              style={[styles.favoriteButton, { backgroundColor: palette.warning }]}
              onPress={() => toggleFavorite(service.id)}
            >
              <Text style={styles.primaryButtonText}>REMOVE FAVORITE</Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );

  const renderSummary = () => (
    <ScrollView
      style={{ flex: 1, backgroundColor: palette.bg }}
      contentContainerStyle={styles.scrollContent}
    >
      {renderTabs()}

      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          Services Dashboard
        </Text>
        <Text style={[styles.summaryText, { color: palette.text }]}>
          Total Services: {totalServices}
        </Text>
        <Text style={[styles.summaryText, { color: palette.text }]}>
          Open Services: {openServices}
        </Text>
        <Text style={[styles.summaryText, { color: palette.text }]}>
          Closed Services: {closedServices}
        </Text>
        <Text style={[styles.summaryText, { color: palette.text }]}>
          Favorite Services: {favoriteIds.length}
        </Text>
        <Text style={[styles.summaryText, { color: palette.text }]}>
          Most Used Category: {mostUsedCategory}
        </Text>
      </View>

      {services.map((service) => (
        <View
          key={service.id}
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.serviceTitle, { color: palette.text }]}>
            {service.name}
          </Text>
          <Text style={[styles.metaText, { color: palette.muted }]}>
            Category: {service.category}
          </Text>
          <Text style={[styles.metaText, { color: palette.muted }]}>
            Status: {service.isOpen ? "Open" : "Closed"}
          </Text>
        </View>
      ))}
    </ScrollView>
  );

  const renderAdmin = () => {
    if (!currentUser?.isAdmin) return null;

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.bg }}
        contentContainerStyle={styles.scrollContent}
      >
        {renderTabs()}

        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Add Service
          </Text>

          <TextInput
            placeholder="Service Name"
            placeholderTextColor="#777"
            value={adminName}
            onChangeText={setAdminName}
            style={[
              styles.input,
              { backgroundColor: palette.inputBg, color: palette.inputText },
            ]}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoryRow}>
              {categories.map((category) => (
                <Pressable
                  key={category}
                  onPress={() => setAdminCategory(category)}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor:
                        adminCategory === category ? palette.primary : palette.chip,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      {
                        color: adminCategory === category ? "#fff" : palette.text,
                      },
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <TextInput
            placeholder="Location"
            placeholderTextColor="#777"
            value={adminLocation}
            onChangeText={setAdminLocation}
            style={[
              styles.input,
              { backgroundColor: palette.inputBg, color: palette.inputText },
            ]}
          />
          <TextInput
            placeholder="Timing"
            placeholderTextColor="#777"
            value={adminTiming}
            onChangeText={setAdminTiming}
            style={[
              styles.input,
              { backgroundColor: palette.inputBg, color: palette.inputText },
            ]}
          />
          <TextInput
            placeholder="Contact"
            placeholderTextColor="#777"
            value={adminContact}
            onChangeText={setAdminContact}
            style={[
              styles.input,
              { backgroundColor: palette.inputBg, color: palette.inputText },
            ]}
          />
          <TextInput
            placeholder="Description"
            placeholderTextColor="#777"
            value={adminDescription}
            onChangeText={setAdminDescription}
            style={[
              styles.input,
              { backgroundColor: palette.inputBg, color: palette.inputText },
            ]}
          />

          <View style={styles.openToggleRow}>
            <Text style={[styles.metaText, { color: palette.text }]}>
              Service Open
            </Text>
            <Switch value={adminOpen} onValueChange={setAdminOpen} />
          </View>

          <Pressable
            style={[styles.primaryButton, { backgroundColor: palette.primary }]}
            onPress={createService}
          >
            <Text style={styles.primaryButtonText}>ADD SERVICE</Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Existing Services
          </Text>

          {services.map((service) => (
            <View key={service.id} style={styles.adminItem}>
              <Text style={[styles.serviceTitle, { color: palette.text }]}>
                {service.name}
              </Text>
              <Text style={[styles.metaText, { color: palette.muted }]}>
                {service.category} | {service.location}
              </Text>
              <Text style={[styles.metaText, { color: palette.muted }]}>
                {service.isOpen ? "Open" : "Closed"}
              </Text>

              <Pressable
                style={[styles.deleteButton, { backgroundColor: palette.danger }]}
                onPress={() => deleteService(service.id)}
              >
                <Text style={styles.primaryButtonText}>DELETE</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
      />
      {renderTopBar()}
      {screen === "login" && renderLogin()}
      {screen === "services" && renderServices()}
      {screen === "favorites" && renderFavorites()}
      {screen === "summary" && renderSummary()}
      {screen === "admin" && renderAdmin()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    paddingTop: 45,
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
  },
  brand: {
    fontSize: 22,
    fontWeight: "800",
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  smallText: {
    fontSize: 13,
    fontWeight: "600",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 18,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 32,
  },
  card: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 16,
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  profileText: {
    fontSize: 14,
    marginTop: 3,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  primaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  favoriteButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  deleteButton: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    alignSelf: "flex-start",
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
  noteText: {
    marginTop: 12,
    textAlign: "center",
    fontSize: 12,
  },
  tabRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
    flexWrap: "wrap",
  },
  tabButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  tabText: {
    fontWeight: "800",
  },
  categoryRow: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  categoryChipText: {
    fontWeight: "700",
  },
  serviceTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  metaText: {
    fontSize: 14,
    marginTop: 4,
  },
  descriptionText: {
    fontSize: 14,
    marginTop: 10,
    lineHeight: 20,
  },
  statusText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "700",
  },
  summaryText: {
    fontSize: 15,
    marginTop: 10,
    fontWeight: "600",
  },
  adminItem: {
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#d1d5db",
  },
  openToggleRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});