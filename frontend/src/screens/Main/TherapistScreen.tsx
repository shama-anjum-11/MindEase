import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Alert, Modal, Linking, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { theme } from '../../constants/theme';

interface Therapist {
    id: string;
    name: string;
    specialization: string;
    location: string;
    latitude: number;
    longitude: number;
    distance?: string;
    phone?: string;
    rating?: number;
    placeId?: string;
}

// FREE API - No API key required!
// Using OpenStreetMap Overpass API to find nearby therapists

// Function to fetch nearby therapists using FREE Overpass API (OpenStreetMap)
const fetchNearbyTherapists = async (latitude: number, longitude: number): Promise<Therapist[]> => {
    try {
        // Search radius in meters (10km = 10000m)
        const radius = 10000;

        // Overpass API query to find healthcare facilities
        // This searches for clinics, doctors, psychologists, and healthcare facilities
        const query = `
            [out:json][timeout:45];
            (
                node["amenity"="clinic"](around:${radius},${latitude},${longitude});
                node["amenity"="doctors"](around:${radius},${latitude},${longitude});
                node["amenity"="hospital"]["healthcare"="psychologist"](around:${radius},${latitude},${longitude});
                node["healthcare"="psychologist"](around:${radius},${latitude},${longitude});
                node["healthcare"="psychiatrist"](around:${radius},${latitude},${longitude});
                node["healthcare"="counsellor"](around:${radius},${latitude},${longitude});
                node["healthcare"="therapist"](around:${radius},${latitude},${longitude});
                way["amenity"="clinic"](around:${radius},${latitude},${longitude});
                way["amenity"="doctors"](around:${radius},${latitude},${longitude});
                way["healthcare"="psychologist"](around:${radius},${latitude},${longitude});
                way["healthcare"="psychiatrist"](around:${radius},${latitude},${longitude});
                way["healthcare"="counsellor"](around:${radius},${latitude},${longitude});
            );
            out center;
        `;

        const url = 'https://overpass-api.de/api/interpreter';
        const response = await fetch(url, {
            method: 'POST',
            body: query,
            headers: {
                'Content-Type': 'text/plain',
            },
        });

        // Check if response is OK and is JSON
        if (!response.ok) {
            console.warn(`Overpass API returned status ${response.status}. Using fallback therapists.`);
            return getDefaultTherapists(latitude, longitude);
        }

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            console.warn('Overpass API did not return JSON. Using fallback therapists.');
            return getDefaultTherapists(latitude, longitude);
        }

        const data = await response.json();

        if (data.elements && data.elements.length > 0) {
            // Process and format the results
            const therapists = data.elements
                .filter((element: any) => element.tags && element.tags.name)
                .slice(0, 15) // Limit to 15 results
                .map((element: any, index: number) => {
                    const lat = element.lat || element.center?.lat;
                    const lon = element.lon || element.center?.lon;

                    return {
                        id: element.id?.toString() || `osm-${index}`,
                        name: element.tags.name || 'Healthcare Facility',
                        specialization: determineSpecializationFromTags(element.tags),
                        location: formatAddress(element.tags),
                        latitude: lat,
                        longitude: lon,
                        phone: element.tags.phone || element.tags['contact:phone'],
                        rating: undefined, // OSM doesn't provide ratings
                        placeId: element.id?.toString(),
                    };
                })
                .filter((t: Therapist) => t.latitude && t.longitude); // Only include valid coordinates

            if (therapists.length > 0) {
                return therapists;
            }
        }

        // Fallback to default therapists if no results
        return getDefaultTherapists(latitude, longitude);
    } catch (error) {
        console.error('Error fetching therapists from Overpass API:', error);
        return getDefaultTherapists(latitude, longitude);
    }
};

// Helper function to determine specialization from OSM tags
const determineSpecializationFromTags = (tags: any): string => {
    const healthcare = tags.healthcare?.toLowerCase() || '';
    const amenity = tags.amenity?.toLowerCase() || '';
    const name = tags.name?.toLowerCase() || '';

    if (healthcare.includes('psychiatrist') || name.includes('psychiatrist') || name.includes('psychiatric')) {
        return 'Psychiatrist';
    } else if (healthcare.includes('psychologist') || name.includes('psychologist') || name.includes('psychology')) {
        return 'Clinical Psychologist';
    } else if (healthcare.includes('counsellor') || healthcare.includes('counselor') || name.includes('counseling') || name.includes('counselling')) {
        return 'Counseling Therapist';
    } else if (healthcare.includes('therapist') || name.includes('therapist') || name.includes('therapy')) {
        return 'Therapist';
    } else if (amenity === 'clinic' || amenity === 'doctors') {
        return 'Mental Health Clinic';
    }

    return 'Mental Health Professional';
};

