import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  headerTitle: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
  },

  searchBarContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  searchBar: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },

  resultsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    marginTop: 10,
  },

  chip: {
    backgroundColor: 'rgba(118, 156, 223, 0.65)',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },

  chipText: {
    color: COLORS.background,
    fontFamily: 'ABeeZee-Medium',
  },

  illustrationContainer: {
    top: '5%',
    paddingHorizontal: 4,
  },

  illustration: {
    width: width * 0.95,
    height: width * 0.95,
    maxHeight: 350,
  },

  noCollectionsText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    top: '7%',
    paddingHorizontal: "10%",
  },

 


});
