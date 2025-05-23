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
  idiomCard: {
    backgroundColor: COLORS.cards,
    borderRadius: 16,
    marginBottom: 24,
    marginTop: 12,
  },
  idiomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 2,
  },
  idiomText: {
    fontSize: 18,
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    flex: 1,
  },
  loadAllButton: {
    alignSelf: 'flex-end',
    borderRadius: 24,
    paddingHorizontal: 18,
    paddingVertical: 2,
    minWidth: 100,
  },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    marginTop: 24,
    marginBottom: 12,
  },
  singleIdiom: {
    width: 8,
    height: 32,
    marginRight: 8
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
});
