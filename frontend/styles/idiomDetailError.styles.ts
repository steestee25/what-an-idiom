// styles/auth.styles.ts
import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    flex: 1, 
    justifyContent: "center",
    alignItems: "center",
  },
  illustrationContainer: {
    flex: 1,
    paddingHorizontal: 40,
    top:'10%'
  },
  illustration: {
    width: width * 0.95,
    height: width * 0.95,
    maxHeight: 310,
  },
  errorText:{
    color: COLORS.secondary,
    top:'20%'
  },
  highlightedIdiom:{
    color: COLORS.error, 
    fontWeight: 'bold', 
    fontStyle: 'italic'
  }
});