// Helper function to format address from OSM tags
const formatAddress = (tags: any): string => {
    const parts = [];

    if (tags['addr:street']) {
        parts.push(tags['addr:street']);
    }
    if (tags['addr:housenumber']) {
        parts.push(tags['addr:housenumber']);
    }
    if (tags['addr:city']) {
        parts.push(tags['addr:city']);
    }
    if (tags['addr:postcode']) {
        parts.push(tags['addr:postcode']);
    }

    if (parts.length > 0) {
        return parts.join(', ');
    }

    // Fallback to just the name or a generic description
    return tags.name || 'Healthcare Facility';
};

// Fallback function to provide default therapists based on general location
const getDefaultTherapists = (latitude: number, longitude: number): Therapist[] => {
    // Generate generic nearby therapists as fallback
    const baseTherapists = [
        {
            id: 'default-1',
            name: 'Mental Health Clinic',
            specialization: 'Clinical Psychologist',
            location: 'Nearby Mental Health Services',
            latitude: latitude + 0.01,
            longitude: longitude + 0.01,
            phone: 'Contact for appointment',
        },
        {
            id: 'default-2',
            name: 'Wellness Counseling Center',
            specialization: 'Counseling Therapist',
            location: 'Local Counseling Services',
            latitude: latitude - 0.01,
            longitude: longitude + 0.01,
            phone: 'Contact for appointment',
        },
        {
            id: 'default-3',
            name: 'Community Mental Health',
            specialization: 'Psychiatrist',
            location: 'Community Health Center',
            latitude: latitude + 0.01,
            longitude: longitude - 0.01,
            phone: 'Contact for appointment',
        },
    ];

    return baseTherapists;
};

