import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  headerTitle: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
  },
});
