import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  headerTitle: {
    fontFamily: 'ABeeZee-Medium',
    fontSize: 32,
    color: COLORS.secondary,
    paddingTop: 10,
  },
  illustrationContainer: {
    top: '5%',
    paddingHorizontal: 4
  },
  illustration: {
    width: width * 0.95,
    height: width * 0.95,
    maxHeight: 350,
  },
  noIdiomsText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    top: '10%',
    paddingHorizontal: "13%"
  },
  fabButton: {
    position: 'absolute',
    right: 16,
    bottom: "16%",
    backgroundColor: COLORS.primary,
  },
});