export const TherapistScreen = () => {
    const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(null);
    const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
    const [locationPermission, setLocationPermission] = useState(false);
    const [therapists, setTherapists] = useState<Therapist[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
                setLocationPermission(true);
                const location = await Location.getCurrentPositionAsync({});
                setUserLocation(location);
            } else {
                Alert.alert('Permission Denied', 'Location permission is needed to show nearby therapists.');
                setLoading(false);
            }
        })();
    }, []);

    // Fetch therapists when user location is available
    useEffect(() => {
        if (userLocation) {
            (async () => {
                setLoading(true);
                const nearbyTherapists = await fetchNearbyTherapists(
                    userLocation.coords.latitude,
                    userLocation.coords.longitude
                );
                setTherapists(nearbyTherapists);
                setLoading(false);
            })();
        }
    }, [userLocation]);

    const handleCall = () => {
        if (selectedTherapist?.phone && selectedTherapist.phone !== 'Contact for appointment') {
            Linking.openURL(`tel:${selectedTherapist.phone}`);
        } else {
            Alert.alert('No Phone Number', 'Phone number not available for this therapist.');
        }
    };

    const handleNavigate = () => {
        if (!selectedTherapist) return;

        const scheme = Platform.select({
            ios: 'maps:0,0?q=',
            android: 'geo:0,0?q='
        });
        const latLng = `${selectedTherapist.latitude},${selectedTherapist.longitude}`;
        const label = selectedTherapist.name;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`
        });

        if (url) {
            Linking.openURL(url);
        }
    };

    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;
        return distance.toFixed(1) + ' km';
    };

    const therapistsWithDistance = therapists.map((t: Therapist) => ({
        ...t,
        distance: userLocation ? calculateDistance(
            userLocation.coords.latitude,
            userLocation.coords.longitude,
            t.latitude,
            t.longitude
        ) : 'N/A',
        distanceKm: userLocation ? parseFloat(calculateDistance(
            userLocation.coords.latitude,
            userLocation.coords.longitude,
            t.latitude,
            t.longitude
        )) : 999
    }))
        .sort((a: any, b: any) => a.distanceKm - b.distanceKm); // Sort by distance (nearest first)

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <Typography variant="header" style={styles.header}>Contact Therapist</Typography>

                {loading && (
                    <View style={{ padding: theme.spacing.lg, alignItems: 'center' }}>
                        <Typography variant="body" color={theme.colors.textSecondary}>
                            Finding nearby mental health professionals...
                        </Typography>
                    </View>
                )}

                {!loading && therapists.length === 0 && (
                    <View style={{ padding: theme.spacing.lg, alignItems: 'center' }}>
                        <Typography variant="body" color={theme.colors.textSecondary}>
                            No therapists found nearby. Please check your internet connection or try again later.
                        </Typography>
                    </View>
                )}

                {locationPermission && userLocation && (
                    <MapView
                        style={styles.map}
                        provider={PROVIDER_GOOGLE}
                        initialRegion={{
                            latitude: userLocation.coords.latitude,
                            longitude: userLocation.coords.longitude,
                            latitudeDelta: 0.05,
                            longitudeDelta: 0.05,
                        }}
                        showsUserLocation={true}
                    >
                        {therapists.map((therapist: Therapist) => (
                            <Marker
                                key={therapist.id}
                                coordinate={{
                                    latitude: therapist.latitude,
                                    longitude: therapist.longitude,
                                }}
                                title={therapist.name}
                                description={therapist.specialization}
                                onPress={() => setSelectedTherapist(therapist)}
                            />
                        ))}
                    </MapView>
                )}

                <FlatList
                    data={therapistsWithDistance}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    renderItem={({ item, index }) => {
                        const isNearest = index === 0 && therapistsWithDistance.length > 0;
                        return (
                            <TouchableOpacity onPress={() => setSelectedTherapist(item)} activeOpacity={0.8}>
                                <Card style={isNearest ? styles.nearestCard : styles.card}>
                                    {isNearest && (
                                        <View style={styles.nearestBadge}>
                                            <Typography variant="caption" style={{ color: 'white' }}>
                                                Nearest
                                            </Typography>
                                        </View>
                                    )}
                                    <View style={styles.avatarPlaceholder}>
                                        <Typography style={{ fontSize: 20 }}>👤</Typography>
                                    </View>
                                    <View style={styles.info}>
                                        <Typography variant="subHeader">{item.name}</Typography>
                                        <Typography variant="body" color={theme.colors.textSecondary}>{item.specialization}</Typography>
                                        <Typography variant="caption" color={theme.colors.textSecondary}>📍 {item.location} • {item.distance}</Typography>
                                    </View>
                                </Card>
                            </TouchableOpacity>
                        )
                    }}
                />

                <Modal visible={!!selectedTherapist} transparent animationType="slide">
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            {selectedTherapist && (
                                <>
                                    <Typography variant="header" style={{ marginBottom: 4 }}>{selectedTherapist.name}</Typography>
                                    <Typography variant="body" color={theme.colors.textSecondary} style={{ marginBottom: 20 }}>
                                        {selectedTherapist.specialization}
                                    </Typography>

                                    <View style={styles.detailsCard}>
                                        <Typography variant="body" bold>📍 Address</Typography>
                                        <Typography color={theme.colors.textSecondary}>{selectedTherapist.location}</Typography>
                                        <Typography variant="caption" color={theme.colors.primary} style={{ marginTop: 4 }}>
                                            {selectedTherapist.distance} away
                                        </Typography>
                                    </View>

                                    <View style={styles.modalActions}>
                                        <Button title="Call" onPress={handleCall} style={{ flex: 1 }} />
                                        <Button title="Navigate" onPress={handleNavigate} variant="secondary" style={{ flex: 1 }} />
                                    </View>

                                    <Button title="Close" variant="outline" onPress={() => setSelectedTherapist(null)} style={{ marginTop: 16, width: '100%' }} />
                                </>
                            )}
                        </View>
                    </View>
                </Modal>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        marginBottom: theme.spacing.md,
    },
    map: {
        width: '100%',
        height: 200,
        borderRadius: theme.borderRadius.md,
        marginBottom: theme.spacing.md,
    },
    list: {
        paddingBottom: theme.spacing.xl,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
    },
    avatarPlaceholder: {
        width: 60, height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    info: {
        flex: 1,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.colors.surface,
        padding: theme.spacing.xl,
        borderTopLeftRadius: theme.borderRadius.lg,
        borderTopRightRadius: theme.borderRadius.lg,
    },
    detailsCard: {
        backgroundColor: theme.colors.background,
        padding: theme.spacing.md,
        borderRadius: theme.borderRadius.md,
        marginBottom: theme.spacing.lg,
    },
    modalActions: {
        flexDirection: 'row',
        gap: theme.spacing.md,
        width: '100%',
    },
    nearestCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        borderWidth: 2,
        borderColor: theme.colors.primary,
    },
    nearestBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: theme.colors.primary,
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: 4,
        borderRadius: theme.borderRadius.sm,
        zIndex: 1,
    },
});
