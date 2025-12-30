import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, getUserProfile } from "@/lib/auth";
import { getDoctorProfile } from "@/lib/doctors";
import { createAppointment } from "@/lib/appointments";
import type { DoctorProfile, UserProfile } from "@/types/models";

// Generate time slots
const TIME_SLOTS = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM",
    "05:00 PM", "05:30 PM", "06:00 PM"
];

// Generate next 7 days
const getNextDays = () => {
    const days = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        days.push({
            date: date.toISOString().split("T")[0],
            dayName: dayNames[date.getDay()],
            dayNum: date.getDate(),
            month: monthNames[date.getMonth()],
            isToday: i === 0,
        });
    }
    return days;
};

export default function BookAppointmentScreen() {
    const { doctorId } = useLocalSearchParams<{ doctorId: string }>();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
    const [doctorUser, setDoctorUser] = useState<UserProfile | null>(null);

    const [selectedDate, setSelectedDate] = useState<string>("");
    const [selectedTime, setSelectedTime] = useState<string>("");
    const [notes, setNotes] = useState("");
    const [days] = useState(getNextDays());

    useEffect(() => {
        loadDoctor();
    }, [doctorId]);

    const loadDoctor = async () => {
        if (!doctorId) return;

        try {
            const [dProfile, uProfile] = await Promise.all([
                getDoctorProfile(doctorId),
                getUserProfile(doctorId),
            ]);
            setDoctor(dProfile);
            setDoctorUser(uProfile);

            // Default to first day
            if (days.length > 0) {
                setSelectedDate(days[0].date);
            }
        } catch (error) {
            console.error("Error loading doctor:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleBooking = async () => {
        if (!selectedDate || !selectedTime) {
            Alert.alert("Required", "Please select a date and time slot");
            return;
        }

        const user = await getCurrentUser();
        if (!user || !doctorId) {
            Alert.alert("Error", "Please login to book");
            return;
        }

        setBooking(true);
        try {
            await createAppointment({
                patientId: user.$id,
                doctorId: doctorId,
                date: selectedDate,
                slot: selectedTime,
                symptoms: notes,
            });

            Alert.alert(
                "Booking Confirmed! 🎉",
                `Your appointment with Dr. ${doctorUser?.name} is scheduled for ${selectedDate} at ${selectedTime}`,
                [
                    {
                        text: "View Appointments",
                        onPress: () => router.replace("/(patient)/appointments"),
                    },
                ]
            );
        } catch (error: any) {
            console.error("Booking error:", error);
            Alert.alert("Error", error.message || "Failed to book appointment");
        } finally {
            setBooking(false);
        }
    };

    if (loading) {
        return (
            <View className="flex-1 bg-gray-50 items-center justify-center">
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    return (
        <ScrollView className="flex-1 bg-gray-50">
            {/* Header */}
            <View className="bg-white p-4 border-b border-gray-200">
                <View className="flex-row items-center">
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#374151" />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900 ml-4">Book Appointment</Text>
                </View>
            </View>

            <View className="p-4">
                {/* Doctor Info Card */}
                <View className="bg-white rounded-xl p-4 border border-gray-100 mb-4">
                    <View className="flex-row items-center">
                        <View className="w-14 h-14 bg-blue-100 rounded-full items-center justify-center">
                            <Text className="text-xl font-bold text-blue-600">
                                {doctorUser?.name?.charAt(0) || "D"}
                            </Text>
                        </View>
                        <View className="ml-3 flex-1">
                            <Text className="text-lg font-bold text-gray-900">
                                Dr. {doctorUser?.name}
                            </Text>
                            <Text className="text-gray-500">{doctor?.designation}</Text>
                            <View className="flex-row items-center mt-1">
                                <View className="bg-blue-50 px-2 py-0.5 rounded">
                                    <Text className="text-blue-600 text-xs">{doctor?.category}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Date Selection */}
                <View className="mb-4">
                    <Text className="text-lg font-bold text-gray-900 mb-3">Select Date</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        <View className="flex-row gap-2">
                            {days.map((day) => (
                                <TouchableOpacity
                                    key={day.date}
                                    onPress={() => setSelectedDate(day.date)}
                                    className={`w-16 py-3 rounded-xl items-center border-2 ${selectedDate === day.date
                                        ? "bg-blue-600 border-blue-600"
                                        : "bg-white border-gray-200"
                                        }`}
                                >
                                    <Text
                                        className={`text-xs ${selectedDate === day.date ? "text-blue-100" : "text-gray-500"
                                            }`}
                                    >
                                        {day.isToday ? "Today" : day.dayName}
                                    </Text>
                                    <Text
                                        className={`text-xl font-bold mt-1 ${selectedDate === day.date ? "text-white" : "text-gray-900"
                                            }`}
                                    >
                                        {day.dayNum}
                                    </Text>
                                    <Text
                                        className={`text-xs ${selectedDate === day.date ? "text-blue-100" : "text-gray-500"
                                            }`}
                                    >
                                        {day.month}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>
                </View>

                {/* Time Slots */}
                <View className="mb-4">
                    <Text className="text-lg font-bold text-gray-900 mb-3">Select Time</Text>
                    <View className="flex-row flex-wrap gap-2">
                        {TIME_SLOTS.map((time) => (
                            <TouchableOpacity
                                key={time}
                                onPress={() => setSelectedTime(time)}
                                className={`px-4 py-2 rounded-lg border ${selectedTime === time
                                    ? "bg-blue-600 border-blue-600"
                                    : "bg-white border-gray-200"
                                    }`}
                            >
                                <Text
                                    className={`${selectedTime === time ? "text-white font-semibold" : "text-gray-700"
                                        }`}
                                >
                                    {time}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Notes */}
                <View className="mb-6">
                    <Text className="text-lg font-bold text-gray-900 mb-3">Notes (Optional)</Text>
                    <TextInput
                        className="bg-white border border-gray-200 rounded-xl px-4 py-3 min-h-[100px]"
                        multiline
                        placeholder="Describe your symptoms or reason for visit..."
                        value={notes}
                        onChangeText={setNotes}
                        textAlignVertical="top"
                    />
                </View>

                {/* Confirm Button */}
                <TouchableOpacity
                    className={`rounded-xl py-4 flex-row items-center justify-center mb-8 ${booking ? "bg-blue-400" : "bg-blue-600"
                        }`}
                    onPress={handleBooking}
                    disabled={booking}
                >
                    {booking ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <>
                            <Ionicons name="checkmark-circle" size={22} color="white" />
                            <Text className="text-white font-bold text-lg ml-2">Confirm Booking</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}
