import { View, Text } from "react-native";
interface PillProps {
  text: string;
  status: "success" | "error";
}
export const Pill = ({ text, status }: PillProps) => {
  return (
    <View
      className={`px-1 rounded-md ${status === "success" ? "bg-[#0A714F3D]" : "bg-[#B312123D]"}`}
    >
      <Text
        className={`text-sm ${status === "success" ? "text-[#0A714F]" : "text-[#B31212]"}`}
      >
        {text}
      </Text>
    </View>
  );
};


