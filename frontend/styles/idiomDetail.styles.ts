// styles/auth.styles.ts
import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.lighter,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    padding: 20
  },
  chipLanguage: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.lighter,
    borderWidth: 1.5
  },
  chipLanguageText: {
    color: COLORS.secondary,
    fontWeight: 'bold'
  },
  chipVerified: {
    borderColor: COLORS.verifiedOut,
    backgroundColor: COLORS.verified,
    borderWidth: 1.5
  },
  chipVerifiedText: {
    color: COLORS.secondary,
    fontWeight: 'bold'
  },
  onSubmitSeparationBar: {
    top: '4%',
    backgroundColor: COLORS.primary,
    width: '80%',
    height: 1.5,
    borderRadius: 100,
    alignSelf: 'center'
  },
  chipContextPhrases: {
    borderColor: COLORS.lighter,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5
  },
  chipContextPhrasesText: {
    color: COLORS.cards,
    fontWeight: 'bold'
  },
  highlightedText: {
    color: COLORS.primary,
    fontStyle: "italic",
    fontWeight: 'bold'
  },
});
